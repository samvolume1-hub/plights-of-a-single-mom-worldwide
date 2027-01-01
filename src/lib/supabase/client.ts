/**
 * Dedicated Supabase client integration boundary.
 *
 * CURRENT STATUS: PREPARED — NOT CONNECTED.
 * `@supabase/supabase-js` is intentionally NOT installed yet to avoid unused
 * dependencies before your Supabase project is provisioned.
 *
 * When handing over to connect Supabase:
 * 1. Run `npm install @supabase/supabase-js`
 * 2. Set `VITE_DATA_PROVIDER=supabase`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY`
 * 3. Instantiate `createClient(clientEnv.supabaseUrl, clientEnv.supabasePublishableKey)` here
 * 4. Implement the adapter methods in `src/services/supabaseService.ts`
 *
 * SECURITY:
 * Never pass a `service_role` key or direct database connection string into this module.
 * Privileged operations (e.g., outbound email webhooks, user role assignment, bulk exports)
 * belong in Supabase Edge Functions or a trusted server-side runtime.
 */

import { clientEnv } from '../../config/env';

export interface SupabaseConnectionConfig {
  url: string;
  publishableKey: string;
}

export function getSupabaseConfig(): SupabaseConnectionConfig | null {
  if (!clientEnv.isSupabaseConfigured) {
    return null;
  }
  return {
    url: clientEnv.supabaseUrl,
    publishableKey: clientEnv.supabasePublishableKey,
  };
}

export function isSupabaseReady(): boolean {
  return clientEnv.dataProvider === 'supabase' && clientEnv.isSupabaseConfigured;
}

export class SupabaseNotConfiguredError extends Error {
  readonly code = 'SUPABASE_NOT_CONFIGURED';

  constructor(operation = 'database operation') {
    super(
      `Supabase is not connected yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, install @supabase/supabase-js, and implement src/services/supabaseService.ts before running "${operation}".`,
    );
    this.name = 'SupabaseNotConfiguredError';
  }
}
