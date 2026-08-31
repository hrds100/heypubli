# Social Login (Supabase Auth)

This app supports **Google**, **Facebook**, **LinkedIn (OIDC)**, and **Microsoft (Azure)** via Supabase Auth. Provider secrets stay in Supabase and each provider’s developer console — never in this repo.

## Environment variables

Set these in Vercel (or `.env.local`) **after** the provider is enabled in Supabase:

| Variable                           | When to set                  |
| ---------------------------------- | ---------------------------- |
| `NEXT_PUBLIC_LOGIN_GOOGLE=true`    | Google OAuth configured      |
| `NEXT_PUBLIC_LOGIN_FACEBOOK=true`  | Facebook Login configured    |
| `NEXT_PUBLIC_LOGIN_LINKEDIN=true`  | LinkedIn OIDC configured     |
| `NEXT_PUBLIC_LOGIN_MICROSOFT=true` | Microsoft (Azure) configured |

Buttons only render when the flag is exactly `"true"`. Any other value hides the button.

## Supabase dashboard

1. **Authentication → URL Configuration**
   - **Site URL**: `https://nextpubli.com` (or your production domain)
   - **Redirect URLs** (add all that apply):
     - `https://nextpubli.com/auth/callback`
     - `http://localhost:3000/auth/callback` (local dev)

2. **Authentication → Providers** — enable each provider and paste Client ID + Secret.

### Google

1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials → OAuth 2.0 Client ID (Web).
2. **Authorized redirect URI** (required by Supabase):
   ```
   https://<project-ref>.supabase.co/auth/v1/callback
   ```
3. Supabase → Providers → Google → paste Client ID and Secret.
4. Set `NEXT_PUBLIC_LOGIN_GOOGLE=true` and redeploy.

### Facebook

1. [Meta for Developers](https://developers.facebook.com/) → App → Facebook Login → Settings.
2. **Valid OAuth Redirect URIs**:
   ```
   https://<project-ref>.supabase.co/auth/v1/callback
   ```
3. Supabase → Providers → Facebook → App ID + App Secret.
4. Set `NEXT_PUBLIC_LOGIN_FACEBOOK=true` and redeploy.

### LinkedIn

Use **LinkedIn (OIDC)**, not the legacy LinkedIn provider.

1. [LinkedIn Developer Portal](https://www.linkedin.com/developers/) → create app → add product **Sign In with LinkedIn using OpenID Connect**.
2. **Authorized redirect URLs**:
   ```
   https://<project-ref>.supabase.co/auth/v1/callback
   ```
3. Supabase → Providers → **LinkedIn (OIDC)** → Client ID + Secret.
4. Set `NEXT_PUBLIC_LOGIN_LINKEDIN=true` and redeploy.

The frontend calls `signInWithOAuth({ provider: 'linkedin_oidc' })`.

### Microsoft

Uses Supabase’s **Azure** provider (`provider: 'azure'`). Supabase requires the `email` scope.

1. [Azure Portal](https://portal.azure.com/) → Microsoft Entra ID → App registrations → New registration.
2. **Redirect URI** (Web): `https://<project-ref>.supabase.co/auth/v1/callback`
3. Under **API permissions**, add Microsoft Graph delegated: `email`, `openid`, `profile`, `User.Read` — then **Grant admin consent**.
4. Supabase → Providers → **Azure** → Application (client) ID + Client secret.
5. Set `NEXT_PUBLIC_LOGIN_MICROSOFT=true` and redeploy.

## App flow

1. User clicks **Entrar com …** on `/login`.
2. Browser redirects to the provider, then Supabase, then `/auth/callback?code=…&next=…`.
3. `app/auth/callback/route.ts` exchanges the code for a session cookie.
4. User is sent to `next`, or `/admin`, `/onboarding`, or `/dashboard` based on profile.

Pass a return path with `/login?next=/vendas` (same-origin paths only).

## Logout

Existing logout (`signOut` in `lib/actions/auth.ts`) clears the Supabase session and redirects to `/login`. No extra OAuth steps.

## Testing

### Unit / component

```bash
pnpm test lib/social-login.test.ts lib/auth-redirect.test.ts features/social-login
pnpm test app/auth/callback/route.test.ts
```

### Manual (per provider)

1. Enable provider in Supabase + set env flag + redeploy.
2. Open `/login` — button should appear.
3. Complete OAuth — land on `/dashboard` (or `/onboarding` for new accounts).
4. Cancel at provider — should return to `/login` with “Login cancelado…”.

### Sandbox / test modes

| Provider  | Notes                                            |
| --------- | ------------------------------------------------ |
| Google    | Use OAuth consent screen “Testing” + test users  |
| Facebook  | App in Development mode; add test users in Roles |
| LinkedIn  | Development tier; add test members to the app    |
| Microsoft | Use test Microsoft accounts in your Entra tenant |

### E2E

With all flags off (default), Playwright asserts social buttons are **not** shown:

```bash
pnpm test:e2e tests/e2e/social-login.spec.ts
```

## Security checklist

- [ ] Provider secrets only in Supabase dashboard
- [ ] Production redirect URLs use HTTPS
- [ ] `NEXT_PUBLIC_LOGIN_*` flags off until provider is fully configured
- [ ] Supabase redirect URL list includes only your domains + localhost for dev
