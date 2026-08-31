"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  enabledSocialProviders,
  oauthCallbackUrl,
  oauthOptionsForProvider,
  socialLoginClientError,
  SUPABASE_PROVIDER,
  type SocialProviderKey,
} from "@/lib/social-login";
import { SOCIAL_LOGIN_COPY } from "./copy";
import { PROVIDER_STYLES } from "./ProviderIcons";

type Props = {
  /** Where to land after OAuth succeeds (must be a same-origin path). */
  next?: string;
};

export function SocialLoginButtons({ next = "/dashboard" }: Props) {
  const providers = useMemo(() => enabledSocialProviders(), []);
  const [busy, setBusy] = useState<SocialProviderKey | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (providers.length === 0) return null;

  async function handleSignIn(key: SocialProviderKey) {
    setError(null);
    setBusy(key);

    try {
      const supabase = createClient();
      const providerOptions = oauthOptionsForProvider(key);
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: SUPABASE_PROVIDER[key],
        options: {
          redirectTo: oauthCallbackUrl(window.location.origin, next),
          ...providerOptions,
        },
      });

      if (oauthError) {
        setError(socialLoginClientError(oauthError.message));
        setBusy(null);
      }
    } catch {
      setError(socialLoginClientError("Failed to fetch"));
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      {providers.map((key) => {
        const { className, Icon } = PROVIDER_STYLES[key];
        const label = SOCIAL_LOGIN_COPY.buttons[key];
        const isBusy = busy === key;

        return (
          <button
            key={key}
            type="button"
            disabled={busy !== null}
            aria-busy={isBusy}
            onClick={() => void handleSignIn(key)}
            className={`flex w-full items-center justify-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${className}`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span>{isBusy ? SOCIAL_LOGIN_COPY.loading : label}</span>
          </button>
        );
      })}

      {error && (
        <div className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{error}</div>
      )}
    </div>
  );
}
