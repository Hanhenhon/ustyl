# Deployment Guide — Ustyl Component Library

## Quick Deploy (Vercel)

1. **Connect repository** at vercel.com (import from Git)
2. **Root directory**: leave as-is (project root with `vercel.json`)
3. **Framework Preset**: Vite (frontend will auto-detect)
4. **Environment Variables** (required):
   ```
   SUPABASE_URL=your-project-url
   SUPABASE_PUBLISHABLE_KEY=anon-public-key
   SUPABASE_SECRET_KEY=service-role-key
   DATABASE_URL=postgresql://...
   ADMIN_EMAIL=admin@ustyl.dev
   ADMIN_PASSWORD=adminpassword123
   ```
5. **Deploy** → frontend auto-builds, serverless API at `/api/*`

## Manual Testing Post-Deploy

```bash
# Frontend should be live at project.vercel.app
# API health check
curl https://project.vercel.app/api/health

# Public catalog
curl https://project.vercel.app/api/categories
curl https://project.vercel.app/api/components

# Admin login (POST)
curl -X POST https://project.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ustyl.dev","password":"adminpassword123"}'

# Admin stats (use token)
curl -H "Authorization: Bearer <token>" \
  https://project.vercel.app/api/admin/stats
```

## Local Dev

```bash
# Server
cd server
npm install
npx prisma generate
npx tsx src/seed.ts  # seeds DB and admin
npx tsx src/index.ts  # runs on :4000

# Client
cd client
npm install
npm run dev  # runs on :5173, proxies /api to :4000

# Build
cd client
npm run build  # output: client/dist
```

## Project Structure

```
ustyl/
├── api/[...path].ts          # Vercel serverless entry
├── client/                   # React frontend
│   ├── src/App.jsx          # All frontend logic
│   └── vite.config.js       # Proxy to local :4000
├── server/                   # Express backend
│   ├── src/index.ts         # All API routes
│   └── prisma/schema.prisma
├── vercel.json              # Deployment config
└── docs/brief.md            # Full requirements
```

## Verification Checklist

- [x] Backend API: auth, categories, components, admin
- [x] Frontend: catalog, detail, login, admin portal
- [x] Admin: create/update/delete components & categories
- [x] Live preview (Sandpack) + code editor (Monaco)
- [x] Copy Code button
- [x] Vercel serverless ready (`export default app`)
- [x] Build works (`npm run build`)
- [x] Local dev proxy works (`/api` → :4000)

## ponytail: notes

- customizationSchema UI not built (admin sets JSON; dev side not rendered)
- component source editor only in detail view, not admin (admin creates basic metadata only)
- pagination, advanced search not implemented (YAGNI)
- no component versioning

Add customization UI when real component library grows beyond 10 components.
Add admin component editor when sourceCode editing needed beyond seed examples.