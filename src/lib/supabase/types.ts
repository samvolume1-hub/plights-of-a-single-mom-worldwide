/**
 * PROPOSED Supabase PostgreSQL database schema types.
 *
 * IMPORTANT:
 * These interfaces are DOCUMENTED PLACEHOLDERS mirroring the current application's
 * data structures (`src/types.ts`). They are NOT connected to a live database yet,
 * and the final table names, columns, indexes, and Row Level Security policies
 * must be reviewed and approved before running migrations.
 */

import type { EnquiryStatus, MediaSlotId } from '../../types';

export type ProposedUserRole = 'admin' | 'editor' | 'viewer';

export interface ProposedProfileRow {
  id: string; // References auth.users.id (UUID)
  email: string;
  display_name: string | null;
  role: ProposedUserRole;
  created_at: string;
  updated_at: string;
}

export interface ProposedSiteContentRow {
  id: number; // Singleton row (e.g., id = 1)
  organization_name: string;
  tagline: string;
  central_message: string;
  hero_headline: string;
  hero_body: string;
  reality_headline: string;
  reality_intro: string;
  about_headline: string;
  about_intro: string;
  vision_statement: string;
  empowerment_headline: string;
  empowerment_intro: string;
  global_headline: string;
  global_intro: string;
  gallery_headline: string;
  gallery_intro: string;
  get_involved_headline: string;
  get_involved_intro: string;
  final_headline: string;
  final_body: string;
  final_closing: string;
  footer_description: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  registration_details: string;
  copyright_text: string;
  social_instagram: string;
  social_facebook: string;
  social_royalty_facebook: string;
  social_youtube: string;
  social_x: string;
  updated_at: string;
  updated_by: string | null; // References profiles.id
}

export interface ProposedMediaSlotRow {
  id: MediaSlotId;
  label: string;
  section: string;
  storage_path: string | null; // Path inside Supabase Storage bucket, null when using bundled default
  url: string;
  default_url: string;
  title: string;
  caption: string;
  alt: string;
  focal_x: number; // 0..100
  focal_y: number; // 0..100
  zoom: number; // 100..160
  recommended_aspect: string;
  is_uploaded: boolean;
  updated_at: string;
  updated_by: string | null;
}

export interface ProposedGalleryItemRow {
  id: string; // UUID
  storage_path: string | null;
  url: string;
  title: string;
  caption: string;
  alt: string;
  focal_x: number;
  focal_y: number;
  zoom: number;
  sort_order: number;
  is_default: boolean;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface ProposedCampaignSongRow {
  id: number; // Singleton row (id = 1)
  title: string;
  artist: string;
  subtitle: string;
  tagline: string;
  audio_storage_path: string | null;
  audio_url: string;
  audio_file_name: string;
  lyrics: string;
  updated_at: string;
  updated_by: string | null;
}

export interface ProposedEnquiryRow {
  id: string; // UUID
  reference_id: string; // e.g., PL-XXXXXX
  full_name: string;
  email: string;
  country: string;
  organisation: string;
  interest: string;
  message: string;
  consent: boolean;
  status: EnquiryStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

/**
 * Proposed Supabase Storage bucket names (not yet provisioned).
 */
export const PROPOSED_STORAGE_BUCKETS = {
  media: 'plights-media', // Public-read for published images; admin-only write/delete
  audio: 'plights-audio', // Public-read for published campaign anthem audio; admin-only write/delete
} as const;
