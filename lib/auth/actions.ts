"use server";

import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";
import { safeNext } from "./safe-redirect";
import { getSiteUrl } from "./site-url";
import { cleanName, isValidEmail, normalizeEmail, validatePassword } from "./validation";

export type AuthState = { error?: string; success?: string };

const GENERIC_LOGIN_ERROR = "Email ou mot de passe incorrect.";
const GENERIC_ERROR = "Une erreur est survenue. Réessayez dans quelques instants.";

// Jeton Cloudflare Turnstile envoyé par le formulaire. Il est vérifié par
// Supabase lui-même (réglage Auth > Attack Protection), pas par nous.
function captchaTokenOf(formData: FormData): string | undefined {
  const token = formData.get("cf-turnstile-response");
  return typeof token === "string" && token ? token : undefined;
}

function isCaptchaError(message?: string) {
  return !!message && message.toLowerCase().includes("captcha");
}

// ---------------------------------------------------------------- CONNEXION
export async function login(formData: FormData): Promise<AuthState> {
  const email = normalizeEmail(formData.get("email"));
  const password = formData.get("password");
  const next = safeNext(formData.get("next"), "");

  if (!isValidEmail(email) || typeof password !== "string" || !password || password.length > 200) {
    return { error: GENERIC_LOGIN_ERROR };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken: captchaTokenOf(formData) },
  });

  if (error || !data.user) {
    if (error?.status === 429) return { error: "Trop de tentatives. Réessayez dans quelques minutes." };
    if (isCaptchaError(error?.message)) return { error: "Vérification anti-robot échouée. Réessayez." };
    if (error?.code === "email_not_confirmed") {
      return { error: "Confirmez d'abord votre adresse email grâce au lien reçu à l'inscription." };
    }
    // Même message pour "email inconnu" et "mauvais mot de passe" : on ne révèle jamais si un compte existe.
    return { error: GENERIC_LOGIN_ERROR };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_blocked")
    .eq("id", data.user.id)
    .single();

  if (!profile || profile.is_blocked) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "Ce compte est désactivé. Contactez l'équipe Essenti'Elle." };
  }

  // redirect() lève une exception interne de Next : il doit rester hors de tout try/catch.
  redirect(next || `/${profile.role}`);
}

// ---------------------------------------------------------------- GOOGLE
export async function signInWithGoogle(formData: FormData): Promise<AuthState> {
  const next = safeNext(formData.get("next"), "/eleve");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${getSiteUrl()}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) return { error: "Connexion Google indisponible pour le moment." };
  redirect(data.url);
}

// ---------------------------------------------------------------- INSCRIPTION
export async function register(formData: FormData): Promise<AuthState> {
  const prenom = cleanName(formData.get("prenom"));
  const nom = cleanName(formData.get("nom"));
  const email = normalizeEmail(formData.get("email"));
  const password = formData.get("password");
  const confirm = formData.get("confirm");
  const acceptedTerms = formData.get("cgv") === "on";

  if (!prenom || !nom) return { error: "Renseignez votre prénom et votre nom." };
  if (!isValidEmail(email)) return { error: "Adresse email invalide." };
  const passwordError = validatePassword(password);
  if (passwordError) return { error: passwordError };
  if (password !== confirm) return { error: "Les deux mots de passe ne correspondent pas." };
  if (!acceptedTerms) return { error: "Acceptez les conditions générales de vente pour continuer." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: password as string,
    options: {
      // Aucun "role" ici : le serveur de base de données attribue "eleve" à tout nouveau compte.
      data: { prenom, nom },
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/eleve`,
      captchaToken: captchaTokenOf(formData),
    },
  });

  if (error) {
    if (error.status === 429) return { error: "Trop de demandes. Réessayez dans quelques minutes." };
    if (isCaptchaError(error.message)) return { error: "Vérification anti-robot échouée. Réessayez." };
    if (error.code === "weak_password") return { error: "Ce mot de passe est trop faible ou déjà compromis. Choisissez-en un autre." };
    return { error: "Inscription impossible pour le moment. Réessayez plus tard." };
  }

  if (data.session) {
    // Une session immédiate signifie que "Confirm email" est DÉSACTIVÉ dans Supabase : à corriger.
    console.error("[auth] Confirm email est désactivé dans Supabase : activez-le (Auth > Providers > Email).");
  }

  // Message identique que l'adresse soit nouvelle ou déjà utilisée (anti-énumération).
  return {
    success:
      "Si cette adresse est valide, un email de confirmation (expéditeur : Essenti'Elle) vient d'être envoyé. Cliquez sur le bouton « Confirmer mon compte ». Si vous ne le voyez pas, vérifiez vos courriers indésirables (spam).",
  };
}

// ---------------------------------------------------------------- MOT DE PASSE OUBLIÉ
export async function requestPasswordReset(formData: FormData): Promise<AuthState> {
  const email = normalizeEmail(formData.get("email"));
  if (!isValidEmail(email)) return { error: "Adresse email invalide." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`,
    captchaToken: captchaTokenOf(formData),
  });

  if (error?.status === 429) return { error: "Trop de demandes. Réessayez dans quelques minutes." };
  if (isCaptchaError(error?.message)) return { error: "Vérification anti-robot échouée. Réessayez." };

  // Réponse volontairement identique si l'email existe ou non.
  return { success: "Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé." };
}

// ---------------------------------------------------------------- NOUVEAU MOT DE PASSE
export async function updatePassword(formData: FormData): Promise<AuthState> {
  const password = formData.get("password");
  const confirm = formData.get("confirm");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ce lien a expiré. Demandez un nouveau lien de réinitialisation." };

  const passwordError = validatePassword(password);
  if (passwordError) return { error: passwordError };
  if (password !== confirm) return { error: "Les deux mots de passe ne correspondent pas." };

  const { error } = await supabase.auth.updateUser({ password: password as string });
  if (error) {
    if (error.code === "same_password") return { error: "Choisissez un mot de passe différent de l'ancien." };
    if (error.code === "weak_password") return { error: "Ce mot de passe est trop faible ou déjà compromis." };
    return { error: GENERIC_ERROR };
  }

  // Ferme TOUTES les sessions (y compris celle d'un éventuel intrus), puis reconnexion propre.
  await supabase.auth.signOut({ scope: "global" });
  redirect("/login?info=password-updated");
}

// ---------------------------------------------------------------- DÉCONNEXION
export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
