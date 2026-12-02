/**
 * LPU Campus Connect - Zero-Install Optional Supabase REST Client
 * Reads VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY when configured.
 * Gracefully falls back to null / offline demo mode without requiring @supabase/supabase-js.
 */

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export interface SupabaseResponse<T> {
  data: T | null;
  error: string | null;
  isDemoFallback: boolean;
}

function readEnv(key: string): string {
  try {
    const meta = import.meta as unknown as { env?: Record<string, string | undefined> };
    return meta?.env?.[key]?.trim() || "";
  } catch {
    return "";
  }
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = readEnv("VITE_SUPABASE_URL").replace(/\/+$/, "");
  const anonKey = readEnv("VITE_SUPABASE_ANON_KEY");
  if (!url || !anonKey || url.includes("your-project-id")) {
    return null;
  }
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

function buildHeaders(anonKey: string, extra?: Record<string, string>): Record<string, string> {
  return {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    "Content-Type": "application/json",
    ...extra
  };
}

export async function supabaseSelect<T>(
  table: string,
  query = "select=*"
): Promise<SupabaseResponse<T[]>> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { data: null, error: null, isDemoFallback: true };
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/${table}?${query}`, {
      method: "GET",
      headers: buildHeaders(cfg.anonKey)
    });
    if (!res.ok) {
      return { data: null, error: `HTTP ${res.status}`, isDemoFallback: true };
    }
    const data = (await res.json()) as T[];
    return { data, error: null, isDemoFallback: false };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Network error",
      isDemoFallback: true
    };
  }
}

export async function supabaseInsert<T>(
  table: string,
  payload: Record<string, unknown>
): Promise<SupabaseResponse<T>> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { data: null, error: null, isDemoFallback: true };
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/${table}`, {
      method: "POST",
      headers: buildHeaders(cfg.anonKey, { Prefer: "return=representation" }),
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      return { data: null, error: `HTTP ${res.status}`, isDemoFallback: true };
    }
    const rows = (await res.json()) as T[];
    return { data: rows[0] ?? null, error: null, isDemoFallback: false };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Network error",
      isDemoFallback: true
    };
  }
}

export async function supabaseUpdate<T>(
  table: string,
  filterQuery: string,
  payload: Record<string, unknown>
): Promise<SupabaseResponse<T>> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { data: null, error: null, isDemoFallback: true };
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/${table}?${filterQuery}`, {
      method: "PATCH",
      headers: buildHeaders(cfg.anonKey, { Prefer: "return=representation" }),
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      return { data: null, error: `HTTP ${res.status}`, isDemoFallback: true };
    }
    const rows = (await res.json()) as T[];
    return { data: rows[0] ?? null, error: null, isDemoFallback: false };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Network error",
      isDemoFallback: true
    };
  }
}

export const supabaseClient = {
  isConfigured: isSupabaseConfigured,
  getConfig: getSupabaseConfig,
  select: supabaseSelect,
  insert: supabaseInsert,
  update: supabaseUpdate
};

export default supabaseClient;
