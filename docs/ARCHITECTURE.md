# Architecture Overview

## 1. Repository Layout

```text
.
├── .env.example                     # Safe environment variable template (no secrets)
├── .gitignore                       # Excludes secrets, node_modules, dist, data/db.json, uploads
├── HANDOVER_REPORT.md               # AI-to-AI handover report & verification record
├── README.md                        # Project overview & quickstart
├── index.html                       # HTML entry point, SEO metadata, OpenGraph, JSON-LD
├── metadata.json                    # App name and description metadata
├── package.json                     # Dependencies and npm scripts
├── package-lock.json                # npm lockfile
├── render.yaml                      # Render Static Site deployment blueprint
├── server.ts                        # Local / interim Express server + file/JSON persistence
├── tsconfig.json                    # Strict TypeScript compiler configuration
├── vite.config.ts                   # Vite config (+ copy-unbundled-src-assets build plugin)
├── data/
│   ├── db.json                      # Local runtime database (gitignored, auto-created)
│   └── uploads/
│       └── .gitkeep                 # Keeps uploads folder present; contents gitignored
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
│   └── assets/aistudio/             # 4 bundled PNG brand/emblem assets
├── src/
│   ├── main.tsx                     # React root mount
│   ├── index.css                    # Tailwind CSS v4 + design tokens + orientation/safe-area CSS
│   ├── App.tsx                      # One-page campaign layout & state orchestration
│   ├── types.ts                     # Shared domain interfaces
│   ├── assets/images/               # 6 bundled JPG section photographs (copied to dist/src/assets)
│   ├── config/
│   │   └── env.ts                   # Centralised typed client env reader (`VITE_*` only)
│   ├── hooks/
│   │   └── useParallax.ts           # GPU-smooth scroll parallax + orientation/viewport listener
│   ├── lib/supabase/
│   │   ├── client.ts                # Prepared Supabase connection boundary (not connected)
│   │   └── types.ts                 # Proposed Postgres row interfaces & bucket constants
│   ├── services/
│   │   ├── types.ts                 # Provider-agnostic service contracts & error types
│   │   ├── apiService.ts            # Active Express `/api/*` adapter wrapping `src/utils/api.ts`
│   │   ├── supabaseService.ts       # Honest placeholder throwing `SupabaseNotConfiguredError`
│   │   └── index.ts                 # Centralised service registry selected by `VITE_DATA_PROVIDER`
│   ├── utils/
│   │   ├── api.ts                   # HTTP client for Express `/api/*` (in-memory bearer token)
│   │   ├── clipboard.ts             # Shared clipboard copy & canonical share URL helpers
│   │   └── contact.ts               # Shared email/phone parsers & safe URL/tel helpers
│   └── components/
│       ├── AdminDashboard.tsx       # Password-protected CMS modal (media, gallery, song, copy, enquiries)
│       ├── CampaignMusicSection.tsx # Campaign anthem audio player, lyrics toggle, genuine Share & Connect links
│       ├── FloatingShareButton.tsx  # Pinned bottom-right social share button (native, copy, WhatsApp, FB, X, LinkedIn, Email)
│       ├── Footer.tsx               # Footer brand emblem, quick links, legal triggers, official contacts
│       ├── GalleryCarousel.tsx      # Image carousel with keyboard navigation, filmstrip, and lightbox
│       ├── GetInvolvedForm.tsx      # Validated enquiry form with consent checkbox and receipt state
│       ├── LegalModal.tsx           # Privacy, Terms, and Safeguard/Transparency modal
│       ├── Navbar.tsx               # Sticky single-line desktop nav (1024px+) + responsive mobile drawer
│       ├── ParallaxBackdrop.tsx     # Full-bleed focal-point-aware parallax background layer
│       └── Reveal.tsx               # IntersectionObserver scroll-reveal animation wrapper
└── supabase/
    └── migrations/
        ├── README.md                # Approval gate and migration workflow
        └── 0001_proposed_schema.sql # Draft PostgreSQL schema + RLS policies (unexecuted)
```

---

## 2. Entry Points & Build Pipeline

- **Browser entry:** `index.html` → `src/main.tsx` → `src/App.tsx`.
- **Vite build plugin (`vite.config.ts`):** `copy-unbundled-src-assets` copies `src/assets/` into `dist/src/assets/` on build completion so root-relative URLs like `/src/assets/images/...` continue to resolve in production static builds. **Do not remove this plugin** unless all image URLs are refactored to static ES imports or moved into `public/`.
- **Styling:** `src/index.css` imports Tailwind CSS v4 (`@import "tailwindcss";`), defines typography (`Cormorant Garamond` + `Plus Jakarta Sans`), safe-area insets (`env(safe-area-inset-*)`), `text-size-adjust: 100%`, and compact landscape overrides (`@media (orientation: landscape) and (max-height: 540px)`).
- **Development server:** `npm run dev` runs `tsx server.ts`, serving `/api/*` and mounting Vite dev middleware on port `3000`.

---

## 3. Page Sections & Components

`src/App.tsx` renders a single-page international campaign flow:

1. **Navbar (`Navbar.tsx`)** — Sticky header with brand logo, 8 single-line desktop links shown from `1024px+` (`lg`), Admin trigger, and responsive mobile drawer (auto-closes above `1024px`, locks body scroll when open).
2. **Hero** — Full-bleed parallax photograph, motto emblem, campaign headline, primary CTAs, and compact rounded involvement buttons (**Join the Movement**, **Become a Partner**, **Support Our Mission**) that scroll to `#get-involved` and pre-select the matching interest role.
3. **The Reality** — Distinct evening market photograph with editorial framing of challenges faced by single mothers.
4. **About & Vision** — Organisation overview, vision statement, and core humanitarian pillars.
5. **Empowerment** — Distinct workshop parallax banner and focus areas.
6. **Global Movement** — Distinct global solidarity parallax banner and international outlook.
7. **Campaign Anthem & Share (`CampaignMusicSection.tsx`)** — Distinct campaign artwork, HTML5 audio player (displays empty state honestly until official audio is uploaded), lyrics viewer (blank until supplied), and Share & Connect links pointing to genuine destinations (Copy Link with clipboard fallback, WhatsApp for both C.E.O numbers, Plights Official Facebook, Royalty Facebook, Email to both addresses, and X only when configured).
8. **Gallery (`GalleryCarousel.tsx`)** — Responsive carousel with focal-point + zoom support, thumbnail filmstrip, keyboard arrow handling (preventing double-advance inside lightbox), and full-screen accessible lightbox.
9. **Get Involved (`GetInvolvedForm.tsx`)** — Condensed mobile-friendly contact/role layout + validated enquiry form with explicit consent checkbox and reference receipt ID.
10. **Final Statement & Footer (`Footer.tsx`)** — Distinct horizon parallax closing statement, warm-ivory emblem framing, official contacts, and legal modal triggers (`LegalModal.tsx`).
11. **Admin Console (`AdminDashboard.tsx`)** — Modal overlay supporting media slot replacement & focal/zoom framing, gallery upload/reorder/replace/zoom/delete, campaign song metadata/audio/lyrics management, editable copy/contact/social fields, enquiry inbox with status/notes/CSV export (formula-injection hardened), and password rotation.

---

## 4. Service Layer & Migration Path

- **Current state:** `src/utils/api.ts` implements HTTP calls to `server.ts` (`/api/*`) with an in-memory bearer token (`let adminToken`). `src/services/apiService.ts` wraps those functions under the provider-agnostic contracts in `src/services/types.ts`.
- **Direct imports to swap later:** `src/App.tsx`, `src/components/GetInvolvedForm.tsx`, and `src/components/AdminDashboard.tsx` currently still import directly from `src/utils/api.ts` to preserve tested behaviour without unnecessary churn. Once `src/services/supabaseService.ts` is implemented, update those components to call `siteServices` from `src/services`.

---

## 5. Current Express API Contract (`server.ts`)

| Method & Path | Auth | Purpose |
| --- | --- | --- |
| `GET /api/uploads/:filename` | Public | Serves validated uploaded media/audio files from `data/uploads/` with stream error handling |
| `GET /api/site` | Public | Returns media slots, gallery items, campaign song, site content, and webhook status flag |
| `POST /api/enquiries` | Public (rate-limited) | Validates & stores enquiry submission; optionally fires hardened SSRF-guarded webhook (`ENQUIRY_WEBHOOK_URL`) |
| `GET /api/auth/status` | Public | Reports `{ authenticated, needsSetup, envPasscodeActive }` |
| `POST /api/auth/setup` | Public (rate-limited, first run only) | Sets initial admin password when none is configured |
| `POST /api/auth/login` | Public (rate-limited) | Verifies admin password, issues in-memory session token |
| `POST /api/auth/logout` | Public | Revokes current session token |
| `POST /api/admin/media-slots/:slotId/upload` | Admin | Uploads image (magic-byte checked) for a media slot |
| `PUT /api/admin/media-slots/:slotId` | Admin | Updates title, caption, alt, focal point, and zoom |
| `POST /api/admin/media-slots/:slotId/reset` | Admin | Resets slot to bundled default asset |
| `POST /api/admin/gallery/upload` | Admin | Uploads one or more gallery images (magic-byte checked) |
| `POST /api/admin/gallery/:id/replace` | Admin | Replaces an existing gallery image file |
| `PUT /api/admin/gallery/:id` | Admin | Updates gallery item metadata, focal point, and zoom |
| `POST /api/admin/gallery/reorder` | Admin | Persists gallery display order |
| `DELETE /api/admin/gallery/:id` | Admin | Deletes gallery item and uploaded file |
| `PUT /api/admin/song` | Admin | Updates campaign anthem metadata and lyrics |
| `POST /api/admin/song/audio` | Admin | Uploads campaign anthem audio file |
| `DELETE /api/admin/song/audio` | Admin | Removes uploaded audio file |
| `PUT /api/admin/content` | Admin | Updates site copy, contacts, and social links |
| `GET /api/admin/enquiries` | Admin | Lists all submitted enquiries |
| `PATCH /api/admin/enquiries/:id` | Admin | Updates enquiry status and internal notes |
| `DELETE /api/admin/enquiries/:id` | Admin | Deletes an enquiry |
| `POST /api/admin/change-password` | Admin | Changes admin password, increments `sessionVersion`, revokes prior tokens, returns fresh token |

---

## 6. Bundled Asset Manifest (15 Files)

All 15 bundled image/icon assets are present on disk and actively referenced. The 10 photography/brand originals were verified unique by SHA-256 hash; the 5 favicon and social share files are derived directly from `PLIGHTS_LOGO-MOTTO_1_870f15bf.png`.

**Section photographs (`src/assets/images/`, copied to `dist/src/assets/images/` on build):**
- `hero_mother_child_1798776044897.jpg` — Hero backdrop
- `reality_evening_market_1798776046037.jpg` — The Reality section
- `empowerment_workshop_1798776044736.jpg` — Empowerment section
- `global_solidarity_1798776044870.jpg` — Global Movement section
- `campaign_anthem_art_1798776045289.jpg` — Campaign Anthem artwork
- `final_horizon_mother_1798776045720.jpg` — Final Statement section

**Brand & gallery PNGs (`public/assets/aistudio/`, served at `/assets/aistudio/`):**
- `PLIGHTS_LOGO-MOTTO_1_870f15bf.png` — Primary emblem with motto & JSON-LD `logo`
- `logo_PLIGHTS_40b380ae.png` — Monochrome/secondary logo mark
- `ChatGPT_Image_Sep_21__2026__09_56_28_AM_bba4030e.png` — About / featured visual & gallery default
- `IMAGE_plights_fd7208b8.png` — Gallery default photograph

**Favicons & social share card (`public/`, served at root `/`):**
- `favicon.ico` — Multi-size browser favicon (16×16, 32×32, 48×48)
- `favicon-32x32.png` — PNG favicon (32×32)
- `favicon-192x192.png` — Android / high-DPI icon (192×192)
- `apple-touch-icon.png` — iOS home-screen icon (180×180)
- `og-share-card.jpg` — Branded 1200×630 OpenGraph / Twitter share preview embedding the exact official motto logo
