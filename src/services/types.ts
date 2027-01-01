/**
 * Shared service-layer contracts decoupling UI components from the underlying
 * backend (current Express `/api/*` server vs. future Supabase client or Neon API).
 */

import type {
  AuthStatusPayload,
  CampaignSong,
  EnquiryStatus,
  EnquirySubmission,
  GalleryItem,
  MediaSlot,
  MediaSlotId,
  PublicSitePayload,
  SiteContent,
} from '../types';

export type ServiceErrorCode =
  | 'NOT_CONFIGURED'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export interface ServiceError {
  code: ServiceErrorCode;
  message: string;
  cause?: unknown;
}

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ServiceError };

export interface EnquiryInput {
  fullName: string;
  email: string;
  country: string;
  organisation: string;
  interest: string;
  message: string;
  consent: boolean;
}

export interface EnquiryReceipt {
  ok: boolean;
  referenceId: string;
  notificationSent: boolean;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: 'admin' | 'editor' | 'viewer';
}

/** Public read and enquiry submission operations. */
export interface PublicDataService {
  fetchSite(): Promise<PublicSitePayload>;
  submitEnquiry(payload: EnquiryInput): Promise<EnquiryReceipt>;
}

/** Authentication and session integration points. */
export interface AuthService {
  getStatus(): Promise<AuthStatusPayload>;
  setupInitialPassword(password: string): Promise<{ token: string; authenticated: boolean }>;
  signIn(password: string): Promise<{ token: string; authenticated: boolean }>;
  signOut(): Promise<void>;
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
  /** Optional profile lookup point for future Supabase Auth multi-user roles. */
  getCurrentProfile(): Promise<UserProfile | null>;
}

/** Media slot and gallery image storage integration points. */
export interface StorageService {
  uploadMediaSlot(slotId: MediaSlotId, file: File): Promise<{ slot: MediaSlot }>;
  updateMediaSlotMeta(
    slotId: MediaSlotId,
    payload: Partial<Pick<MediaSlot, 'title' | 'caption' | 'alt' | 'focalX' | 'focalY' | 'zoom'>>,
  ): Promise<{ slot: MediaSlot }>;
  resetMediaSlot(slotId: MediaSlotId): Promise<{ slot: MediaSlot }>;
  uploadGalleryImages(
    files: File[],
    meta?: { title?: string; caption?: string; alt?: string },
  ): Promise<{ added: GalleryItem[]; gallery: GalleryItem[] }>;
  replaceGalleryImage(
    id: string,
    file: File,
  ): Promise<{ item: GalleryItem; gallery: GalleryItem[] }>;
  updateGalleryMeta(
    id: string,
    payload: Partial<Pick<GalleryItem, 'title' | 'caption' | 'alt' | 'focalX' | 'focalY' | 'zoom'>>,
  ): Promise<{ item: GalleryItem; gallery: GalleryItem[] }>;
  reorderGallery(orderedIds: string[]): Promise<{ gallery: GalleryItem[] }>;
  deleteGalleryImage(id: string): Promise<{ gallery: GalleryItem[] }>;
  uploadSongAudio(file: File): Promise<{ song: CampaignSong }>;
  deleteSongAudio(): Promise<{ song: CampaignSong }>;
}

/** Structured database content, song, and enquiry management integration points. */
export interface DatabaseService {
  updateCampaignSong(
    payload: Partial<Pick<CampaignSong, 'title' | 'artist' | 'subtitle' | 'tagline' | 'lyrics'>>,
  ): Promise<{ song: CampaignSong }>;
  updateSiteContent(payload: Partial<SiteContent>): Promise<{ content: SiteContent }>;
  listEnquiries(): Promise<{ enquiries: EnquirySubmission[] }>;
  updateEnquiry(
    id: string,
    payload: { status?: EnquiryStatus; notes?: string },
  ): Promise<{ enquiry: EnquirySubmission }>;
  deleteEnquiry(id: string): Promise<void>;
}

export interface SiteServiceBundle {
  readonly providerName: 'api' | 'supabase';
  publicData: PublicDataService;
  auth: AuthService;
  storage: StorageService;
  database: DatabaseService;
}
