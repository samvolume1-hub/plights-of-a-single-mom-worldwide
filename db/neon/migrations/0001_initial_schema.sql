-- Plights of a Single Mom Worldwide
-- Neon PostgreSQL initial schema
-- Validated and applied only to the isolated Neon child branch; never apply to primary without explicit approval.
-- Keep all database credentials server-side; the browser talks to Express only.

BEGIN;

CREATE TABLE IF NOT EXISTS app_schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The current website's first-run setup accepts a password, not an email.
-- Keep email optional so the existing administrator setup UX does not change.
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT,
  display_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS admin_users_email_lower_uq
  ON admin_users (lower(email)) WHERE email IS NOT NULL;

-- Store the existing scrypt password hash, never a plaintext password.
-- The singleton row preserves the current single-administrator setup flow.
CREATE TABLE IF NOT EXISTS admin_credentials (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  admin_user_id TEXT NOT NULL UNIQUE REFERENCES admin_users(id) ON DELETE CASCADE,
  password_hash TEXT NOT NULL,
  password_changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Persist session IDs so login survives a Render restart and logout/password
-- changes can revoke sessions across processes. The bearer token itself is
-- never stored here; Express stores its signed jti and expiry.
CREATE TABLE IF NOT EXISTS admin_sessions (
  session_id UUID PRIMARY KEY,
  admin_user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  CHECK (expires_at > created_at)
);
CREATE INDEX IF NOT EXISTS admin_sessions_active_idx
  ON admin_sessions (admin_user_id, expires_at DESC)
  WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS site_content (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  organization_name TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  central_message TEXT NOT NULL DEFAULT '',
  hero_headline TEXT NOT NULL DEFAULT '',
  hero_body TEXT NOT NULL DEFAULT '',
  reality_headline TEXT NOT NULL DEFAULT '',
  reality_intro TEXT NOT NULL DEFAULT '',
  about_headline TEXT NOT NULL DEFAULT '',
  about_intro TEXT NOT NULL DEFAULT '',
  vision_statement TEXT NOT NULL DEFAULT '',
  empowerment_headline TEXT NOT NULL DEFAULT '',
  empowerment_intro TEXT NOT NULL DEFAULT '',
  global_headline TEXT NOT NULL DEFAULT '',
  global_intro TEXT NOT NULL DEFAULT '',
  gallery_headline TEXT NOT NULL DEFAULT '',
  gallery_intro TEXT NOT NULL DEFAULT '',
  get_involved_headline TEXT NOT NULL DEFAULT '',
  get_involved_intro TEXT NOT NULL DEFAULT '',
  final_headline TEXT NOT NULL DEFAULT '',
  final_body TEXT NOT NULL DEFAULT '',
  final_closing TEXT NOT NULL DEFAULT '',
  footer_description TEXT NOT NULL DEFAULT '',
  contact_email TEXT NOT NULL DEFAULT '',
  contact_phone TEXT NOT NULL DEFAULT '',
  contact_address TEXT NOT NULL DEFAULT '',
  registration_details TEXT NOT NULL DEFAULT '',
  copyright_text TEXT NOT NULL DEFAULT '',
  social_instagram TEXT NOT NULL DEFAULT '',
  social_facebook TEXT NOT NULL DEFAULT '',
  social_royalty_facebook TEXT NOT NULL DEFAULT '',
  social_youtube TEXT NOT NULL DEFAULT '',
  social_x TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  bucket_name TEXT NOT NULL,
  object_key TEXT NOT NULL,
  media_kind TEXT NOT NULL CHECK (media_kind IN ('image', 'audio')),
  mime_type TEXT NOT NULL,
  original_file_name TEXT NOT NULL DEFAULT '',
  byte_size BIGINT NOT NULL CHECK (byte_size > 0),
  checksum_sha256 TEXT,
  uploaded_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (bucket_name, object_key)
);
CREATE INDEX IF NOT EXISTS media_assets_created_at_idx
  ON media_assets (created_at DESC);

CREATE TABLE IF NOT EXISTS media_slots (
  id TEXT PRIMARY KEY CHECK (
    id IN (
      'logo_primary', 'logo_monochrome', 'hero_bg', 'reality_main',
      'about_feature', 'empowerment_bg', 'global_bg', 'campaign_art', 'final_bg'
    )
  ),
  label TEXT NOT NULL,
  section TEXT NOT NULL,
  url TEXT NOT NULL,
  default_url TEXT NOT NULL,
  storage_key TEXT,
  asset_id TEXT REFERENCES media_assets(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  alt TEXT NOT NULL DEFAULT '',
  focal_x NUMERIC(5,2) NOT NULL DEFAULT 50 CHECK (focal_x BETWEEN 0 AND 100),
  focal_y NUMERIC(5,2) NOT NULL DEFAULT 50 CHECK (focal_y BETWEEN 0 AND 100),
  zoom NUMERIC(5,2) NOT NULL DEFAULT 100 CHECK (zoom BETWEEN 100 AND 160),
  recommended_aspect TEXT NOT NULL DEFAULT '',
  is_uploaded BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  storage_key TEXT,
  asset_id TEXT REFERENCES media_assets(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  alt TEXT NOT NULL DEFAULT '',
  focal_x NUMERIC(5,2) NOT NULL DEFAULT 50 CHECK (focal_x BETWEEN 0 AND 100),
  focal_y NUMERIC(5,2) NOT NULL DEFAULT 50 CHECK (focal_y BETWEEN 0 AND 100),
  zoom NUMERIC(5,2) NOT NULL DEFAULT 100 CHECK (zoom BETWEEN 100 AND 160),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS gallery_items_sort_idx
  ON gallery_items (sort_order ASC, created_at ASC);

CREATE TABLE IF NOT EXISTS campaign_song (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  title TEXT NOT NULL DEFAULT '',
  artist TEXT NOT NULL DEFAULT '',
  subtitle TEXT NOT NULL DEFAULT '',
  tagline TEXT NOT NULL DEFAULT '',
  audio_url TEXT NOT NULL DEFAULT '',
  audio_file_name TEXT NOT NULL DEFAULT '',
  audio_storage_key TEXT,
  audio_asset_id TEXT REFERENCES media_assets(id) ON DELETE SET NULL,
  lyrics TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (char_length(trim(email)) BETWEEN 5 AND 254),
  country TEXT NOT NULL CHECK (char_length(trim(country)) BETWEEN 2 AND 100),
  organisation TEXT NOT NULL DEFAULT '' CHECK (char_length(organisation) <= 160),
  interest TEXT NOT NULL CHECK (char_length(interest) BETWEEN 1 AND 120),
  message TEXT NOT NULL CHECK (char_length(trim(message)) BETWEEN 10 AND 4000),
  consent BOOLEAN NOT NULL CHECK (consent = true),
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'reviewed', 'responded', 'archived')),
  notes TEXT NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS enquiries_created_at_idx
  ON enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS enquiries_status_created_at_idx
  ON enquiries (status, created_at DESC);

INSERT INTO app_schema_migrations (version)
VALUES ('0001_initial_neon_schema')
ON CONFLICT (version) DO NOTHING;

COMMIT;
