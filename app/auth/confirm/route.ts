import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "../../../lib/supabase/server";
import { safeNext } from "../../../lib/auth/safe-redirect";
import { getSiteUrl } from "../../../lib/auth/site-url";
import { signOutIfBlocked } from "../../../lib/auth/blocked";

const ALLOWED_TYPES: EmailOtpType[] = ["email", "signup", "recovery"];

// Liens des emails (confirmation d'inscription, mot de passe oublié).
// Contrairement à un lien "code", celui-ci fonctionne même si l'élève ouvre l'email
// sur un autre appareil ou dans le navigateur intégré de l'appli Gmail.
export async function GET(request: Request) {
  const site = getSiteUrl();
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(searchParams.get("next"), "/eleve");

  if (!tokenHash || !type || !ALLOWED_TYPES.includes(type)) {
    return NextResponse.redirect(`${site}/login?error=lien-invalide`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
  if (error) return NextResponse.redirect(`${site}/login?error=lien-invalide`);

  if (await signOutIfBlocked(supabase)) {
    return NextResponse.redirect(`${site}/login?error=compte-desactive`);
  }

  return NextResponse.redirect(`${site}${next}`);
}
