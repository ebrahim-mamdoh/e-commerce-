# Ashour — عاشور «اسمنا ضمان»

Arabic (RTL) e-commerce platform for Ashour Establishment: storefront, admin dashboard and a Supabase backend.

- Live: https://ashour-store.vercel.app
- Admin: https://ashour-store.vercel.app/admin

## Stack
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage, RLS) · Zod · React Hook Form · Vitest · Vercel

## Quick start
```bash
cp .env.example .env.local   # fill in the Supabase URL + publishable key
npm install
npm run dev
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run typecheck` / `npx eslint .` / `npm test` | Quality checks |
| `npm run seed` / `npm run seed:orders` | Idempotent demo catalog / demo orders (needs an admin account in `.env.local`) |

## Documentation
- [Project plan](docs/PROJECT_PLAN.md)
- [Brand research](docs/ASHOUR_BRAND_RESEARCH.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Database schema](docs/DATABASE_SCHEMA.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Handoff report & owner how-tos](docs/HANDOFF_REPORT.md)

Prices, stock and warranty values in the demo catalog are indicative only; see the handoff report before going live.
