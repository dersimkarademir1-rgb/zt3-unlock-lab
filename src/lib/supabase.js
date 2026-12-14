import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export async function callLicenseApi(action, payload = {}) {
  if (!supabase) {
    throw new Error("License services are not configured. Set the Supabase public URL and anon key.");
  }

  const { data, error } = await supabase.functions.invoke("license-api", {
    body: { action, ...payload },
  });

  if (error) {
    let detail = error.message || "License service request failed.";
    try {
      const body = await error.context?.json();
      detail = body?.error || detail;
    } catch {
      // Keep the Supabase client error when the response is not JSON.
    }
    throw new Error(detail);
  }
  if (!data || data.error) throw new Error(data?.error || "License service returned no response.");
  return data;
}
