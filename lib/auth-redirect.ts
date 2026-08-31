import type { SupabaseClient } from "@supabase/supabase-js";

/** Reject open redirects — only same-origin relative paths. */
export function safeNext(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

/** Default landing page after a successful sign-in. */
export async function resolvePostLoginPath(
  supabase: SupabaseClient,
  userId: string,
  next: string | null,
): Promise<string> {
  if (next) return next;

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin, onboarding_complete")
    .eq("id", userId)
    .single<{ is_admin: boolean; onboarding_complete: boolean }>();

  if (profile?.is_admin) return "/admin";
  if (!profile?.onboarding_complete) return "/onboarding";
  return "/dashboard";
}
