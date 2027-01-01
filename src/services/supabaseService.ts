/**
 * Prepared Supabase service adapter (NOT YET CONNECTED).
 *
 * Every method honestly throws `SupabaseNotConfiguredError` until the next
 * developer installs `@supabase/supabase-js`, creates the approved Supabase
 * schema & RLS policies (`supabase/migrations/`), and implements each call.
 *
 * No mock data, fake accounts, or simulated writes exist here.
 */

import { SupabaseNotConfiguredError } from '../lib/supabase/client';
import type { SiteServiceBundle } from './types';

function notConfigured(operation: string): never {
  throw new SupabaseNotConfiguredError(operation);
}

export const supabaseSiteServices: SiteServiceBundle = {
  providerName: 'supabase',
  publicData: {
    fetchSite: async () => notConfigured('publicData.fetchSite'),
    submitEnquiry: async () => notConfigured('publicData.submitEnquiry'),
  },
  auth: {
    getStatus: async () => notConfigured('auth.getStatus'),
    setupInitialPassword: async () => notConfigured('auth.setupInitialPassword'),
    signIn: async () => notConfigured('auth.signIn'),
    signOut: async () => notConfigured('auth.signOut'),
    changePassword: async () => notConfigured('auth.changePassword'),
    getCurrentProfile: async () => notConfigured('auth.getCurrentProfile'),
  },
  storage: {
    uploadMediaSlot: async () => notConfigured('storage.uploadMediaSlot'),
    updateMediaSlotMeta: async () => notConfigured('storage.updateMediaSlotMeta'),
    resetMediaSlot: async () => notConfigured('storage.resetMediaSlot'),
    uploadGalleryImages: async () => notConfigured('storage.uploadGalleryImages'),
    replaceGalleryImage: async () => notConfigured('storage.replaceGalleryImage'),
    updateGalleryMeta: async () => notConfigured('storage.updateGalleryMeta'),
    reorderGallery: async () => notConfigured('storage.reorderGallery'),
    deleteGalleryImage: async () => notConfigured('storage.deleteGalleryImage'),
    uploadSongAudio: async () => notConfigured('storage.uploadSongAudio'),
    deleteSongAudio: async () => notConfigured('storage.deleteSongAudio'),
  },
  database: {
    updateCampaignSong: async () => notConfigured('database.updateCampaignSong'),
    updateSiteContent: async () => notConfigured('database.updateSiteContent'),
    listEnquiries: async () => notConfigured('database.listEnquiries'),
    updateEnquiry: async () => notConfigured('database.updateEnquiry'),
    deleteEnquiry: async () => notConfigured('database.deleteEnquiry'),
  },
};
