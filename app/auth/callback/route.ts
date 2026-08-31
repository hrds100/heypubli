import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resolvePostLoginPath, safeNext } from "@/lib/auth-redirect";
import { oauthErrorMessage } from "@/lib/social-login";

/*
  OAuth + magic-link callback.

  Supabase redirects here with ?code= after social login (or email link in some
  setups). We exchange the code for a session cookie, then send the user to their
  intended page — defaulting to dashboard/admin/onboarding based on profile.
*/

export async function GET(request: Request): Promise<NextResponse> {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = safeNext(requestUrl.searchParams.get("next"));
  const oauthError = requestUrl.searchParams.get("error");
  const oauthDescription = requestUrl.searchParams.get("error_description");

  if (oauthError) {
    const message = oauthErrorMessage(oauthError, oauthDescription);
    return NextResponse.redirect(
      `${requestUrl.origin}/login?erro=${encodeURIComponent(message)}`,
    );
  }

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const destination = await resolvePostLoginPath(supabase, data.user.id, next);
      return NextResponse.redirect(`${requestUrl.origin}${destination}`);
    }
  }

  return NextResponse.redirect(
    `${requestUrl.origin}/login?erro=${encodeURIComponent("Link inválido ou expirado. Tente novamente.")}`,
  );
}
