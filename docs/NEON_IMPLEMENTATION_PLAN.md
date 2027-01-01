# Neon implementation plan — Plights of a Single Mom Worldwide

**Status:** schema validated and original defaults seeded on an isolated Neon child branch; Express/PostgreSQL/Object Storage application integration remains in progress.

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
| `admin_users` | Administrator identity and application role | No fake administrator is seeded. Email remains optional because the current first-run setup asks only for a password. |
| `admin_credentials` | Existing scrypt password hash for the single administrator | Preserves current setup/login/password-change behaviour; plaintext passwords are never stored. |
| `admin_sessions` | Durable session IDs, expiry and revocation | Preserves the in-memory bearer-token frontend contract while making sessions survive process restarts and allowing cross-process logout/revocation. |
| `site_content` | Singleton row with the complete current SiteContent field set | Column names map directly from current camelCase fields; API continues returning camelCase. |
| `media_assets` | Object metadata: bucket, key, kind, MIME type, original filename, size, checksum | File bytes stay in Object Storage; only metadata and object keys live in Postgres. |
| `media_slots` | The nine fixed media slots and all focal/zoom/default metadata | Retains existing slot IDs, URL/default URL and uploaded flag. |
| `gallery_items` | Gallery records, display order and crop metadata | Text IDs preserve current default IDs such as `default-gallery-1`. |
| `campaign_song` | Singleton campaign song and audio reference | Retains title, artist, subtitle, tagline, lyrics, filename and URL. |
| `enquiries` | Public submissions and admin workflow state | Retains reference ID, consent, four allowed statuses, notes and timestamps. |

The SQL is additive and intended for a fresh isolated branch. It does not drop, rename, or rewrite existing tables. Initial website copy and the nine default slots should be seeded by an idempotent application seed routine that imports the existing `createDefaultDatabase()` defaults; this avoids duplicating and drifting the authoritative website copy inside SQL.

## 4. Authentication decision

**Use the existing website's password-based administrator flow, backed by durable PostgreSQL records. Do not introduce Neon Auth in this migration.** Neon Auth is not enabled on the project's main branch, and changing identity providers would add unnecessary setup and risk changing the current administrator experience.

- `admin_credentials` stores only the existing Node scrypt hash and timestamps. It never stores plaintext passwords.
- `admin_sessions` stores a session UUID, administrator ID, expiry and revocation time. The signed bearer token remains in browser memory as it does today; Express verifies its signature and checks the session UUID against PostgreSQL on every protected request.
- The first-run setup route remains available only while no credential exists. The bootstrap must be protected by a one-time deployment setup secret or an equivalent owner-controlled provisioning step, so an arbitrary visitor cannot claim the administrator account.
- Password changes revoke all active sessions and issue a fresh session to the current administrator, matching the existing flow.
- Login/setup rate limiting must move out of process memory (for example, a small PostgreSQL-backed attempt window) before production. The current process-local limiter is not sufficient across restarts or multiple instances.
- Keep a persistent high-entropy `SESSION_SECRET` in Render server-side environment settings. Never generate a new secret on every process start and never expose it to Vite/browser variables.

This preserves the existing single-admin console experience without adding a new auth provider or requiring an email address that the current setup form does not collect.

## 5. Media storage decision

Neon Object Storage is enabled on the isolated validation branch in region `eu-central-1`. The `plights-public-media` public-read bucket has been created on that child branch only; use separate logical prefixes for images and campaign audio.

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

1. **Migration review:** confirm table/field mapping and password/session persistence design. No primary-branch writes.
2. **Isolated Neon branch:** create a child branch from the project's main branch; apply this migration only after approval. Verify tables, constraints and indexes.
3. **Seed and parity tests:** seed the existing defaults idempotently; compare the resulting public payload against the current default payload.
4. **Backend repository layer:** replace JSON-file persistence with parameterised PostgreSQL queries and transactions. Keep the API route/response contract.
5. **Authentication:** wire the current password setup/login/logout/change-password routes to scrypt credential storage and persistent sessions; verify bootstrap protection, role checks, session restoration, logout, expiry, password-change revocation and unauthorised access.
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

- Current `SESSION_SECRET` is generated in memory on each server start; replace this with a persistent Render secret. The revised schema now provides durable credential and session records.
- Current revoked-token and rate-limit maps are process-local; persist session revocations in `admin_sessions` and implement shared rate limiting before production.
- Current JSON database and Multer upload directory depend on local disk; they are not a durable production data store.
- The existing Render Blueprint is static-only while the active frontend provider is `api`; it cannot host the Express API as configured. Deployment architecture must be corrected before a functional live launch.
- The previous SQL draft is Supabase-specific (Auth schema, RLS helpers and Storage policies); it must not be executed on Neon.

## 10. Safety boundary

The schema migration and default-content seed have been applied only to the isolated Neon child branch. No Neon Auth provisioning is part of this design. The preview media bucket exists only on that child branch. No production secret has been requested, and the primary Neon database and GitHub `main` remain untouched.
## 11. Isolated schema validation — 1 January 2027

- Created Neon child branch `plights-neon-schema-validation` (`br-late-sunset-bgzwltvr`) from the project default branch.
- Applied `db/neon/migrations/0001_initial_schema.sql` in a single transaction on that child branch only; all 18 SQL statements completed successfully.
- Verified all nine application tables plus `app_schema_migrations` exist.
- Inspected every application table's columns, primary keys, foreign keys, unique indexes, check constraints and secondary indexes. The expected definitions are present.
- Confirmed the migration marker `0001_initial_neon_schema` was recorded.
- Confirmed Neon Object Storage is enabled on the isolated branch in `eu-central-1`.
- Re-checked the project's primary/default branch: it still has no application tables. No schema was applied there.

**Scope of this validation:** this section records the DDL/schema validation completed at that stage. The subsequent default-content seed and bucket creation are recorded in section 12. No admin account or password was created, no application backend was connected, and no website routes or uploads have been end-to-end tested. The isolated branch is intentionally retained for the next integration stage.

## 12. Default content seed and preview media bucket — 1 January 2027

- Imported the original `createDefaultDatabase()` defaults from `server.ts` into the isolated Neon child branch using idempotent inserts (`ON CONFLICT DO NOTHING`).
- Seeded all 9 original media slots with their original URLs, labels, captions, alt text, focal positions, zoom and aspect recommendations.
- Seeded all 7 original gallery entries with their original IDs, text, crop metadata and display order.
- Seeded the full original `SiteContent` copy/contact/social record and the original campaign-song metadata.
- Verified counts: 9 media slots, 7 gallery items, 1 site-content row, 1 campaign-song row. Verified organisation name, tagline, slot IDs and gallery order.
- Created the `plights-public-media` Neon Object Storage bucket with `public_read` access on the isolated child branch only. It is empty; no files have been uploaded yet.
- No admin credential, session, enquiry or user data was created. No API route has yet been connected to PostgreSQL or Object Storage.
- Reconfirmed the seed and bucket operations were scoped to `plights-neon-schema-validation`; the primary/default branch remains unchanged.

**Next implementation work:** add the PostgreSQL driver and S3-compatible storage client with a reproducible lockfile; refactor the Express handlers to use durable repositories and storage while retaining the existing API response shapes; implement owner-controlled first-run administrator bootstrap, persistent sessions and shared rate limiting; then run route/admin regression tests and build checks before creating an isolated Render Web Service preview.
