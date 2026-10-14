import { safeNext } from "../../../lib/auth/safe-redirect";
import LoginForm from "./LoginForm";

// Messages autorisés uniquement via une liste fermée : on ne réaffiche jamais
// un texte venant de l'URL (évite le détournement de message).
const NOTICES: Record<string, { type: "error" | "info"; text: string }> = {
  "lien-invalide": { type: "error", text: "Ce lien est invalide ou a expiré. Recommencez la démarche." },
  "compte-desactive": { type: "error", text: "Ce compte est désactivé. Contactez l'équipe Essenti'Elle." },
  "password-updated": { type: "info", text: "Mot de passe modifié. Reconnectez-vous avec le nouveau." },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; info?: string }>;
}) {
  const params = await searchParams;
  const noticeKey = params.error ?? params.info ?? "";
  const notice = Object.prototype.hasOwnProperty.call(NOTICES, noticeKey) ? NOTICES[noticeKey] : null;

  return <LoginForm next={safeNext(params.next, "")} notice={notice} />;
}
