# Plights of a Single Mom Worldwide

International humanitarian campaign website raising awareness, restoring dignity, and building opportunities for single mothers and their children worldwide.

> **Lifting Mothers. Restoring Dignity. Empowering Families. Changing Lives.**

---

## Official Contact & Social Channels

- **WhatsApp (C.E.O):** `+260769614559`
- **WhatsApp (C.E.O Sam Shane ROYALTY.):** `+260760930509`
- **Email:** `samryt26@gmail.com`, `samvolume1@gmail.com`
- **Official Facebook Page:** https://www.facebook.com/share/14zEmPBTVfu/
- **Royalty Facebook Page:** https://www.facebook.com/share/1Cu11tcdog/

---

## Technology Stack

- **Frontend:** React 19, TypeScript (`strict: true`), Vite 8, Tailwind CSS v4, Lucide React
- **Local Development / Interim Backend:** Express 4 (`server.ts`) storing runtime state in `data/db.json` and uploads in `data/uploads/` (gitignored)
- **Target Database Backend:** **Supabase** (prepared integration boundary; **NOT connected yet**). Neon PostgreSQL is documented as a server-side alternative in `docs/DATABASE_INTEGRATION.md`.
- **Target Hosting:** GitHub repository → **Render Static Site** (`render.yaml`)

---

## Current Project Status

| Area | Status |
| --- | --- |
| Public campaign website (responsive, orientation-aware, parallax, gallery, sharing, enquiry form) | Complete |
| Local Admin Console (content, media slots, gallery manager, campaign song metadata/audio, enquiry inbox, password rotation) | Complete (backed by local Express `server.ts`) |
| Supabase client boundary, service interfaces, typed proposed schema & SQL migration draft | Prepared (not connected; no live DB) |
| Live Supabase Auth / Postgres / Storage / Edge Functions | Pending provisioning & schema approval |
| Official campaign anthem audio recording & lyrics | Pending real assets from organisation |
| Official registration number & physical office address | Pending real details from organisation |

---

## Quick Start (Local Development)

Requires **Node.js 22 LTS** and **npm**.

```bash
npm ci
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

### Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Runs `tsx server.ts` (Express `/api/*` + Vite dev middleware on port 3000) |
| `npm run build` | Builds the production static frontend into `dist/` (and copies `src/assets` into `dist/src/assets`) |
| `npm run preview` | Previews the built static site locally |
| `npm run lint` | Runs strict TypeScript type checking (`tsc --noEmit`) |
| `npm run start` | Runs `node server.ts` (for Node 22+ TypeScript runtime / interim Web Service) |
| `npm run clean` | Removes `dist/` and `server.js` |

### Data Provider Modes

Configured via `VITE_DATA_PROVIDER` (read in `src/config/env.ts`):

- `api` *(default)* — Uses the local Express backend (`server.ts`, `/api/*`).
- `supabase` — Activates `src/services/supabaseService.ts` (currently an honest placeholder throwing `SupabaseNotConfiguredError` until `@supabase/supabase-js` is installed and implemented).

---

## Documentation Index

- [`HANDOVER_REPORT.md`](./HANDOVER_REPORT.md) — Complete AI-to-AI handover summary, verified checks, security status, and next steps
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Repository layout, component responsibilities, API contract, service layer, and asset manifest
- [`docs/DATABASE_INTEGRATION.md`](./docs/DATABASE_INTEGRATION.md) — Step-by-step Supabase integration guide (and Neon PostgreSQL alternative)
- [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) — GitHub → Render Static Site deployment guide (and interim Express Web Service option)
- [`docs/CONFIGURATION_CHECKLIST.md`](./docs/CONFIGURATION_CHECKLIST.md) — Manual settings, secrets, pending organisation assets, and known limitations
- [`supabase/migrations/README.md`](./supabase/migrations/README.md) — Migration approval gate and SQL Editor workflow

---

## Security Notes

- Never commit `.env`, `data/db.json`, or `data/uploads/*`.
- Never place `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `ADMIN_PASSCODE`, or private API keys in any `VITE_*` variable or browser module.
- Admin bearer tokens are kept strictly in JavaScript memory (`src/utils/api.ts`), never in `localStorage` or `sessionStorage`.
- Do not rely on frontend-only checks for admin privileges when migrating to Supabase; enforce access using Row Level Security (`supabase/migrations/0001_proposed_schema.sql`).
