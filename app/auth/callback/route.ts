import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";
import { safeNext } from "../../../lib/auth/safe-redirect";
import { getSiteUrl } from "../../../lib/auth/site-url";
import { signOutIfBlocked } from "../../../lib/auth/blocked";

// Retour de Google (OAuth) : échange le code à usage unique contre une session
// stockée dans des cookies httpOnly.
export async function GET(request: Request) {
  const site = getSiteUrl();
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"), "/eleve");

  if (!code) return NextResponse.redirect(`${site}/login?error=lien-invalide`);

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${site}/login?error=lien-invalide`);

  if (await signOutIfBlocked(supabase)) {
    return NextResponse.redirect(`${site}/login?error=compte-desactive`);
  }

  return NextResponse.redirect(`${site}${next}`);
}
