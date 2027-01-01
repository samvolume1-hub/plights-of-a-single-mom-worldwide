# AI-to-AI Handover Report — Plights of a Single Mom Worldwide

> This document is self-contained so the next AI assistant or developer can inspect, integrate a database, connect GitHub, and deploy to Render without relying on prior chat history.

---

## 1. Project Name and Purpose

- **Project Name:** Plights of a Single Mom Worldwide
- **Motto:** *Lifting Mothers. Restoring Dignity. Empowering Families. Changing Lives.*
- **Purpose:** An international humanitarian awareness and empowerment campaign website raising awareness, restoring dignity, and inviting individuals, communities, partners, and supporters to connect and stand with single mothers and their children worldwide.
- **Preserved Official Contact & Social Channels (exact, unedited):**
  - **WhatsApp (C.E.O):** `+260769614559`
  - **WhatsApp (C.E.O Sam Shane ROYALTY.):** `+260760930509`
  - **Email:** `samryt26@gmail.com`, `samvolume1@gmail.com`
  - **Official Facebook Page:** https://www.facebook.com/share/14zEmPBTVfu/
  - **Royalty Facebook Page:** https://www.facebook.com/share/1Cu11tcdog/
- **No fabricated data:** No NGO registration numbers, physical office addresses, partnerships, financial figures, donor counts, beneficiary metrics, sample user accounts, lyrics, or audio recordings have been invented.
- **No payment/donation processing or public user accounts:** The site includes only an enquiry/involvement form (`POST /api/enquiries`) with explicit consent.

---

## 2. Technology Stack and Exact Versions

- **Node.js Runtime:** `v22.24.0` (LTS)
- **npm:** `10.9.9`
- **Lockfiles:** `package-lock.json` (64K, verified 0 diffs vs `package.json`, 214 locked packages) and workspace `bun.lock`

### Runtime Dependencies (`package.json`)
| Package | Version Range | Purpose |
| --- | --- | --- |
| `react` | `^19.0.1` | UI framework |
| `react-dom` | `^19.0.1` | DOM renderer |
| `lucide-react` | `^0.546.0` | Icon set |
| `vite` | `^8.3.0` | Build tool & dev bundler |
| `@vitejs/plugin-react` | `^6.1.1` | React Vite plugin |
| `@tailwindcss/vite` | `^4.3.3` | Tailwind CSS v4 Vite plugin |
| `express` | `^4.21.2` | Local / interim backend HTTP server (`server.ts`) |
| `multer` | `^2.5.0` | Multipart file upload handling (`server.ts`) |
| `dotenv` | `^17.2.3` | `.env` loader (`server.ts`) |
| `@types/multer` | `^2.3.0` | Multer TypeScript types *(minor note: listed under `dependencies` rather than `devDependencies`)* |
| `@google/genai` | `^2.4.0` | Present from initial workspace template *(unused by current website code)* |

### Dev Dependencies (`package.json`)
| Package | Version Range | Purpose |
| --- | --- | --- |
| `typescript` | `^7.0.2` | TypeScript compiler (`strict: true`) |
| `tsx` | `^4.21.0` | Runs `server.ts` during `npm run dev` |
| `tailwindcss` | `^4.3.3` | Utility CSS framework |
| `autoprefixer` | `^10.4.21` | CSS vendor prefixing |
| `esbuild` | `^0.28.0` | Bundler peer *(aligned from `^0.25.0` to satisfy `vite@8.4.6` `peerOptional` constraint for `npm ci`)* |
| `@types/express` | `^4.17.21` | Express TypeScript types |
| `@types/node` | `^22.14.0` | Node.js TypeScript types |
| `@types/react` | `^19.3.0` | React TypeScript types |
| `@types/react-dom` | `^19.3.0` | React DOM TypeScript types |

---

## 3. Complete Directory Tree

Excludes `node_modules/`, `dist/`, `.vite/`, `.git/`, and `.aistudio/`.

```text
.
├── .env.example
├── .gitignore
├── HANDOVER_REPORT.md
├── README.md
├── bun.lock
├── index.html
├── metadata.json
├── package-lock.json
├── package.json
├── render.yaml
├── server.ts
├── tsconfig.json
├── vite.config.ts
├── data/
│   ├── db.json                              # Local runtime JSON DB (gitignored)
│   └── uploads/
│       └── .gitkeep                         # Uploaded media folder (contents gitignored)
├── docs/
│   ├── ARCHITECTURE.md
│   ├── CONFIGURATION_CHECKLIST.md
│   ├── DATABASE_INTEGRATION.md
│   └── DEPLOYMENT.md
├── public/
│   ├── apple-touch-icon.png
│   ├── favicon-192x192.png
│   ├── favicon-32x32.png
│   ├── favicon.ico
│   ├── og-share-card.jpg
│   ├── robots.txt
│   ├── sitemap.xml
│   └── assets/
│       └── aistudio/
│           ├── ChatGPT_Image_Sep_21__2026__09_56_28_AM_bba4030e.png
│           ├── IMAGE_plights_fd7208b8.png
│           ├── PLIGHTS_LOGO-MOTTO_1_870f15bf.png
│           └── logo_PLIGHTS_40b380ae.png
├── src/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── types.ts
│   ├── assets/
│   │   └── images/
│   │       ├── campaign_anthem_art_1798776045289.jpg
│   │       ├── empowerment_workshop_1798776044736.jpg
│   │       ├── final_horizon_mother_1798776045720.jpg
│   │       ├── global_solidarity_1798776044870.jpg
│   │       ├── hero_mother_child_1798776044897.jpg
│   │       └── reality_evening_market_1798776046037.jpg
│   ├── components/
│   │   ├── AdminDashboard.tsx
│   │   ├── CampaignMusicSection.tsx
│   │   ├── FloatingShareButton.tsx
│   │   ├── Footer.tsx
│   │   ├── GalleryCarousel.tsx
│   │   ├── GetInvolvedForm.tsx
│   │   ├── LegalModal.tsx
│   │   ├── Navbar.tsx
│   │   ├── ParallaxBackdrop.tsx
│   │   └── Reveal.tsx
│   ├── config/
│   │   └── env.ts
│   ├── hooks/
│   │   └── useParallax.ts
│   ├── lib/
│   │   └── supabase/
│   │       ├── client.ts
│   │       └── types.ts
│   ├── services/
│   │   ├── apiService.ts
│   │   ├── index.ts
│   │   ├── supabaseService.ts
│   │   └── types.ts
│   └── utils/
│       ├── api.ts
│       ├── clipboard.ts
│       └── contact.ts
└── supabase/
    └── migrations/
        ├── 0001_proposed_schema.sql
        └── README.md
```

---

## 4. Application Entry Point

- **Browser Entry:** `index.html` → `<script type="module" src="/src/main.tsx">` → mounts `<App />` from `src/App.tsx` onto `#root`, importing `src/index.css`.
- **Development / Interim Backend Entry:** `server.ts` (Express app on port `PORT || 3000`, mounts Vite middleware in dev, serves `dist/` in production).
- **Production Build Pipeline:** `vite build` builds static output into `dist/`. The custom `copy-unbundled-src-assets` plugin in `vite.config.ts` copies `src/assets/` to `dist/src/assets/` so root-relative `/src/assets/images/...` URLs continue to resolve in static production hosting. **Do not remove that plugin** unless image paths are refactored to static ES imports or moved into `public/`.

---

## 5. Routing Structure

The frontend is a **single-page campaign application** with smooth anchor-hash navigation (no client-side router package needed).

| Hash / Path | Behaviour |
| --- | --- |
| `/` | Top of site (Hero section) |
| `#reality` | The Reality section |
| `#about` | About & Vision section |
| `#empowerment` | Empowerment section |
| `#global` | Global Movement section |
| `#campaign` | Campaign Anthem & Share section |
| `#gallery` | Gallery Carousel section |
| `#get-involved` / `#contact` | Direct contact channels, role options, and Get Involved enquiry form |
| `#admin` | Opens the private Admin Console modal (`AdminDashboard.tsx`) |

Render Static Site (`render.yaml`) includes a catch-all SPA rewrite (`/* → /index.html`) so deep links resolve safely.

Backend HTTP API routes served by `server.ts` (`/api/*`) are documented in full in [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md). Unknown `/api/*` paths return JSON `404`.

---

## 6. Main Components and Their Responsibilities

| File | Responsibility |
| --- | --- |
| `src/App.tsx` | Fetches site payload (`fetchPublicSite`), orchestrates all one-page sections, Hero involvement capsule buttons (`Join the Movement`, `Become a Partner`, `Support Our Mission`), legal modal, and Admin Console modal state. |
| `src/components/Navbar.tsx` | Sticky header with single-line desktop nav (`1024px+`), Admin trigger, and responsive mobile drawer (auto-closes above `1024px`, locks body scroll when open). |
| `src/components/ParallaxBackdrop.tsx` | Renders full-bleed section background photography with focal-point, zoom, and scroll-linked parallax damping (`useParallax.ts`). |
| `src/components/Reveal.tsx` | `IntersectionObserver`-based reveal wrapper respecting reduced-motion preferences. |
| `src/components/GalleryCarousel.tsx` | Responsive gallery carousel with keyboard navigation (no double-advance inside lightbox), focal-point & zoom previews, thumbnail filmstrip, and accessible full-screen lightbox. |
| `src/components/CampaignMusicSection.tsx` | Campaign anthem artwork, HTML5 audio player (honest empty state when no audio file is uploaded), lyrics toggle (blank until entered), and genuine Share & Connect links (Copy Link with fallback, WhatsApp for both C.E.O numbers, Plights Facebook, Royalty Facebook, Email for both addresses, X only if configured). |
| `src/components/FloatingShareButton.tsx` | Pinned bottom-right social share button opening native device share, Copy Link, WhatsApp, Facebook, X, LinkedIn, Email, and official Facebook page links; auto-hides when modals open. |
| `src/components/GetInvolvedForm.tsx` | Validated involvement/enquiry form (client-side validation matching server rules + `autoComplete` hints + consent checkbox) with error handling, loading state, and submission reference ID receipt. |
| `src/components/Footer.tsx` | Softly blended circular emblem with motto, navigation links, official contacts, and Privacy / Terms modal triggers. |
| `src/components/LegalModal.tsx` | Privacy Policy, Terms & Safeguards dialog with `Escape` close, body scroll lock, and safe `tel:` / email contact rendering. |
| `src/components/AdminDashboard.tsx` | Private CMS modal supporting media slot upload/framing/reset, gallery upload/replace/reorder/zoom/delete, campaign song metadata/audio/lyrics, editable site copy/contacts/socials, enquiry inbox with status/notes/CSV export (formula-injection hardened), and password rotation. |
| `src/config/env.ts` | Centralised strictly typed reader for `VITE_*` client environment variables only. |
| `src/lib/supabase/client.ts` | Prepared Supabase connection boundary (`getSupabaseConfig`, `isSupabaseReady`, `SupabaseNotConfiguredError`). Not connected yet. |
| `src/lib/supabase/types.ts` | Proposed PostgreSQL row interfaces and Storage bucket constants (`plights-media`, `plights-audio`). |
| `src/services/*` | Provider-agnostic service contracts (`types.ts`), active Express adapter (`apiService.ts`), honest placeholder adapter (`supabaseService.ts`), and registry (`index.ts`). |
| `src/utils/api.ts` | HTTP client for `server.ts` `/api/*` with in-memory bearer token and strict JSON `Content-Type` validation in `parseJson()`. |
| `src/utils/clipboard.ts` | Shared `copyTextToClipboard()` (with textarea fallback) and `resolveShareUrl()` helpers. |
| `src/utils/contact.ts` | Shared `parseEmails`, `parsePhoneEntries`, `isSafeExternalUrl`, and `formatTelHref` helpers. |
| `src/hooks/useParallax.ts` | Scroll-linked parallax hook with `orientationchange`, `screen.orientation`, and `visualViewport` resize re-measurement, plus guarded `useReveal`. |

---

## 7. Current Authentication Implementation

- **Current state (local Express `server.ts`):** Single-administrator authentication (not multi-user accounts).
  - If `ADMIN_PASSCODE` env var is set, it overrides any local credential (compared via `crypto.timingSafeEqual`).
  - Otherwise, first-run setup (`POST /api/auth/setup`) hashes the admin password with `crypto.scryptSync` + 16-byte random salt and stores `{ salt, hash, createdAt }` in `data/db.json`.
  - Session tokens are HMAC-SHA256 signed with an ephemeral server-memory secret (`SESSION_SECRET = crypto.randomBytes(32)`), 12-hour TTL, monotonic `sessionVersion` (password change invalidates prior tokens and issues a fresh rotated token), and a `revokedTokenIds` `Map` swept every 15 minutes.
  - On the client (`src/utils/api.ts`), the bearer token lives **strictly in JS memory** — never `localStorage` or `sessionStorage`.
  - **Limitation:** Because `SESSION_SECRET` is generated in memory at server boot, restarting `server.ts` invalidates active sessions.
- **Target future state (Supabase Auth):** Email + password sign-in via Supabase Auth with role checks enforced **server-side via PostgreSQL Row Level Security** querying `public.profiles.role` (never frontend-only flags).

---

## 8. Current Database Assumptions

- **Active database:** Local flat JSON file `data/db.json` managed exclusively by `server.ts`, with atomic write-via-temp-file and backup-on-corruption (`db.corrupt-<timestamp>.json`).
- **Git hygiene:** `data/db.json*` and `data/uploads/*` are excluded by `.gitignore`.
- **No external DB connected yet:** Neither Supabase nor Neon is provisioned or connected. `@supabase/supabase-js` is intentionally not installed until approved.
- **Frontend caller note:** `src/App.tsx`, `src/components/GetInvolvedForm.tsx`, and `src/components/AdminDashboard.tsx` currently still import directly from `src/utils/api.ts`. `src/services/apiService.ts` wraps those functions so future migration swaps callers to `siteServices` (`src/services/index.ts`).

---

## 9. Proposed Database Tables and Relationships (DRAFT — NOT YET APPROVED OR EXECUTED)

Defined in `supabase/migrations/0001_proposed_schema.sql` and mirrored in `src/lib/supabase/types.ts`. **Do not execute until reviewed and approved.**

| Table (Proposed) | Primary Key | Key Columns & Relationships | RLS Access Summary (Proposed) |
| --- | --- | --- | --- |
| `public.profiles` | `id` (`uuid`) | FK → `auth.users(id) ON DELETE CASCADE`; `email`, `display_name`, `role` (`'admin' \| 'editor' \| 'viewer'`) | Authenticated user reads own row; only `is_admin()` can read all or update roles. |
| `public.site_content` | `id` (`integer`, check `id = 1`) | Singleton campaign copy, contacts, social URLs; `updated_by` FK → `public.profiles(id)` | Public read; `is_editor_or_admin()` insert/update. |
| `public.media_slots` | `id` (`text`, 9 fixed slot IDs) | `storage_path`, `url`, `default_url`, `title`, `caption`, `alt`, `focal_x`, `focal_y`, `zoom`, `is_uploaded`; `updated_by` FK → `public.profiles(id)` | Public read; `is_editor_or_admin()` write. |
| `public.gallery_items` | `id` (`uuid`) | `storage_path`, `url`, `title`, `caption`, `alt`, `focal_x`, `focal_y`, `zoom`, `sort_order`, `is_default`; `created_by` FK → `public.profiles(id)` | Public read; `is_editor_or_admin()` write. |
| `public.campaign_song` | `id` (`integer`, check `id = 1`) | Singleton `title`, `artist`, `subtitle`, `tagline`, `audio_storage_path`, `audio_url`, `audio_file_name`, `lyrics`; `updated_by` FK → `public.profiles(id)` | Public read; `is_editor_or_admin()` insert/update. |
| `public.enquiries` | `id` (`uuid`) | `reference_id` (unique), `full_name`, `email`, `country`, `organisation`, `interest`, `message`, `consent` (`= true`), `status`, `notes` | Public (`anon`/`authenticated`) insert **only** (`status = 'new'`, `notes = ''`, `consent = true`); `is_admin()` select/update/delete. |

**Helpers:** `public.handle_updated_at()`, `public.is_admin()`, `public.is_editor_or_admin()` (`SECURITY DEFINER`, locked `search_path = public`).

---

## 10. Required Supabase or Neon Environment Variables

**Do not configure Supabase and Neon simultaneously.** All names are documented in `.env.example` (no secrets included).

### Shared / Frontend (`VITE_*` — public browser bundle)
- `VITE_DATA_PROVIDER` — `api` *(default)* or `supabase` *(once integrated)*
- `VITE_APP_URL` — Canonical public HTTPS site URL

### Supabase (Primary Target)
- `VITE_SUPABASE_URL` — Supabase Project URL *(browser-safe with RLS)*
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase Publishable / Anon Key *(browser-safe ONLY with strict RLS)*
- `SUPABASE_SERVICE_ROLE_KEY` — **Server/Edge Functions ONLY — NEVER prefix with `VITE_` or place in frontend code**

### Neon PostgreSQL (Alternative — Server-Side Only)
- `DATABASE_URL` — **Server-Side ONLY — NEVER expose in browser code or prefix with `VITE_`** (requires a backend Web Service + object storage instead of a Static Site)

### Current Local / Interim Server (`server.ts` Only)
- `ADMIN_PASSCODE` — Optional server-side admin passcode overriding `data/db.json` credential
- `ENQUIRY_WEBHOOK_URL` — Optional HTTPS public webhook URL for enquiry forwarding (SSRF-guarded, `redirect: 'manual'`)
- `APP_URL` — Server-side canonical URL reference
- `GEMINI_API_KEY` — Reserved platform variable (not currently called by the website)

---

## 11. Storage Requirements

- **Current local storage (`server.ts`):** `data/uploads/` on local disk (magic-byte validated image uploads and audio uploads served at `/api/uploads/:filename` with HTTP Range support for audio scrubbing). Ephemeral on most PaaS containers unless a Persistent Disk is attached.
- **Target Supabase Storage buckets (proposed, not yet created):**
  - `plights-media`: Public-read, admin/editor write & delete, max 12 MB (`image/jpeg`, `image/png`, `image/webp`, `image/avif`)
  - `plights-audio`: Public-read, admin/editor write & delete, max 25 MB (`audio/mpeg`, `audio/mp4`, `audio/wav`, `audio/ogg`, `audio/webm`)
- **Bundled static assets (15 files):** 6 unique section JPGs in `src/assets/images/`, 4 unique PNGs in `public/assets/aistudio/`, plus 4 derived favicon assets (`favicon.ico`, `favicon-32x32.png`, `favicon-192x192.png`, `apple-touch-icon.png`) and the 1200×630 logo share card (`public/og-share-card.jpg`). Full list in [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

---

## 12. Required External Services

| Service | Status | Required? |
| --- | --- | --- |
| **GitHub** | Not connected yet | Yes (source repository & Render integration) |
| **Render** | `render.yaml` prepared; not deployed yet | Yes (hosting target) |
| **Supabase** | Prepared boundary + draft migration; not provisioned | Yes for production DB, Auth & Storage *(unless Neon is chosen instead)* |
| **Neon PostgreSQL** | Documented alternative only | Optional (do not pair with Supabase) |
| **Google Fonts CDN** | Active in `index.html` (`Cormorant Garamond`, `Plus Jakarta Sans`) | Yes (gracefully falls back to system fonts if blocked) |
| **Enquiry Webhook / Email Service** | Optional (`ENQUIRY_WEBHOOK_URL` in `server.ts`, or future Supabase Edge Function) | Optional |
| **WhatsApp / Facebook** | Direct outbound hyperlinks using genuine supplied URLs/numbers | No API keys needed |

No paid services or payment processors are introduced.

---

## 13. GitHub Integration Requirements

1. Create a GitHub repository in the GitHub Dashboard.
2. Push the full repository (confirming `.gitignore` excludes `node_modules/`, `dist/`, `.env*` except `.env.example`, `data/db.json*`, and `data/uploads/*`).
3. Keep `package.json` and `package-lock.json` committed together so `npm ci` runs deterministically on Render.
4. Note: Pushing local files to GitHub requires one-time Git CLI commands (`git init`, `git add .`, `git commit`, `git remote add`, `git push`) unless uploading files via the GitHub web interface.

---

## 14. Render Build and Deployment Settings

Defined in [`render.yaml`](./render.yaml):

- **Target Type:** Render Static Site (`runtime: static`)
- **Build Command:** `npm ci && npm run build`
- **Publish Directory:** `./dist`
- **Node Version:** `NODE_VERSION=22`
- **SPA Rewrite:** `/* → /index.html`
- **Security & Cache Headers:** `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, immutable caching for `/assets/*`
- **Env Vars:** `NODE_VERSION=22`, `VITE_DATA_PROVIDER` (`api` initially; change to `supabase` once connected), `VITE_APP_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (`sync: false` secrets/values prompted in Render Dashboard).
- **Important:** Deploying as a Static Site with `VITE_DATA_PROVIDER=api` will **not** provide live `/api/*` persistence; `src/utils/api.ts` now cleanly detects non-JSON SPA fallback responses and shows a clear error message instead of crashing. See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) for the interim Express Web Service option if needed before Supabase is connected.

---

## 15. Tests Actually Performed and Exact Results

*(Updated after the latest rerun verification fixes in `src/utils/api.ts` and `server.ts`.)*

| Check | Result |
| --- | --- |
| Strict TypeScript (`tsc --noEmit` with `strict: true`) | **PASS** (0 errors) |
| Production build (`vite build`) | **PASS** — all 6 `dist/src/assets/images/` JPGs, 4 `dist/assets/aistudio/` PNGs, 4 favicons, and `dist/og-share-card.jpg` verified present |
| `package.json` vs `package-lock.json` consistency | **PASS** (`lock_diffs: []` across 20 declared deps, 214 lock packages) |
| Placeholder / truncation phrase check (`TODO`, `FIXME`, `Same as above`, etc.) | **PASS** (`placeholders: NONE`) |
| `npm audit` vulnerability scan | **PASS** (`info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0`) |
| Static security grep (`dangerouslySetInnerHTML`, `innerHTML`, `eval`, `localStorage`, `sessionStorage`, hardcoded secrets, bare `rel="noreferrer"`, raw `tel:` URIs) | **PASS** — zero unsafe usages found |
| Node `v22.24.0` TypeScript compatibility (`module.stripTypeScriptTypes` on `server.ts`) | **PASS** (`ExperimentalWarning` only) |
| Live local server HTTP smoke checks (`http://localhost:3000`) | **PASS** — `/` `200`, `/api/site` `200`, `/api/auth/status` `200` (`{"authenticated":false,"needsSetup":true,"envPasscodeActive":false}`), `/api/admin/enquiries` unauth `401`, `/api/uploads/nope.png` `404`, `/favicon.ico` `200`, `/og-share-card.jpg` `200` |

### Defects Found and Fixed During Audit & Hardening
1. **`src/utils/api.ts` (`parseJson`)**: Rejects non-JSON HTTP `200` responses (e.g., SPA `index.html` rewrites on Render Static Site when `/api/*` has no backend) with a clear error instead of returning `{}`.
2. **`server.ts` (`GET /api/uploads/:filename`)**: Guarded `fs.statSync(resolved)` inside `try/catch` and checked `stat.isFile()` to avoid unhandled synchronous errors on concurrent file removal or non-file entries.
3. **`package.json` (`esbuild`)**: Aligned from `^0.25.0` to `^0.28.0` to resolve `vite@8.4.6` peerOptional conflict during `npm install --package-lock-only` / `npm ci`.
4. **`src/components/Footer.tsx` & `src/App.tsx`**: Guarded WhatsApp `target="_blank"` with `phone.digits`, validated all rendered external social URLs via `isSafeExternalUrl()`, formatted `tel:` URIs via `formatTelHref()`, and standardized `rel="noopener noreferrer"` across external links.
5. **`src/components/GetInvolvedForm.tsx`**: Added instant client-side validation matching exact server rules (name, email, country, message, consent) and `autoComplete` hints.
6. **`src/components/GalleryCarousel.tsx`**: Tracked failed images by `url` instead of permanent `id` (so replaced images recover immediately), added `onError` fallback and close-button auto-focus in the full-screen lightbox, and prevented arrow-key page scrolling inside the lightbox.
7. **`src/hooks/useParallax.ts` (`useReveal`)**: Added `IntersectionObserver` availability guard and lowered default reveal threshold to `0.06` so tall cards on compact landscape phones never remain hidden at `opacity-0`.
8. **`src/utils/clipboard.ts`**: Deduplicated clipboard copy + textarea fallback and canonical share URL resolution across `CampaignMusicSection.tsx` and `FloatingShareButton.tsx`.

---

## 16. Known Errors, Limitations, and Outstanding Work

### Unverified Tests (Not Executed in This Container)
- Live Supabase database, Auth, Storage, and Edge Function integration tests (not yet provisioned).
- Actual GitHub push and Render live build/deployment execution.
- Clean from-scratch `npm ci` execution (only `--package-lock-only` and consistency check were run to avoid modifying container `node_modules`).
- Headless browser visual rendering, keyboard/screen-reader accessibility audit, and physical mobile/tablet portrait-to-landscape rotation testing.
- End-to-end authenticated Admin Console upload/edit/delete mutation flow against a live test password (not tested to avoid writing test credentials into `data/db.json`).

### Known Limitations & Pending Organisation Inputs
- **Database not connected:** Supabase client layer is an honest placeholder throwing `SupabaseNotConfiguredError`.
- **Single-process in-memory sessions (`server.ts`):** Server restarts invalidate active admin tokens.
- **Template dependencies:** `@google/genai` is unused by website code, and `@types/multer` sits under `dependencies` instead of `devDependencies` (kept conservatively to avoid unrequested package churn; safe to prune during final deployment prep).
- **Missing optional organisation assets:** Official campaign anthem audio recording, official lyrics, optional NGO registration number, optional physical office address, and optional Instagram/YouTube/X URLs.
- **SEO canonical URLs:** `public/robots.txt`, `public/sitemap.xml`, and `index.html` OpenGraph/Twitter image URLs currently use relative paths; convert to absolute HTTPS URLs once the production domain is attached on Render.
