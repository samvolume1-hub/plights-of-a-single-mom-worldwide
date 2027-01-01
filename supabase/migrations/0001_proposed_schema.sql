-- =============================================================================
-- PLIGHTS OF A SINGLE MOM WORLDWIDE
-- PROPOSED SUPABASE POSTGRESQL SCHEMA & RLS POLICY TEMPLATE
-- =============================================================================
--
-- STATUS: DRAFT / PROPOSED — NOT YET EXECUTED OR APPROVED.
--
-- Mirrors the proposed TypeScript interfaces in `src/lib/supabase/types.ts`.
-- Review every table name, column, constraint, Storage bucket policy, and
-- Row Level Security (RLS) rule with the organisation before executing in
-- Supabase SQL Editor.
--
-- SECURITY PRINCIPLES:
--   1. RLS is enabled on EVERY table in the `public` schema.
--   2. Public visitors (`anon`) may only READ published content/media/gallery/song
--      and INSERT new rows into `enquiries` with validated defaults.
--   3. Public visitors can NEVER read, update, or delete `enquiries`, `profiles`,
--      or admin-managed content.
--   4. Admin privilege checks query `public.profiles` via a `SECURITY DEFINER`
--      helper with a locked `search_path`, never client-submitted metadata.
--   5. No fake users, dummy accounts, or fabricated organisational data are
--      seeded by this migration.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Extensions
-- -----------------------------------------------------------------------------
create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 2. Shared updated_at trigger
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. Profiles (linked to Supabase Auth `auth.users`)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text,
  role text not null default 'viewer' check (role in ('admin', 'editor', 'viewer')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Helper: true iff the currently authenticated user has role = 'admin'.
-- Locked search_path prevents search-path hijacking.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Helper: true iff the currently authenticated user is an admin or editor.
create or replace function public.is_editor_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'editor')
  );
$$;

-- -----------------------------------------------------------------------------
-- 4. Site Content (singleton row id = 1)
-- -----------------------------------------------------------------------------
create table if not exists public.site_content (
  id integer primary key check (id = 1),
  organization_name text not null,
  tagline text not null default '',
  central_message text not null default '',
  hero_headline text not null default '',
  hero_body text not null default '',
  reality_headline text not null default '',
  reality_intro text not null default '',
  about_headline text not null default '',
  about_intro text not null default '',
  vision_statement text not null default '',
  empowerment_headline text not null default '',
  empowerment_intro text not null default '',
  global_headline text not null default '',
  global_intro text not null default '',
  gallery_headline text not null default '',
  gallery_intro text not null default '',
  get_involved_headline text not null default '',
  get_involved_intro text not null default '',
  final_headline text not null default '',
  final_body text not null default '',
  final_closing text not null default '',
  footer_description text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  contact_address text not null default '',
  registration_details text not null default '',
  copyright_text text not null default '',
  social_instagram text not null default '',
  social_facebook text not null default '',
  social_royalty_facebook text not null default '',
  social_youtube text not null default '',
  social_x text not null default '',
  updated_at timestamptz not null default timezone('utc', now()),
  updated_by uuid references public.profiles(id) on delete set null
);

drop trigger if exists trg_site_content_updated_at on public.site_content;
create trigger trg_site_content_updated_at
  before update on public.site_content
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Media Slots (fixed slot IDs mirroring `MediaSlotId` in `src/types.ts`)
-- -----------------------------------------------------------------------------
create table if not exists public.media_slots (
  id text primary key check (
    id in (
      'logo_primary',
      'logo_monochrome',
      'hero_bg',
      'reality_main',
      'about_feature',
      'empowerment_bg',
      'global_bg',
      'campaign_art',
      'final_bg'
    )
  ),
  label text not null,
  section text not null,
  storage_path text,
  url text not null,
  default_url text not null,
  title text not null default '',
  caption text not null default '',
  alt text not null default '',
  focal_x numeric(5,2) not null default 50 check (focal_x between 0 and 100),
  focal_y numeric(5,2) not null default 50 check (focal_y between 0 and 100),
  zoom numeric(5,2) not null default 100 check (zoom between 100 and 160),
  recommended_aspect text not null default '',
  is_uploaded boolean not null default false,
  updated_at timestamptz not null default timezone('utc', now()),
  updated_by uuid references public.profiles(id) on delete set null
);

drop trigger if exists trg_media_slots_updated_at on public.media_slots;
create trigger trg_media_slots_updated_at
  before update on public.media_slots
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 6. Gallery Items
-- -----------------------------------------------------------------------------
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  storage_path text,
  url text not null,
  title text not null default '',
  caption text not null default '',
  alt text not null default '',
  focal_x numeric(5,2) not null default 50 check (focal_x between 0 and 100),
  focal_y numeric(5,2) not null default 50 check (focal_y between 0 and 100),
  zoom numeric(5,2) not null default 100 check (zoom between 100 and 160),
  sort_order integer not null default 0,
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  created_by uuid references public.profiles(id) on delete set null
);

create index if not exists idx_gallery_items_sort_order
  on public.gallery_items (sort_order asc, created_at asc);

drop trigger if exists trg_gallery_items_updated_at on public.gallery_items;
create trigger trg_gallery_items_updated_at
  before update on public.gallery_items
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 7. Campaign Song (singleton row id = 1)
-- -----------------------------------------------------------------------------
create table if not exists public.campaign_song (
  id integer primary key check (id = 1),
  title text not null default '',
  artist text not null default '',
  subtitle text not null default '',
  tagline text not null default '',
  audio_storage_path text,
  audio_url text not null default '',
  audio_file_name text not null default '',
  lyrics text not null default '',
  updated_at timestamptz not null default timezone('utc', now()),
  updated_by uuid references public.profiles(id) on delete set null
);

drop trigger if exists trg_campaign_song_updated_at on public.campaign_song;
create trigger trg_campaign_song_updated_at
  before update on public.campaign_song
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 8. Enquiries (public write-only submission; admin-only read/update/delete)
-- -----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  email text not null check (char_length(trim(email)) between 5 and 254),
  country text not null default '' check (char_length(country) <= 100),
  organisation text not null default '' check (char_length(organisation) <= 160),
  interest text not null default 'General Enquiry' check (char_length(interest) <= 120),
  message text not null check (char_length(trim(message)) between 10 and 4000),
  consent boolean not null check (consent = true),
  status text not null default 'new' check (status in ('new', 'reviewed', 'responded', 'archived')),
  notes text not null default '' check (char_length(notes) <= 2000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_enquiries_created_at
  on public.enquiries (created_at desc);

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 9. Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_content enable row level security;
alter table public.media_slots enable row level security;
alter table public.gallery_items enable row level security;
alter table public.campaign_song enable row level security;
alter table public.enquiries enable row level security;

-- profiles: users can read their own profile; only admins can manage profiles/roles.
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_admin_only"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- site_content: public read; editor/admin write.
create policy "site_content_public_read"
  on public.site_content for select
  to anon, authenticated
  using (true);

create policy "site_content_admin_insert"
  on public.site_content for insert
  to authenticated
  with check (public.is_editor_or_admin());

create policy "site_content_admin_update"
  on public.site_content for update
  to authenticated
  using (public.is_editor_or_admin())
  with check (public.is_editor_or_admin());

-- media_slots: public read; editor/admin write.
create policy "media_slots_public_read"
  on public.media_slots for select
  to anon, authenticated
  using (true);

create policy "media_slots_admin_write"
  on public.media_slots for all
  to authenticated
  using (public.is_editor_or_admin())
  with check (public.is_editor_or_admin());

-- gallery_items: public read; editor/admin write.
create policy "gallery_items_public_read"
  on public.gallery_items for select
  to anon, authenticated
  using (true);

create policy "gallery_items_admin_write"
  on public.gallery_items for all
  to authenticated
  using (public.is_editor_or_admin())
  with check (public.is_editor_or_admin());

-- campaign_song: public read; editor/admin write.
create policy "campaign_song_public_read"
  on public.campaign_song for select
  to anon, authenticated
  using (true);

create policy "campaign_song_admin_insert"
  on public.campaign_song for insert
  to authenticated
  with check (public.is_editor_or_admin());

create policy "campaign_song_admin_update"
  on public.campaign_song for update
  to authenticated
  using (public.is_editor_or_admin())
  with check (public.is_editor_or_admin());

-- enquiries:
--   - Public (`anon` and `authenticated`) may submit new enquiries ONLY with
--     default status = 'new', empty notes, and consent = true.
--   - Recommend fronting anonymous submissions with a rate-limited Supabase
--     Edge Function (Turnstile/hCaptcha + outbound webhook) in production.
--   - Only admins may view, update, or delete enquiries.
create policy "enquiries_public_insert"
  on public.enquiries for insert
  to anon, authenticated
  with check (
    status = 'new'
    and notes = ''
    and consent = true
  );

create policy "enquiries_admin_select"
  on public.enquiries for select
  to authenticated
  using (public.is_admin());

create policy "enquiries_admin_update"
  on public.enquiries for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "enquiries_admin_delete"
  on public.enquiries for delete
  to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 10. Proposed Supabase Storage Buckets & Policies (review before running)
-- -----------------------------------------------------------------------------
-- Create buckets in Supabase Dashboard -> Storage (or uncomment below):
--
-- insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- values
--   ('plights-media', 'plights-media', true, 12582912, array['image/jpeg','image/png','image/webp','image/avif']),
--   ('plights-audio', 'plights-audio', true, 26214400, array['audio/mpeg','audio/mp4','audio/wav','audio/ogg','audio/webm'])
-- on conflict (id) do nothing;
--
-- Storage RLS policies (on `storage.objects`):
--
-- create policy "public_read_plights_media"
--   on storage.objects for select
--   to anon, authenticated
--   using (bucket_id in ('plights-media', 'plights-audio'));
--
-- create policy "admin_insert_plights_media"
--   on storage.objects for insert
--   to authenticated
--   with check (bucket_id in ('plights-media', 'plights-audio') and public.is_editor_or_admin());
--
-- create policy "admin_update_plights_media"
--   on storage.objects for update
--   to authenticated
--   using (bucket_id in ('plights-media', 'plights-audio') and public.is_editor_or_admin())
--   with check (bucket_id in ('plights-media', 'plights-audio') and public.is_editor_or_admin());
--
-- create policy "admin_delete_plights_media"
--   on storage.objects for delete
--   to authenticated
--   using (bucket_id in ('plights-media', 'plights-audio') and public.is_editor_or_admin());
