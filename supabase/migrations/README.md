# Supabase Migrations

This directory holds SQL migrations for **Plights of a Single Mom Worldwide** once a Supabase project is provisioned.

## Current Status

- **No Supabase project is connected yet.**
- **`0001_proposed_schema.sql` has NOT been executed.** It is a documented draft matching the proposed TypeScript row interfaces in `src/lib/supabase/types.ts`.
- Do **not** apply `0001_proposed_schema.sql` to production until the receiving developer/AI and organisation owner review and approve the final table names, columns, Storage bucket rules, and Row Level Security (RLS) policies.

## Migration Ordering & Naming

Use zero-padded numeric prefixes so migrations remain deterministic:

1. `0001_proposed_schema.sql` — Draft tables (`profiles`, `site_content`, `media_slots`, `gallery_items`, `campaign_song`, `enquiries`), `updated_at` trigger helper, RLS policies, and Storage bucket policy templates.
2. Future approved changes should be added as new files (`0002_...sql`, `0003_...sql`) rather than editing migrations that have already been applied in any shared environment.

## How to Apply (Dashboard First)

1. Create a Supabase project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor** → **New Query**.
3. Carefully review and uncomment/adjust `0001_proposed_schema.sql` after approving the schema.
4. Run the approved SQL script and confirm **Row Level Security** is enabled on every table under **Database → Tables**.
5. Create the two proposed Storage buckets (`plights-media` and `plights-audio`) under **Storage**, confirming public read access only for published media/audio and admin-only write/delete access.
6. Create the initial admin user in **Authentication → Users**, then insert/promote that user's UUID into `public.profiles` with `role = 'admin'` via SQL Editor (never from browser code).

If the team later adopts the Supabase CLI for automated migrations, copy approved SQL files as timestamped migrations via `supabase migration new` and review diffs before pushing.

## Rollback Discipline

- Take a database backup/snapshot before running any destructive schema change (`DROP TABLE`, `ALTER COLUMN TYPE`, etc.).
- Document the matching reverse SQL statement in the pull request description whenever modifying an active table.

## Alternative Provider Note

If **Neon PostgreSQL** is selected instead of Supabase, do **not** run Supabase-specific `auth.users` / `auth.uid()` / `storage.objects` policies directly. Adapt the table definitions into server-side migrations run strictly from a backend API service, and never expose Neon's `DATABASE_URL` in browser code. See `docs/DATABASE_INTEGRATION.md`.
