# Neon migration review and implementation plan

## Status
**Draft for review only.** This branch contains a proposed additive PostgreSQL schema. No SQL has been applied to the Neon project, no storage buckets have been created, no production settings have been changed, and `main` has not been touched.

- Repository: `samvolume1-hub/plights-of-a-single-mom-worldwide`
- Review branch: `work/neon-migration-review`
- Neon project: `Plights of a Single Mom Worldwide` (Free plan, PostgreSQL 17, eu-central-1)
- Proposed migration: `db/migrations/0001_neon_schema.sql`

## Existing behaviour mapped to persistent data

| Existing website feature | Neon destination | Compatibility requirement |
|---|---|---|
| Editable site copy, contact and social links | `site_content` singleton | Preserve every field in `SiteContent`; API continues returning camelCase |
| Nine editable image slots | `media_slots` | Preserve slot IDs, labels, default URLs, captions, alt text, focal point, zoom and upload state |
| Photo gallery | `gallery_items` | Preserve UUID, title/caption/alt, crop, order, default flag and CRUD/reorder behaviour |
| Campaign song | `campaign_song` singleton | Preserve title, artist, subtitle, tagline, lyrics, audio URL and file name |
| Public enquiries | `enquiries` | Preserve reference ID, all submitted fields, consent, status, notes, timestamps and admin actions |
| Single administrator | `admin_credentials` | Retain existing scrypt hash + salt; no plaintext password migration |
| Bearer sessions and logout revocation | `admin_sessions` | Persist expiry/revocation so restart does not silently invalidate or forget revoked sessions |
| API throttling | `rate_limit_windows` | Replace process-local rate-limit counters with persistent, hashed client identifiers |

The schema deliberately does not introduce multi-user roles or a new auth product in this first migration. The current application is a single-administrator system. Keeping its existing password setup/login/change-password contract is the lowest-risk way to preserve the admin console. Neon Auth can be evaluated later as a separate, explicitly approved change.

## Migration review notes

1. The SQL is additive: it creates tables, constraints and indexes only. It contains no `DROP`, `TRUNCATE`, destructive `ALTER`, data rewrite or production seed.
2. Singleton tables enforce `id = 1` for website content and campaign song.
3. Enquiry status and consent are constrained in PostgreSQL as well as validated in the API.
4. Uploaded media stores an object key separately from its public URL. Bundled default assets remain normal application asset URLs and are not copied into object storage.
5. The existing `db.json` data is not automatically imported by this DDL. A separate one-time, idempotent import must read the existing JSON and upsert records only after a backup/export and a field-by-field validation. No import should run on application startup.
6. The migration intentionally avoids assumptions about Neon Auth's internal schema. Administrator credentials remain application-managed for this compatibility phase.
7. The migration is written as simple SQL statements so it can be inspected and tested statement-by-statement; no stored procedures or triggers are required.

## Implementation plan

### Phase 1 — Approve and validate the schema
- Review `0001_neon_schema.sql` and confirm the single-admin compatibility approach.
- Create a dedicated Neon development branch from the project's current main branch.
- Apply the reviewed migration only to that isolated branch.
- Verify tables, column types, constraints, indexes, singleton enforcement and clean rollback/discard behaviour.
- Do not apply anything to the Neon main branch at this stage.

### Phase 2 — Backend persistence adapter
- Keep Express as the sole database client; use backend-only `pg` (or a thin query layer) with server-only `DATABASE_URL`.
- Add typed repository functions for site content, media slots, gallery, campaign song, enquiries, admin credentials, sessions and rate limits.
- Preserve all existing `/api/*` routes and response shapes consumed by `src/utils/api.ts`.
- Map database snake_case columns to the existing camelCase TypeScript interfaces.
- Use parameterized SQL, transactions for multi-row gallery reorder and safe file metadata changes, and explicit validation at the API boundary.
- Seed current defaults only when rows are missing. Never overwrite edited website content on restart.

### Phase 3 — Authentication and abuse controls
- Preserve first-run password setup, login, logout, change-password and the existing scrypt hash format.
- Require a strong server-only `SESSION_SECRET`; remove the generated-per-process production fallback.
- Persist session expiry and revocation in `admin_sessions`; use secure, HttpOnly, SameSite cookie sessions as the preferred hardening target. If the existing bearer contract is retained temporarily, keep tokens in memory on the client and persist only token IDs server-side.
- Move login, setup and enquiry throttling to atomic database-backed windows; hash client identifiers before persistence.
- Keep all administrator authorization checks in Express. A valid session alone must never bypass route-level authorization.

### Phase 4 — Media storage
- Neon Object Storage is enabled for the project's region. Proposed buckets: public-read `plights-media` for website/gallery images and public-read `plights-audio` for the campaign anthem.
- Create buckets only after approval. Use private write credentials exclusively on the server; do not expose S3 credentials in `VITE_*` variables.
- Preserve upload limits, MIME checks and magic-byte validation from the current Multer implementation.
- Upload new objects first, commit the database pointer second, and delete an old object only after the new pointer is committed and no record references the old key.
- Serve bundled defaults from the frontend as today; only uploaded files move to object storage.

### Phase 5 — Data migration and parity tests
- Export and back up the current `data/db.json` and upload directory before any import.
- Build a one-time idempotent importer for all content, nine slots, gallery items, campaign song, enquiries and the existing password salt/hash.
- Copy existing uploaded files to object storage and map their URLs to stable object keys; verify every object before switching database pointers.
- Test public site loading, enquiry validation and receipt, webhook notification, admin setup/login/logout/password change, all media-slot actions, gallery multi-upload/replace/edit/reorder/delete, song metadata/audio upload/delete, content editing, and enquiry status/notes/delete.
- Test restart/redeploy persistence, expired/revoked sessions, rate limits, invalid uploads, and unauthorized access.
- Compare public API JSON before/after to ensure the frontend contract remains unchanged.

### Phase 6 — Render preview, then production approval
- Replace the current static-only Render Blueprint with a Node Web Service deployment that runs the Express server and serves the built Vite frontend from `dist`. This is required because the current static-only blueprint cannot run `server.ts`.
- Keep `VITE_DATA_PROVIDER=api`; browser requests remain same-origin `/api/*`. Keep `DATABASE_URL`, `SESSION_SECRET` and object-storage credentials server-only.
- Deploy only to an isolated Render preview service first.
- Run the full parity checklist against the live preview, including mobile/tablet/desktop and a fresh browser session.
- Production migration, production service changes, and merging to `main` each require separate explicit approval.

## Open decisions before applying the migration
1. Approve the schema as drafted, especially retaining the existing single-admin scrypt flow for the first release.
2. Confirm whether uploaded media buckets should be public-read (matching the current public website behaviour) — this is the proposed default.
3. Confirm whether the data importer should migrate existing local JSON/uploads if any have been created, or seed only the current bundled defaults if the site has never been edited.

## Safety boundary
Until the user explicitly approves the reviewed migration, do not apply SQL to Neon main or the development branch. Do not create/delete buckets, migrate files, change Render services, merge to `main`, or deploy production.
