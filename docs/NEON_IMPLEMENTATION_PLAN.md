# Neon implementation plan — Plights of a Single Mom Worldwide

**Status:** reviewed implementation proposal; no database migration applied and no application code changed by this document.

## 1. Existing functionality to preserve

The current React frontend and Express API define the compatibility contract. The migration and implementation must retain:

- Public site payload: all nine named media slots, ordered gallery, campaign song, all site copy/contact/social fields, and the email-notification status.
- Enquiry form: name, email, country, optional organisation, interest category, message, consent, reference number, creation time, and notification result.
- Administrator setup/login/logout/status and password-change flow, with the same console access outcome.
- Media-slot upload, metadata editing, reset-to-bundled-default.
- Multi-image gallery upload, image replacement, metadata editing, reordering, deletion.
- Campaign song metadata, audio upload and audio removal.
- Site content editing.
- Enquiry inbox listing, status/notes updates, and deletion.
- Existing frontend JSON response shapes and URL fields. We should keep the current `/api/*` contract so the React pages do not need a redesign.

The exact current API route inventory is recorded in the implementation checklist below.

## 2. Proposed runtime architecture

```text
Browser (React/Vite)
        |
        | same-origin /api/* requests
        v
Render Node Web Service (Express)
        |             |
        |             +---- Neon Object Storage (images + campaign audio)
        |
        +------------------ Neon PostgreSQL
        |
        +------------------ notification provider/webhook (optional, existing behaviour retained)
```

The browser must never receive `DATABASE_URL`, Neon S3 credentials, auth signing secrets, or privileged database credentials. Keep `VITE_DATA_PROVIDER=api`. Render must run the Express service (which can serve the built Vite `dist` directory) rather than the current static-only Blueprint configuration.

## 3. Migration design

File: `db/neon/migrations/0001_initial_schema.sql`

| Table | Purpose | Compatibility notes |
|---|---|---|
| `admin_users` | Map a verified Neon Auth subject to application role | No fake administrator is seeded. Role is checked by Express on every protected request. |
| `site_content` | Singleton row with the complete current SiteContent field set | Column names map directly from current camelCase fields; API continues returning camelCase. |
| `media_assets` | Object metadata: bucket, key, kind, MIME type, original filename, size, checksum | File bytes stay in Object Storage; only metadata and object keys live in Postgres. |
| `media_slots` | The nine fixed media slots and all focal/zoom/default metadata | Retains existing slot IDs, URL/default URL and uploaded flag. |
| `gallery_items` | Gallery records, display order and crop metadata | Text IDs preserve current default IDs such as `default-gallery-1`. |
| `campaign_song` | Singleton campaign song and audio reference | Retains title, artist, subtitle, tagline, lyrics, filename and URL. |
| `enquiries` | Public submissions and admin workflow state | Retains reference ID, consent, four allowed statuses, notes and timestamps. |

The SQL is additive and intended for a fresh isolated branch. It does not drop, rename, or rewrite existing tables. Initial website copy and the nine default slots should be seeded by an idempotent application seed routine that imports the existing `createDefaultDatabase()` defaults; this avoids duplicating and drifting the authoritative website copy inside SQL.

## 4. Authentication decision

The current app has a single-administrator password setup/login flow and in-memory bearer sessions. Neon Auth is **not currently enabled** on the project's main branch, so this plan does not assume it is already available.

Recommended implementation:
1. Provision Neon Auth on the isolated development branch after confirming the project's free-tier availability and settings.
2. Keep the current administrator console experience, but replace the fragile in-memory token with verified Neon Auth sessions.
3. Add the first verified auth subject to `admin_users` through a server-only bootstrap procedure; never allow public signup or client-controlled role assignment.
4. Express verifies the session token and then checks the corresponding `admin_users.role` on every admin route.
5. Keep a deliberate recovery procedure for the organisation owner. Do not seed a default password or expose a setup endpoint that can be claimed by an arbitrary visitor.

If Neon Auth cannot meet the required no-cost or UX constraints, pause and review a server-side password + persistent session alternative before implementation. Do not silently switch auth models.

## 5. Media storage decision

Neon Object Storage is currently reported as enabled/available on the project's main branch in region `eu-central-1`. Use separate logical prefixes within a bucket (or separate buckets if supported at no added cost) for images and audio.

- Preserve the currently accepted image formats and upload limits until compatibility tests justify a change.
- Preserve accepted campaign audio formats and the current audio Range-request/scrubbing behaviour.
- Upload bytes to Object Storage; store object key and metadata in `media_assets`; update the corresponding slot/gallery/song row in a database transaction.
- Return the same `url` fields expected by the frontend. Use stable public URLs or short-lived signed URLs according to the bucket access model.
- On replace/delete, remove an old object only after confirming no media slot, gallery item, or song still references it.
- Keep bundled static assets served from the website build; do not copy them into object storage unnecessarily.

## 6. API compatibility map

| Existing route | Required behaviour after migration |
|---|---|
| `GET /api/site` | Return complete public payload with nine slots, ordered gallery, song, content and notification configuration. |
| `POST /api/enquiries` | Validate and persist submission; return reference ID, timestamp and notification result. |
| `GET /api/auth/status` | Report authenticated/setup state for the current administrator session. |
| `POST /api/auth/setup`, `POST /api/auth/login`, `POST /api/auth/logout` | Preserve admin console sign-in/setup/logout behaviour using durable verified sessions. |
| `POST /api/admin/media-slots/:slotId/upload`, `PUT /api/admin/media-slots/:slotId`, `POST /api/admin/media-slots/:slotId/reset` | Upload, edit crop/caption metadata, or restore the supplied default. |
| `POST /api/admin/gallery/upload`, `POST /api/admin/gallery/:id/replace`, `PUT /api/admin/gallery/:id`, `POST /api/admin/gallery/reorder`, `DELETE /api/admin/gallery/:id` | Preserve multi-upload, replace, metadata, ordering and delete workflows. |
| `PUT /api/admin/song`, `POST /api/admin/song/audio`, `DELETE /api/admin/song/audio` | Preserve campaign song editing and audio lifecycle. |
| `PUT /api/admin/content` | Persist the complete SiteContent object. |
| `GET /api/admin/enquiries`, `PATCH /api/admin/enquiries/:id`, `DELETE /api/admin/enquiries/:id` | Preserve inbox, allowed status transitions, notes and delete. |
| `POST /api/admin/change-password` | Retain a secure credential recovery/change path appropriate to the chosen auth provider. |

## 7. Implementation sequence

1. **Migration review:** confirm table/field mapping and auth choice. No primary-branch writes.
2. **Isolated Neon branch:** create a child branch from the project's main branch; apply this migration only after approval. Verify tables, constraints and indexes.
3. **Seed and parity tests:** seed the existing defaults idempotently; compare the resulting public payload against the current default payload.
4. **Backend repository layer:** replace JSON-file persistence with parameterised PostgreSQL queries and transactions. Keep the API route/response contract.
5. **Authentication:** provision/configure the chosen auth mechanism on the isolated branch; verify identity, role mapping, session restoration, logout, expiry and unauthorised access.
6. **Object storage:** verify bucket availability and credentials; migrate upload/delete/read flows and audio byte-range support.
7. **Regression tests:** run every route in the compatibility map, including validation failures, unauthorized access, concurrent updates and process restarts.
8. **Frontend/build checks:** clean install, TypeScript check, production build, then desktop/tablet/mobile checks. Avoid changing visual design unless a functional fix requires it.
9. **Render preview:** deploy an isolated preview Web Service with development-only secrets and database/storage branch credentials. Keep production and `main` untouched.
10. **Go-live review:** inspect logs, persistence, media delivery, enquiry flow and admin security. Request separate approval before production cutover, main merge or primary Neon changes.

## 8. Acceptance checklist

- [ ] Public homepage content and all default imagery remain unchanged.
- [ ] All nine media slots load and can be edited/reset.
- [ ] Gallery order, crop metadata, uploads, replacements and deletions persist after restart.
- [ ] Campaign song metadata and audio playback/scrubbing work.
- [ ] Enquiries persist, receive unique reference IDs and appear only in the admin inbox.
- [ ] Status/notes edits and deletion persist.
- [ ] No unauthenticated request can access or mutate admin data.
- [ ] Admin sessions survive normal process restarts and are invalidated on logout/expiry.
- [ ] Uploads survive redeploy/restart and are not stored on ephemeral Render disk.
- [ ] No database or storage secret appears in browser assets, source maps or client environment variables.
- [ ] TypeScript, production build and responsive smoke tests pass.

## 9. Known issues to address during implementation

- Current `SESSION_SECRET` is generated in memory on each server start; sessions become invalid after restart.
- Current revoked-token and rate-limit maps are process-local and do not coordinate across instances.
- Current JSON database and Multer upload directory depend on local disk; they are not a durable production data store.
- The existing Render Blueprint is static-only while the active frontend provider is `api`; it cannot host the Express API as configured. Deployment architecture must be corrected before a functional live launch.
- The previous SQL draft is Supabase-specific (Auth schema, RLS helpers and Storage policies); it must not be executed on Neon.

## 10. Safety boundary

This is a proposal for review. No migration has been run, no Neon Auth provisioning has been performed, no storage bucket has been created, no production secret has been requested, and no changes have been made to the primary Neon database or GitHub `main`.
