import 'dotenv/config';
import { db } from './prisma/db.js';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createClient } from '@supabase/supabase-js';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email?: string;
        role: string;
      };
    }
  }
}

// Initialize Supabase clients
const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.SUPABASE_PUBLISHABLE_KEY!;
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Auth middleware - verify JWT and attach DB user role
const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header' });
  }

  const token = authHeader.substring(7);
  try {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) throw error || new Error('No user found');
    const dbUser = data.user.email ? await db.orm.public.User.first({ email: data.user.email }) : null;
    req.user = {
      id: dbUser?.id || data.user.id,
      email: dbUser?.email || data.user.email,
      role: dbUser?.role || 'DEVELOPER',
    };
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Admin-only middleware - checks role === 'ADMIN'
const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// Apply rate limiting to login endpoint
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 5, // 5 attempts per 15 min
  message: 'Too many login attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// Initialize Express app
const app = express();
const api = express.Router();

// Security middleware
app.use(helmet());
app.use(cors());

// Parse JSON bodies
app.use(express.json());

// Mount API routes
app.use('/api', api);

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// ========== Auth API ==========

// Login: exchange email/password for a Supabase session token
api.post('/auth/login', loginLimiter, async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return res.status(401).json({ error: error.message });
  if (!data.session) return res.status(401).json({ error: 'Invalid credentials' });
  const dbUser = data.session.user.email ? await db.orm.public.User.first({ email: data.session.user.email }) : null;
  res.json({ 
    accessToken: data.session.access_token, 
    user: { 
      id: dbUser?.id || data.session.user.id, 
      email: dbUser?.email || data.session.user.email,
      role: dbUser?.role || 'USER'
    } 
  });
});

// Register: create new user (default role: USER, can be ADMIN via invite)
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 3, // 3 attempts per 15 min
  message: 'Too many registration attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

api.post('/auth/register', registerLimiter, async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  // Create user in Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
  if (authError) return res.status(400).json({ error: authError.message });

  // Create DB user with default role USER
  const existingDbUser = await db.orm.public.User.first({ email });
  if (!existingDbUser) {
    await db.orm.public.User.create({
      id: authData.user?.id || crypto.randomUUID(),
      email,
      role: 'USER',
    });
  }

  res.status(201).json({ 
    message: authData.session 
      ? 'Registrasi berhasil!' 
      : 'Registrasi berhasil. Cek email untuk verifikasi lalu login.',
    accessToken: authData.session?.access_token,
    user: { 
      id: authData.user?.id, 
      email: authData.user?.email,
      role: 'USER'
    } 
  });
});

// ========== Category API ==========

// List categories
api.get('/categories', async (req: Request, res: Response) => {
  try {
    const categories = await db.orm.public.Category.select('id', 'name', 'slug', 'description').all();
    res.json({ categories });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get category by ID
api.get('/categories/:id', async (req: Request<{ id: string }>, res: Response) => {
  try {
    const category = await db.orm.public.Category.where({ id: req.params.id }).select('id', 'name', 'slug', 'description').first();
    if (!category) return res.status(404).json({ error: 'Category not found' });
    res.json({ category });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create category (admin only)
api.post('/categories', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { name, slug, description } = req.body;
    if (!name?.trim() || !slug?.trim()) return res.status(400).json({ error: 'name and slug are required' });
    const existing = await db.orm.public.Category.where({ slug: slug.trim() }).select('id').first();
    if (existing) return res.status(409).json({ error: 'Slug already exists' });
    await db.orm.public.Category.create({ name: name.trim(), slug: slug.trim(), description });
    res.status(201).json({ category: { name: name.trim(), slug: slug.trim(), description } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update category (admin only)
api.put('/categories/:id', authenticate, requireAdmin, async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { name, slug, description } = req.body;
    // Check slug uniqueness if changing
    if (slug) {
      const existing = await db.orm.public.Category.where({ slug: slug.trim() }).select('id').first();
      if (existing && existing.id !== req.params.id) {
        return res.status(409).json({ error: 'Slug already exists' });
      }
    }
    const updated = await db.orm.public.Category.where({ id: req.params.id })
      .update({ name: name?.trim() || undefined, slug: slug?.trim() || undefined, description });
    if (!updated) return res.status(404).json({ error: 'Category not found' });
    res.json({ category: { name: updated.name, slug: updated.slug, description: updated.description } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete category (admin only)
api.delete('/categories/:id', authenticate, requireAdmin, async (req: Request<{ id: string }>, res: Response) => {
  try {
    // Check if category has components
    const comps = await db.orm.public.Component.where({ categoryId: req.params.id }).select('id').all();
    if (comps.length > 0) {
      return res.status(409).json({ error: `Cannot delete category with ${comps.length} component(s)` });
    }
    const deleted = await db.orm.public.Category.where({ id: req.params.id }).delete();
    if (!deleted) return res.status(404).json({ error: 'Category not found' });
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ========== Component API ==========

// List components (public: only PUBLISHED)
// Query params: search (name/desc), categoryId, sort (name, newest)
api.get('/components', async (req: Request, res: Response) => {
  try {
    let components = await db.orm.public.Component.where({ status: 'PUBLISHED' }).select('id', 'name', 'slug', 'description', 'categoryId', 'status', 'createdAt').all();
    
    // Filter by search (client-side since ORM doesn't support text search)
    if (req.query.search) {
      const s = String(req.query.search).toLowerCase();
      components = components.filter(c => {
        const name = String(c.name ?? '');
        const desc = String(c.description ?? '');
        return name.toLowerCase().includes(s) || desc.toLowerCase().includes(s);
      });
    }
    
    // Filter by categoryId
    if (req.query.categoryId) {
      const catId = String(req.query.categoryId);
      components = components.filter(c => c.categoryId === catId);
    }
    
    // Sort
    if (req.query.sort === 'name') {
      components.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    } else if (req.query.sort === 'newest') {
      components.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    
    res.json({ components });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get component by slug (public: 404 if not PUBLISHED)
api.get('/components/:slug', async (req: Request<{ slug: string }>, res: Response) => {
  try {
    const component = await db.orm.public.Component.where({ slug: req.params.slug }).select('id', 'name', 'slug', 'description', 'categoryId', 'status', 'sourceCode', 'customizationSchema', 'updatedAt').first();
    if (!component) return res.status(404).json({ error: 'Component not found' });
    if (component.status !== 'PUBLISHED') return res.status(404).json({ error: 'Component not published' });
    res.json({ component });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create component (admin only)
api.post('/components', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { name, slug, description, categoryId, sourceCode, customizationSchema, status } = req.body;
    if (!name?.trim() || !slug?.trim() || !categoryId) {
      return res.status(400).json({ error: 'name, slug, and categoryId are required' });
    }
    if (!['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status || 'DRAFT')) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const existing = await db.orm.public.Component.where({ slug: slug.trim() }).select('id').first();
    if (existing) return res.status(409).json({ error: 'Slug already exists' });
    const component = await db.orm.public.Component.create({
      name: name.trim(),
      slug: slug.trim(),
      description,
      categoryId,
      sourceCode,
      customizationSchema,
      status: status || 'DRAFT',
    });
    res.status(201).json({ component });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update component (admin only)
api.put('/components/:id', authenticate, requireAdmin, async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { name, slug, description, categoryId, status, sourceCode, customizationSchema } = req.body;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    if (slug) {
      const existing = await db.orm.public.Component.where({ slug }).select('id').first();
      if (existing && existing.id !== req.params.id) return res.status(409).json({ error: 'Slug already exists' });
    }
    const component = await db.orm.public.Component
      .where({ id: req.params.id })
      .select('id', 'name', 'slug', 'description', 'categoryId', 'status', 'sourceCode', 'customizationSchema')
      .update({ 
        name: name?.trim() || undefined, 
        slug: slug?.trim() || undefined, 
        description, 
        categoryId, 
        status, 
        sourceCode, 
        customizationSchema 
      });
    if (!component) return res.status(404).json({ error: 'Component not found' });
    res.json({ component });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete component (admin only)
api.delete('/components/:id', authenticate, requireAdmin, async (req: Request<{ id: string }>, res: Response) => {
  try {
    await db.orm.public.Component.where({ id: req.params.id }).delete();
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ========== Admin Component API ==========

// List all components (admin only)
api.get('/admin/components', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const components = await db.orm.public.Component.select('id', 'name', 'slug', 'description', 'status', 'categoryId', 'createdAt').all();
    res.json({ components });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin dashboard stats
api.get('/admin/stats', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const totalComponents = await db.orm.public.Component.select('id').all();
    const draftComponents = await db.orm.public.Component.where({ status: 'DRAFT' }).select('id').all();
    const publishedComponents = await db.orm.public.Component.where({ status: 'PUBLISHED' }).select('id').all();
    const totalCategories = await db.orm.public.Category.select('id').all();
    
    res.json({
      stats: {
        totalComponents: totalComponents.length,
        draftComponents: draftComponents.length,
        publishedComponents: publishedComponents.length,
        totalCategories: totalCategories.length,
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get component by ID (admin only, for editing)
api.get('/admin/components/:id', authenticate, requireAdmin, async (req: Request<{ id: string }>, res: Response) => {
  try {
    const component = await db.orm.public.Component.where({ id: req.params.id }).first();
    if (!component) return res.status(404).json({ error: 'Component not found' });
    res.json({ component });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ========== User API ==========

// Me endpoint - get current user profile
api.get('/me', authenticate, async (req: Request, res: Response) => {
  res.json({ user: req.user });
});

// Logout endpoint (for clearing client-side auth)
api.post('/auth/logout', authenticate, async (req: Request, res: Response) => {
  res.json({ message: 'Logged out successfully' });
});

// ========== Root catch-all for /api prefix ==========
app.use('/api', (req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Export for serverless (Vercel) and start locally
// Global error handler to ensure JSON responses on errors
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(500).json({ error: err instanceof Error ? err.message : 'Internal server error' });
});

export default app;

if (!process.env.VERCEL) {
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 4000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}