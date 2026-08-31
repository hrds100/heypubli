import type { SocialProviderKey } from "@/lib/social-login";

export const SOCIAL_LOGIN_COPY = {
  divider: "ou continue com email",
  loading: "Redirecionando…",
  buttons: {
    google: "Entrar com Google",
    facebook: "Entrar com Facebook",
    linkedin: "Entrar com LinkedIn",
    microsoft: "Entrar com Microsoft",
  } satisfies Record<SocialProviderKey, string>,
} as const;
