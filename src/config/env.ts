/**
 * Centralised, strictly typed client-side environment configuration.
 *
 * SECURITY:
 * Only variables prefixed with `VITE_` are exposed to the browser bundle by Vite.
 * Never add service-role keys, database connection strings, passcodes, or private
 * API keys to this file or any `VITE_` variable.
 */

export type DataProviderMode = 'api' | 'supabase';

export interface ClientEnvConfig {
  /** Active data provider adapter: 'api' (current Express backend) or 'supabase' (future target). */
  dataProvider: DataProviderMode;
  /** Optional canonical public application URL for share links and metadata. */
  appUrl: string;
  /** Prepared Supabase project URL (browser-safe only when RLS is enabled). */
  supabaseUrl: string;
  /** Prepared Supabase publishable/anon key (browser-safe only when RLS is enabled). */
  supabasePublishableKey: string;
  /** True only when both Supabase URL and publishable key are validly formatted. */
  isSupabaseConfigured: boolean;
}

function readEnv(key: string): string {
  const value = import.meta.env[key];
  return typeof value === 'string' ? value.trim() : '';
}

function isValidHttpUrl(raw: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const rawProvider = readEnv('VITE_DATA_PROVIDER').toLowerCase();
const dataProvider: DataProviderMode = rawProvider === 'supabase' ? 'supabase' : 'api';

const supabaseUrl = readEnv('VITE_SUPABASE_URL');
const supabasePublishableKey = readEnv('VITE_SUPABASE_PUBLISHABLE_KEY');

export const clientEnv: ClientEnvConfig = {
  dataProvider,
  appUrl: readEnv('VITE_APP_URL'),
  supabaseUrl,
  supabasePublishableKey,
  isSupabaseConfigured: isValidHttpUrl(supabaseUrl) && supabasePublishableKey.length > 0,
};
