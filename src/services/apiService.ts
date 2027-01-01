/**
 * Active service adapter backed by the existing local Express server (`server.ts` `/api/*`).
 * Delegates directly to `src/utils/api.ts` so all currently approved features keep working
 * identically while conforming to the provider-agnostic service interfaces.
 */

import {
  changeAdminPassword,
  deleteEnquiry,
  deleteGalleryItem,
  deleteSongAudio,
  fetchAuthStatus,
  fetchEnquiries,
  fetchPublicSite,
  loginAdmin,
  logoutAdmin,
  reorderGalleryItems,
  replaceGalleryFile,
  resetMediaSlot,
  setupAdminPassword,
  submitEnquiry,
  updateCampaignSong,
  updateEnquiry,
  updateGalleryMeta,
  updateMediaSlotMeta,
  updateSiteContent,
  uploadGalleryFiles,
  uploadMediaSlotFile,
  uploadSongAudio,
} from '../utils/api';
import type { SiteServiceBundle } from './types';

export const apiSiteServices: SiteServiceBundle = {
  providerName: 'api',
  publicData: {
    fetchSite: fetchPublicSite,
    submitEnquiry,
  },
  auth: {
    getStatus: fetchAuthStatus,
    setupInitialPassword: setupAdminPassword,
    signIn: loginAdmin,
    signOut: logoutAdmin,
    changePassword: changeAdminPassword,
    // Current Express backend uses a single administrator passcode rather than multi-user profiles.
    getCurrentProfile: async () => null,
  },
  storage: {
    uploadMediaSlot: uploadMediaSlotFile,
    updateMediaSlotMeta,
    resetMediaSlot,
    uploadGalleryImages: uploadGalleryFiles,
    replaceGalleryImage: replaceGalleryFile,
    updateGalleryMeta,
    reorderGallery: reorderGalleryItems,
    deleteGalleryImage: deleteGalleryItem,
    uploadSongAudio,
    deleteSongAudio,
  },
  database: {
    updateCampaignSong,
    updateSiteContent,
    listEnquiries: fetchEnquiries,
    updateEnquiry,
    deleteEnquiry,
  },
};
