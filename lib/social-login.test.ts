import { describe, it, expect, beforeEach, afterAll } from "vitest";
import {
  anySocialLoginEnabled,
  enabledSocialProviders,
  oauthCallbackUrl,
  oauthErrorMessage,
  oauthOptionsForProvider,
  socialLoginClientError,
  socialLoginEnabled,
  SUPABASE_PROVIDER,
} from "./social-login";

const OLD_ENV = process.env;

beforeEach(() => {
  process.env = { ...OLD_ENV };
  delete process.env.NEXT_PUBLIC_LOGIN_GOOGLE;
  delete process.env.NEXT_PUBLIC_LOGIN_FACEBOOK;
  delete process.env.NEXT_PUBLIC_LOGIN_LINKEDIN;
  delete process.env.NEXT_PUBLIC_LOGIN_MICROSOFT;
});

afterAll(() => {
  process.env = OLD_ENV;
});

describe("socialLoginEnabled", () => {
  it("is false when the flag is missing or not 'true'", () => {
    expect(socialLoginEnabled("google")).toBe(false);
    process.env.NEXT_PUBLIC_LOGIN_GOOGLE = "false";
    expect(socialLoginEnabled("google")).toBe(false);
  });

  it("is true only when the flag is exactly 'true'", () => {
    process.env.NEXT_PUBLIC_LOGIN_GOOGLE = "true";
    expect(socialLoginEnabled("google")).toBe(true);
  });
});

describe("anySocialLoginEnabled", () => {
  it("is false when no provider is enabled", () => {
    expect(anySocialLoginEnabled()).toBe(false);
  });

  it("is true when at least one provider is enabled", () => {
    process.env.NEXT_PUBLIC_LOGIN_FACEBOOK = "true";
    expect(anySocialLoginEnabled()).toBe(true);
  });
});

describe("enabledSocialProviders", () => {
  it("returns providers in display order", () => {
    process.env.NEXT_PUBLIC_LOGIN_LINKEDIN = "true";
    process.env.NEXT_PUBLIC_LOGIN_GOOGLE = "true";
    expect(enabledSocialProviders()).toEqual(["google", "linkedin"]);
  });
});

describe("SUPABASE_PROVIDER", () => {
  it("maps linkedin to linkedin_oidc for Supabase Auth", () => {
    expect(SUPABASE_PROVIDER.linkedin).toBe("linkedin_oidc");
  });

  it("maps microsoft to azure for Supabase Auth", () => {
    expect(SUPABASE_PROVIDER.microsoft).toBe("azure");
  });
});

describe("oauthOptionsForProvider", () => {
  it("requests the email scope for Microsoft", () => {
    expect(oauthOptionsForProvider("microsoft")).toEqual({ scopes: "email" });
  });

  it("returns no extra options for other providers", () => {
    expect(oauthOptionsForProvider("google")).toEqual({});
  });
});

describe("oauthCallbackUrl", () => {
  it("builds a same-origin callback with a safe next path", () => {
    expect(oauthCallbackUrl("https://nextpubli.com", "/dashboard")).toBe(
      "https://nextpubli.com/auth/callback?next=%2Fdashboard",
    );
  });

  it("falls back to /dashboard for unsafe next values", () => {
    expect(oauthCallbackUrl("https://nextpubli.com", "//evil.com")).toBe(
      "https://nextpubli.com/auth/callback?next=%2Fdashboard",
    );
  });
});

describe("oauthErrorMessage", () => {
  it("returns a friendly message when the user cancels", () => {
    expect(oauthErrorMessage("access_denied", null)).toContain("cancelado");
  });

  it("falls back to a generic PT-BR error", () => {
    expect(oauthErrorMessage("server_error", null)).toContain("Não foi possível");
  });
});

describe("socialLoginClientError", () => {
  it("maps network errors", () => {
    expect(socialLoginClientError("Failed to fetch")).toContain("conexão");
  });

  it("maps disabled-provider errors", () => {
    expect(socialLoginClientError("Provider is not enabled")).toContain(
      "não está configurado",
    );
  });
});
