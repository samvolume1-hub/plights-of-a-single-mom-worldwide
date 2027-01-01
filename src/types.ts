export type MediaSlotId =
  | 'logo_primary'
  | 'logo_monochrome'
  | 'hero_bg'
  | 'reality_main'
  | 'about_feature'
  | 'empowerment_bg'
  | 'global_bg'
  | 'campaign_art'
  | 'final_bg';

export interface MediaSlot {
  id: MediaSlotId;
  label: string;
  section: string;
  url: string;
  defaultUrl: string;
  title: string;
  caption: string;
  alt: string;
  focalX: number; // 0..100
  focalY: number; // 0..100
  zoom: number;   // 100..160
  recommendedAspect: string;
  isUploaded: boolean;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  url: string;
  title: string;
  caption: string;
  alt: string;
  focalX: number;
  focalY: number;
  zoom?: number;
  order: number;
  isDefault?: boolean;
  createdAt: string;
}

export interface CampaignSong {
  title: string;
  artist: string;
  subtitle: string;
  tagline: string;
  audioUrl: string;
  audioFileName: string;
  lyrics: string;
  updatedAt: string;
}

export interface SiteContent {
  organizationName: string;
  tagline: string;
  centralMessage: string;
  heroHeadline: string;
  heroBody: string;
  realityHeadline: string;
  realityIntro: string;
  aboutHeadline: string;
  aboutIntro: string;
  visionStatement: string;
  empowermentHeadline: string;
  empowermentIntro: string;
  globalHeadline: string;
  globalIntro: string;
  galleryHeadline: string;
  galleryIntro: string;
  getInvolvedHeadline: string;
  getInvolvedIntro: string;
  finalHeadline: string;
  finalBody: string;
  finalClosing: string;
  footerDescription: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  registrationDetails: string;
  copyrightText: string;
  socialInstagram: string;
  socialFacebook: string;
  socialRoyaltyFacebook: string;
  socialYoutube: string;
  socialX: string;
  updatedAt: string;
}

export type EnquiryStatus = 'new' | 'reviewed' | 'responded' | 'archived';

export interface EnquirySubmission {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  country: string;
  organisation: string;
  interest: string;
  message: string;
  consent: boolean;
  status: EnquiryStatus;
  notes: string;
  createdAt: string;
}

export interface PublicSitePayload {
  mediaSlots: Record<MediaSlotId, MediaSlot>;
  gallery: GalleryItem[];
  song: CampaignSong;
  content: SiteContent;
  emailNotificationsConfigured: boolean;
}

export interface AuthStatusPayload {
  authenticated: boolean;
  needsSetup: boolean;
  envPasscodeActive: boolean;
}
