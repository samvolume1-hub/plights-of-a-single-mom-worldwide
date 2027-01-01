-- Plights of a Single Mom Worldwide
-- Neon PostgreSQL migration draft 0001
-- Review-only: additive schema; no existing data is altered or deleted.
-- Runtime seeding must copy the current createDefaultDatabase() values only
-- when singleton rows are absent. Do not overwrite existing content on startup.

CREATE TABLE IF NOT EXISTS site_content (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  organization_name text NOT NULL DEFAULT '',
  tagline text NOT NULL DEFAULT '',
  central_message text NOT NULL DEFAULT '',
  hero_headline text NOT NULL DEFAULT '',
  hero_body text NOT NULL DEFAULT '',
  reality_headline text NOT NULL DEFAULT '',
  reality_intro text NOT NULL DEFAULT '',
  about_headline text NOT NULL DEFAULT '',
  about_intro text NOT NULL DEFAULT '',
  vision_statement text NOT NULL DEFAULT '',
  empowerment_headline text NOT NULL DEFAULT '',
  empowerment_intro text NOT NULL DEFAULT '',
  global_headline text NOT NULL DEFAULT '',
  global_intro text NOT NULL DEFAULT '',
  gallery_headline text NOT NULL DEFAULT '',
  gallery_intro text NOT NULL DEFAULT '',
  get_involved_headline text NOT NULL DEFAULT '',
  get_involved_intro text NOT NULL DEFAULT '',
  final_headline text NOT NULL DEFAULT '',
  final_body text NOT NULL DEFAULT '',
  final_closing text NOT NULL DEFAULT '',
  footer_description text NOT NULL DEFAULT '',
  contact_email text NOT NULL DEFAULT '',
  contact_phone text NOT NULL DEFAULT '',
  contact_address text NOT NULL DEFAULT '',
  registration_details text NOT NULL DEFAULT '',
  copyright_text text NOT NULL DEFAULT '',
  social_instagram text NOT NULL DEFAULT '',
  social_facebook text NOT NULL DEFAULT '',
  social_royalty_facebook text NOT NULL DEFAULT '',
  social_youtube text NOT NULL DEFAULT '',
  social_x text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media_slots (
  id text PRIMARY KEY CHECK (id IN (
    'logo_primary', 'logo_monochrome', 'hero_bg', 'reality_main',
    'about_feature', 'empowerment_bg', 'global_bg', 'campaign_art', 'final_bg'
  )),
  label text NOT NULL,
  section text NOT NULL,
  storage_key text,
  url text NOT NULL,
  default_url text NOT NULL,
  title text NOT NULL DEFAULT '',
  caption text NOT NULL DEFAULT '',
  alt text NOT NULL DEFAULT '',
  focal_x numeric(5,2) NOT NULL DEFAULT 50 CHECK (focal_x BETWEEN 0 AND 100),
  focal_y numeric(5,2) NOT NULL DEFAULT 50 CHECK (focal_y BETWEEN 0 AND 100),
  zoom numeric(5,2) NOT NULL DEFAULT 100 CHECK (zoom BETWEEN 100 AND 160),
  recommended_aspect text NOT NULL DEFAULT '',
  is_uploaded boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id uuid PRIMARY KEY,
  storage_key text,
  url text NOT NULL,
  title text NOT NULL DEFAULT '',
  caption text NOT NULL DEFAULT '',
  alt text NOT NULL DEFAULT '',
  focal_x numeric(5,2) NOT NULL DEFAULT 50 CHECK (focal_x BETWEEN 0 AND 100),
  focal_y numeric(5,2) NOT NULL DEFAULT 50 CHECK (focal_y BETWEEN 0 AND 100),
  zoom numeric(5,2) NOT NULL DEFAULT 100 CHECK (zoom BETWEEN 100 AND 160),
  sort_order integer NOT NULL DEFAULT 0,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS gallery_items_sort_order_idx
  ON gallery_items (sort_order, created_at);

CREATE TABLE IF NOT EXISTS campaign_song (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  title text NOT NULL DEFAULT '',
  artist text NOT NULL DEFAULT '',
  subtitle text NOT NULL DEFAULT '',
  tagline text NOT NULL DEFAULT '',
  audio_storage_key text,
  audio_url text NOT NULL DEFAULT '',
  audio_file_name text NOT NULL DEFAULT '',
  lyrics text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS enquiries (
  id uuid PRIMARY KEY,
  reference_id varchar(9) NOT NULL UNIQUE,
  full_name varchar(120) NOT NULL,
  email varchar(160) NOT NULL,
  country varchar(100) NOT NULL,
  organisation varchar(140) NOT NULL DEFAULT '',
  interest varchar(60) NOT NULL DEFAULT 'General Enquiry',
  message varchar(2500) NOT NULL,
  consent boolean NOT NULL CHECK (consent = true),
  status text NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'reviewed', 'responded', 'archived')),
  notes varchar(1000) NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS enquiries_created_at_idx
  ON enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS enquiries_status_created_at_idx
  ON enquiries (status, created_at DESC);

-- Retains the current single-admin password setup/login/change-password flow.
-- Existing scrypt salt/hash values can be migrated without storing plaintext.
CREATE TABLE IF NOT EXISTS admin_credentials (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  password_salt text NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Stores revocation/expiry state for signed bearer sessions across restarts.
-- The signing secret remains a server-only environment secret, never in this DB.
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);

CREATE INDEX IF NOT EXISTS admin_sessions_expiry_idx
  ON admin_sessions (expires_at);

-- Persistent rate-limit windows replace the current process-local Map.
-- subject_hash must be a one-way hash of the client key, not a raw IP address.
CREATE TABLE IF NOT EXISTS rate_limit_windows (
  scope text NOT NULL,
  subject_hash text NOT NULL,
  window_started_at timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  PRIMARY KEY (scope, subject_hash, window_started_at)
);

CREATE INDEX IF NOT EXISTS rate_limit_windows_started_at_idx
  ON rate_limit_windows (window_started_at);

COMMENT ON TABLE site_content IS
  'Singleton editable website copy, contact details and social links.';
COMMENT ON TABLE media_slots IS
  'The nine named image slots, including default assets and crop metadata.';
COMMENT ON TABLE gallery_items IS
  'Ordered gallery images; storage_key points to object storage for uploaded files.';
COMMENT ON TABLE campaign_song IS
  'Singleton campaign anthem metadata, lyrics and audio object reference.';
COMMENT ON TABLE enquiries IS
  'Public contact/enquiry submissions and administrator workflow state.';
COMMENT ON TABLE admin_credentials IS
  'Legacy-compatible single administrator scrypt credential; never stores plaintext.';
COMMENT ON TABLE admin_sessions IS
  'Persistent session expiry and revocation records; signing secret remains server-side.';
COMMENT ON TABLE rate_limit_windows IS
  'Persistent API rate-limit counters keyed by hashed client identifier.';
