# Deployment Guide (GitHub → Render)

Target production workflow:

```text
GitHub repository  →  Render Static Site  →  Production website
```

---

## 1. Push Repository to GitHub

If your local repository is not yet connected to GitHub, creating the repository is done in the [GitHub Dashboard](https://github.com/new), and pushing local source files requires a one-time Git CLI step (or uploading via GitHub's web interface if preferred):

```bash
git init
git add .
git commit -m "Prepare production handover for Plights of a Single Mom Worldwide"
git branch -M main
git remote add origin https://github.com/<org-or-user>/<repo-name>.git
git push -u origin main
```

Before pushing, confirm `.gitignore` keeps `.env`, `node_modules/`, `dist/`, `data/db.json*`, and `data/uploads/*` out of version control.

---

## 2. Target Deployment: Render Static Site (After Supabase Is Connected)

`render.yaml` in the repository root already defines this deployment.

### Via Render Blueprint (Recommended Dashboard Flow)
1. Log in to the [Render Dashboard](https://dashboard.render.com).
2. Click **New → Blueprint**.
3. Connect your GitHub repository.
4. Render detects `render.yaml` automatically with:
   - **Runtime:** Static Site
   - **Build Command:** `npm ci && npm run build`
   - **Publish Directory:** `./dist`
   - **Rewrite Rule:** `/*` → `/index.html` (SPA support)
   - **Security Headers:** `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, immutable caching for `/assets/*`
5. Fill in the environment variables prompted by Render:
   - `NODE_VERSION`: `22`
   - `VITE_DATA_PROVIDER`: `supabase` (keep `api` only while testing static front-end rendering before connecting Supabase)
   - `VITE_APP_URL`: your Render or custom domain URL (e.g., `https://plights.example.org`)
   - `VITE_SUPABASE_URL`: your Supabase Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: your Supabase publishable/anon key
6. Click **Apply**. Render builds and publishes the static site automatically on every push to `main`.

### Note on Deploying Before Supabase Is Connected
If you deploy as a **Render Static Site** with `VITE_DATA_PROVIDER=api` and no backend server, the public site renders with all bundled photography and default copy, **but `/api/*` requests (Admin Console login, media uploads, and enquiry form persistence) will not succeed** because a Static Site has no Node.js server. Connect Supabase first for full production functionality.

---

## 3. Interim Option: Render Web Service (Running `server.ts` Temporarily)

Only use this if you need live Admin Console edits and enquiry storage **before** Supabase is connected:

1. In Render Dashboard, click **New → Web Service** and connect the GitHub repository.
2. Configure:
   - **Runtime:** Node (`NODE_VERSION=22`)
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm run start` *(note: verify Node 22 TypeScript stripping compatibility first — see `HANDOVER_REPORT.md` — or switch Start Command to `npx tsx server.ts`)*
3. Mount a **Persistent Disk** at `/opt/render/project/src/data` (or configure your data path to match the mount path) so `db.json` and `uploads/` survive redeploys.
4. Set environment secrets in Render Dashboard (**Environment** tab):
   - `ADMIN_PASSCODE`: strong random passcode (minimum 12 characters)
   - `APP_URL`: public URL of the Web Service
   - `ENQUIRY_WEBHOOK_URL`: optional HTTPS webhook for enquiry notifications
5. **Security warning:** Moving to Supabase eliminates single-passcode admin auth and local disk state, which is strongly recommended for production.

---

## 4. Environment Variable Reference

| Variable | Exposure | Used In | Required? |
| --- | --- | --- | --- |
| `VITE_DATA_PROVIDER` | Browser (safe) | `src/config/env.ts` | Yes (`api` or `supabase`) |
| `VITE_APP_URL` | Browser (safe) | `src/config/env.ts` | Recommended |
| `VITE_SUPABASE_URL` | Browser (safe) | `src/config/env.ts`, `src/lib/supabase/client.ts` | When `supabase` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser (safe w/ RLS) | `src/config/env.ts`, `src/lib/supabase/client.ts` | When `supabase` |
| `ADMIN_PASSCODE` | **Server only** | `server.ts` | Interim Web Service |
| `ENQUIRY_WEBHOOK_URL` | **Server only** | `server.ts` | Optional |
| `APP_URL` | **Server only** | `server.ts` | Optional |
| `GEMINI_API_KEY` | **Server only** | Reserved (not currently called by app) | No |
| `DATABASE_URL` | **Server only** | Neon alternative only (not used yet) | No |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server/Edge only** | Future Edge Functions only | Never in browser |

---

## 5. Custom Domain & SEO Follow-Up

Once your production domain is active:
1. Attach the custom domain in Render → **Settings → Custom Domains** (automatic TLS).
2. Update `VITE_APP_URL`, `public/robots.txt`, `public/sitemap.xml`, and `index.html` canonical/OpenGraph URLs to use the final HTTPS domain.
