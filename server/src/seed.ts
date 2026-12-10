import { db } from './prisma/db.js';
import { createClient } from '@supabase/supabase-js';

async function seedCategories() {
  const cats = [
    { name: 'Buttons', slug: 'buttons', description: 'Button components' },
    { name: 'Cards', slug: 'cards', description: 'Card components' },
    { name: 'Inputs', slug: 'inputs', description: 'Input components' },
    { name: 'Badges', slug: 'badges', description: 'Badge components' },
  ];

  for (const c of cats) {
    const existing = await db.orm.public.Category.where({ slug: c.slug }).select('id').all();
    if (existing.length === 0) {
      await db.orm.public.Category.create({ name: c.name, slug: c.slug, description: c.description });
      console.log(`Created category: ${c.name}`);
    }
  }
  console.log('Categories ready');
}

// Seed components (idempotent — use .first or check existence)
async function seedComponents() {
  const cats = await db.orm.public.Category.select('id', 'slug').all();
  if (cats.length === 0) {
    console.log('No categories found, skipping components');
    return;
  }

  const catMap = new Map(cats.map(c => [c.slug, c.id]));
  console.log('Category map:', Object.fromEntries(catMap));

  const comps = [
    {
      name: 'Primary Button', slug: 'primary-button', slug_cat: 'buttons', status: 'PUBLISHED',
      description: 'A primary action button',
      sourceCode: `export default function PrimaryButton() {
  return (
    <div className="p-8 flex justify-center">
      <button className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-lg shadow-indigo-200">
        Click me
      </button>
    </div>
  );
}`,
    },
    {
      name: 'Card', slug: 'card', slug_cat: 'cards', status: 'PUBLISHED',
      description: 'A card component',
      sourceCode: `export default function Card() {
  return (
    <div className="p-8">
      <div className="max-w-sm bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-800 mb-2">Card Title</h3>
        <p className="text-slate-500 text-sm leading-relaxed">A simple, reusable card container with title and body text.</p>
      </div>
    </div>
  );
}`,
    },
    {
      name: 'Text Input', slug: 'text-input', slug_cat: 'inputs', status: 'DRAFT',
      description: 'A text input field',
      sourceCode: `export default function TextInput() {
  return (
    <div className="p-8">
      <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Email</label>
      <input type="email" placeholder="you@example.com"
        className="w-full max-w-sm border border-slate-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
    </div>
  );
}`,
    },
    {
      name: 'Status Badge', slug: 'status-badge', slug_cat: 'badges', status: 'PUBLISHED',
      description: 'A status badge',
      sourceCode: `export default function StatusBadge() {
  return (
    <div className="p-8 flex gap-2">
      <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded text-[10px] font-black tracking-wider uppercase">Published</span>
      <span className="px-2.5 py-1 bg-amber-100 text-amber-700 rounded text-[10px] font-black tracking-wider uppercase">Draft</span>
    </div>
  );
}`,
    },
  ];

  for (const c of comps) {
    const catId = catMap.get(c.slug_cat);
    if (!catId) {
      console.warn(`Category ${c.slug_cat} not found, skipping component ${c.name}`);
      continue;
    }
    const existing = await db.orm.public.Component.where({ slug: c.slug }).select('id').all();
    if (existing.length > 0) {
      await db.orm.public.Component.where({ slug: c.slug }).update({ sourceCode: c.sourceCode });
      continue;
    }
    await db.orm.public.Component.create({
      name: c.name,
      slug: c.slug,
      description: c.description,
      categoryId: catId,
      status: c.status,
      sourceCode: c.sourceCode,
    });
  }
  console.log('Components seeded');
}

// Seed admin user (both Supabase Auth + DB User table)
async function seedAdminUser() {
  const email = process.env.ADMIN_EMAIL || 'admin@ustyl.dev';
  const password = process.env.ADMIN_PASSWORD;
  
  if (!password || password.length < 8) {
    console.error('Error: ADMIN_PASSWORD env var required (min 8 chars)');
    return;
  }

  // 1. Create/update Supabase Auth user
  const adminClient = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  
  try {
    const { data, error } = await adminClient.auth.admin.createUser({ 
      email, 
      password, 
      email_confirm: true 
    });
    
    if (error) {
      // Assume user already exists (common)
      // Find the existing user and sync password
      const { data: users } = await adminClient.auth.admin.listUsers();
      const existingUser = users.users.find((u: any) => u.email === email);
      if (existingUser) {
        await adminClient.auth.admin.updateUserById(existingUser.id, { password });
        console.log(`Synced password for existing Supabase auth user: ${email}`);
      } else {
        console.log(`Supabase auth user already exists but not found via listUsers: ${email}`);
      }
    } else {
      console.log(`Created Supabase auth user: ${data.user?.email}`);
    }
  } catch (err: any) {
    console.warn(`Supabase auth user creation may have failed: ${err.message}`);
  }

  // 2. Create DB User row with role ADMIN (idempotent)
  const existing = await db.orm.public.User.first({ email });
  if (!existing) {
    await db.orm.public.User.create({
      id: 'admin-user-id',
      email,
      passwordHash: 'bcrypt-hash-placeholder', // Not used if Supabase Auth handles auth
      role: 'ADMIN',
    });
    console.log(`Created DB admin user row for ${email}`);
  } else if (existing.role !== 'ADMIN') {
    await db.orm.public.User.where({ id: existing.id }).update({ role: 'ADMIN' });
    console.log(`Updated user ${email} role to ADMIN`);
  } else {
    console.log(`Admin user already exists in DB: ${email}`);
  }
  
  console.log(`Admin login: ${email} / ${password}`);
}

seedCategories()
  .then(() => seedComponents())
  .then(() => seedAdminUser())
  .then(() => console.log('Seed complete'))
  .catch((e) => { console.error(e); process.exit(1); });