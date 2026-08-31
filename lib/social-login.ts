/*
  Social login (Google, Facebook, LinkedIn, Apple) via Supabase Auth.

  Each provider is gated by a NEXT_PUBLIC_LOGIN_* flag so buttons only appear
  after the provider is configured in Supabase and the respective developer
  console. OAuth secrets never touch the client — only Supabase holds them.
*/

export type SocialProvider = "google" | "facebook" | "linkedin_oidc" | "apple";

export type SocialProviderKey = "google" | "facebook" | "linkedin" | "apple";

/** Maps our env-flag keys to Supabase `signInWithOAuth` provider ids. */
export const SUPABASE_PROVIDER: Record<SocialProviderKey, SocialProvider> = {
  google: "google",
  facebook: "facebook",
  linkedin: "linkedin_oidc",
  apple: "apple",
};

const FLAG_BY_KEY: Record<SocialProviderKey, string> = {
  google: "NEXT_PUBLIC_LOGIN_GOOGLE",
  facebook: "NEXT_PUBLIC_LOGIN_FACEBOOK",
  linkedin: "NEXT_PUBLIC_LOGIN_LINKEDIN",
  apple: "NEXT_PUBLIC_LOGIN_APPLE",
};

/** True when a provider flag is explicitly set to "true". */
export function socialLoginEnabled(key: SocialProviderKey): boolean {
  return process.env[FLAG_BY_KEY[key]] === "true";
}

/** Any social provider turned on? Used to show/hide the whole block. */
export function anySocialLoginEnabled(): boolean {
  return (Object.keys(FLAG_BY_KEY) as SocialProviderKey[]).some(socialLoginEnabled);
}

/** Enabled providers in display order. */
export function enabledSocialProviders(): SocialProviderKey[] {
  const order: SocialProviderKey[] = ["google", "facebook", "linkedin", "apple"];
  return order.filter(socialLoginEnabled);
}

/**
 * Where Supabase sends the browser after OAuth completes.
 * Must be listed under Authentication → URL Configuration → Redirect URLs.
 */
export function oauthCallbackUrl(origin: string, next = "/dashboard"): string {
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  return `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;
}

/** PT-BR message for OAuth failures surfaced on /login?erro=… */
export function oauthErrorMessage(
  code: string | null,
  description: string | null,
): string {
  if (code === "access_denied") {
    return "Login cancelado. Tente novamente quando quiser.";
  }
  if (description?.trim()) {
    return description.trim();
  }
  return "Não foi possível entrar com esta conta. Tente outro método.";
}

/** PT-BR message when the client SDK rejects before redirecting. */
export function socialLoginClientError(raw: string): string {
  if (/network|fetch|failed to fetch/i.test(raw)) {
    return "Erro de conexão. Verifique sua internet e tente novamente.";
  }
  if (/provider is not enabled/i.test(raw)) {
    return "Este login social ainda não está configurado. Use email ou senha.";
  }
  return "Não foi possível iniciar o login social. Tente novamente.";
}
