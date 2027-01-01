# Database Integration Guide

This project is prepared for **Supabase** as the primary backend database, authentication, and file storage provider. **Neon PostgreSQL** is documented below as an optional server-side alternative.

> **Important:** Do **not** configure Supabase and Neon simultaneously. Choose one provider for production.

---

## Current State

- Active provider: `api` (local Express server `server.ts` + `data/db.json` + `data/uploads/`).
- Prepared Supabase files:
  - `src/config/env.ts` — Typed `VITE_*` env configuration.
  - `src/lib/supabase/types.ts` — Proposed PostgreSQL row interfaces and bucket constants.
  - `src/lib/supabase/client.ts` — Connection boundary (`getSupabaseConfig`, `isSupabaseReady`, `SupabaseNotConfiguredError`).
  - `src/services/types.ts` — Shared service contracts.
  - `src/services/apiService.ts` — Active Express adapter.
  - `src/services/supabaseService.ts` — Honest placeholder adapter (throws `SupabaseNotConfiguredError`).
  - `src/services/index.ts` — Registry switching on `VITE_DATA_PROVIDER`.
  - `supabase/migrations/0001_proposed_schema.sql` — Draft SQL schema + RLS policies (**unexecuted**).
- `@supabase/supabase-js` is **not** installed yet to avoid carrying an unused dependency before provisioning.

---

## Option A (Preferred): Supabase Integration

### Step 1 — Provision Supabase & Approve Schema
1. Create a Supabase project in the Supabase Dashboard.
2. Collect the **Project URL** and **Publishable / Anon Key** (`Project Settings → API`).
3. **Never** copy the `service_role` key into any `VITE_*` variable or frontend file.
4. Review and approve `supabase/migrations/0001_proposed_schema.sql`, then run it in **SQL Editor**.
5. Confirm **Row Level Security (RLS)** is enabled on all 6 tables (`profiles`, `site_content`, `media_slots`, `gallery_items`, `campaign_song`, `enquiries`).

### Step 2 — Create Storage Buckets
Under **Storage**, create two public-read buckets with admin-only write/delete policies (templates are commented at the bottom of `0001_proposed_schema.sql`):
- `plights-media` — Max 12 MB (`image/jpeg`, `image/png`, `image/webp`, `image/avif`)
- `plights-audio` — Max 25 MB (`audio/mpeg`, `audio/mp4`, `audio/wav`, `audio/ogg`, `audio/webm`)

### Step 3 — Configure Initial Admin User
1. Create the organisation administrator under **Authentication → Users** (email + strong password).
2. Disable public sign-ups in **Authentication → Sign In / Providers** unless editor accounts are intentionally needed.
3. Insert that user into `public.profiles` with `role = 'admin'` via SQL Editor (replace placeholders with the real UUID and email):
   ```sql
   insert into public.profiles (id, email, display_name, role)
   values ('<AUTH_USER_UUID>', '<ADMIN_EMAIL>', 'Administrator', 'admin');
   ```
4. Never allow the browser to write `role = 'admin'`.

### Step 4 — Install SDK & Implement Adapter
Install the Supabase JS client (requires CLI):
```bash
npm install @supabase/supabase-js
```
Then:
1. Update `src/lib/supabase/client.ts` to instantiate and export a singleton `createClient(config.url, config.publishableKey)` when `isSupabaseReady()` is true.
2. Implement all methods in `src/services/supabaseService.ts` mapping snake_case database rows (`src/lib/supabase/types.ts`) to camelCase domain types (`src/types.ts`).
3. Replace direct `src/utils/api.ts` imports in `src/App.tsx`, `src/components/GetInvolvedForm.tsx`, and `src/components/AdminDashboard.tsx` with `siteServices` from `src/services`.
4. Adapt `AdminDashboard.tsx` sign-in from single-passcode mode to email + password using Supabase Auth (`supabase.auth.signInWithPassword`), and check `profiles.role` server-side via RLS (not frontend flags alone).
5. Seed the singletons `site_content` (`id = 1`), `campaign_song` (`id = 1`), and the 9 `media_slots` rows using real approved organisation copy and the 10 bundled asset URLs.

### Step 5 — Server-Side Privileged Operations (Edge Functions)
Use a **Supabase Edge Function** (never browser code) for:
- **Enquiry submission hardening & email/webhook notifications:** rate-limit submissions, optionally verify Turnstile/hCaptcha, insert into `enquiries`, and send outbound webhook/email using a server-side secret (`ENQUIRY_WEBHOOK_URL` or email provider key).
- **Bulk admin actions / role management:** any operation requiring `service_role`.

### Step 6 — Switch Environment Variables
```env
VITE_DATA_PROVIDER=supabase
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
VITE_APP_URL=https://<your-production-domain>
```

---

## Option B (Alternative): Neon PostgreSQL (Server-Side Only)

If **Neon PostgreSQL** is selected instead of Supabase:

1. **Never** put `DATABASE_URL` in browser code or any `VITE_*` variable.
2. Keep a dedicated backend runtime (e.g., an Express/Node service such as an upgraded `server.ts` deployed as a **Render Web Service**, not a Static Site).
3. Install `pg` (or Drizzle ORM) on the backend only, reading `process.env.DATABASE_URL` exclusively in server code.
4. Pair with a proper authentication provider or server-side hashed-password + `HttpOnly; Secure; SameSite` session system, plus S3-compatible object storage (e.g., Cloudflare R2 / AWS S3) for uploaded images and campaign audio — do not rely on ephemeral container disk for uploads.
5. Keep `VITE_DATA_PROVIDER=api` on the frontend and point API requests to the backend service URL.
