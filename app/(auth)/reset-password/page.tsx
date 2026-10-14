import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import ResetPasswordForm from "./ResetPasswordForm";

// Accessible uniquement avec la session temporaire créée par le lien email (/auth/callback).
export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?error=lien-invalide");

  return <ResetPasswordForm />;
}
