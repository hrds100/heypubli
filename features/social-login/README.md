# Social Login

## What it does

Renders Google, Facebook, LinkedIn, and Microsoft sign-in buttons on `/login`, gated by `NEXT_PUBLIC_LOGIN_*` flags. Uses Supabase `signInWithOAuth` and the shared `/auth/callback` route.

## Files

- `SocialLoginButtons.tsx` — client buttons + loading/error states
- `SocialLoginButtons.test.tsx` — Vitest tests
- `ProviderIcons.tsx` — brand SVG icons and button styles
- `copy.ts` — PT-BR strings
- `index.ts` — public exports

## Route

`/login` (embedded in login page when any provider flag is `true`)

## Dependencies

- `@/lib/social-login` — feature flags and OAuth URL helper
- `@/lib/supabase/client` — browser Supabase client
- `docs/SOCIAL-LOGIN.md` — Supabase + provider console setup
