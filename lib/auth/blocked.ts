import type { SupabaseClient } from "@supabase/supabase-js";

// Si l'utilisateur de la session est bloqué (ou n'a pas de profil), ferme sa session.
// Retourne true quand l'accès doit être refusé.
export async function signOutIfBlocked(supabase: SupabaseClient): Promise<boolean> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_blocked")
    .eq("id", user.id)
    .single();

  if (!profile || profile.is_blocked) {
    await supabase.auth.signOut({ scope: "local" });
    return true;
  }
  return false;
}
