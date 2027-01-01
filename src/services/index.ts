/**
 * Centralised service registry.
 * Select active backend via `VITE_DATA_PROVIDER` ("api" by default, or "supabase" once configured).
 */

import { clientEnv } from '../config/env';
import { apiSiteServices } from './apiService';
import { supabaseSiteServices } from './supabaseService';
import type { SiteServiceBundle } from './types';

export const siteServices: SiteServiceBundle =
  clientEnv.dataProvider === 'supabase' ? supabaseSiteServices : apiSiteServices;

export type {
  AuthService,
  DatabaseService,
  EnquiryInput,
  EnquiryReceipt,
  PublicDataService,
  ServiceError,
  ServiceErrorCode,
  ServiceResult,
  SiteServiceBundle,
  StorageService,
  UserProfile,
} from './types';
