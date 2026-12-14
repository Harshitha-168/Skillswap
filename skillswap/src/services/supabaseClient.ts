// Clean client boundary for future Supabase integration.
// Never place Supabase service_role secret keys in frontend code.

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  configured: boolean;
}

export function getSupabaseConfig(): SupabaseConfig {
  const url = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_URL ?? "";
  const anonKey = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_ANON_KEY ?? "";
  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey)
  };
}
