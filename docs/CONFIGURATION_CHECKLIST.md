# Configuration & Readiness Checklist

Complete these items before public production launch.

## 1. Organisation Content & Assets Still Needed
- [ ] **Campaign Anthem audio file** (MP3/WAV/OGG/M4A) — upload via Admin Console / Supabase Storage `plights-audio`.
- [ ] **Campaign Anthem official lyrics** — enter in Admin Console / `campaign_song.lyrics`.
- [ ] **Official registration / NGO number** (optional) — currently blank; do not fabricate.
- [ ] **Physical office address** (optional) — currently blank; do not fabricate.
- [ ] **Clean unwatermarked high-resolution master** for any photography you wish to upgrade (existing 6 section photos and 4 PNG assets are all unique and active).
- [ ] **Optional social accounts** (Instagram, YouTube, X) — currently left unconfigured so no broken or fabricated links appear.

## 2. Database & Authentication (Next AI / Developer)
- [ ] Provision **Supabase** project (or choose Neon PostgreSQL as a server-side alternative — never both).
- [ ] Review and approve `supabase/migrations/0001_proposed_schema.sql`.
- [ ] Execute approved migration in Supabase SQL Editor and confirm RLS is ON for all 6 tables.
- [ ] Create `plights-media` and `plights-audio` Storage buckets with public-read / admin-write policies.
- [ ] Create initial admin user in Supabase Auth and assign `role = 'admin'` in `public.profiles`.
- [ ] Disable unintended public sign-ups in Supabase Auth.
- [ ] Install `@supabase/supabase-js`, implement `src/services/supabaseService.ts`, and switch imports in `src/App.tsx`, `src/components/GetInvolvedForm.tsx`, and `src/components/AdminDashboard.tsx` to `siteServices`.
- [ ] Add a Supabase Edge Function (with rate limiting / CAPTCHA) for enquiry submission notifications so no webhook secrets touch browser code.

## 3. Secrets & Deployment Settings
- [ ] Set `VITE_DATA_PROVIDER=supabase`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_APP_URL` in Render dashboard.
- [ ] Verify no `.env`, `data/db.json`, or `data/uploads/*` files are committed to GitHub.
- [ ] Verify `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, and `ADMIN_PASSCODE` are never added with a `VITE_` prefix.
- [ ] Attach final HTTPS custom domain on Render and update `public/sitemap.xml`, `public/robots.txt`, and `index.html` (`og:image`, `twitter:image` pointing to `/og-share-card.jpg`) to absolute `https://` URLs so WhatsApp, Facebook, and X fetch the share card reliably.

## 4. Known Limitations & Items Not Yet Verified Live
- **Supabase connection:** Prepared only — not provisioned or tested against a live database.
- **Render deployment:** `render.yaml` is prepared — not yet deployed to Render.
- **Real mobile hardware & headless browser visual checks:** Not executed in this container environment; perform a visual sweep across portrait/landscape phones, tablets, laptops, and large monitors after deployment.
- **Unused template dependency note:** `@google/genai` is listed in `package.json` from the original workspace template (not invoked by the website), and `@types/multer` is placed under `dependencies` rather than `devDependencies`. Clean up when locking down the final production package set (after verifying nothing in the hosting environment requires `@google/genai`).
- **Node 22 `node server.ts` note:** See `HANDOVER_REPORT.md` for the exact runtime compatibility test result on Node `v22.24.0`.
