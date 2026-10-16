"use client";

import Link from "next/link";
import { requestPasswordReset } from "../../../lib/auth/actions";
import { AuthCard, FormMessage, inputClass, primaryButtonClass } from "../_components/AuthCard";
import Turnstile from "../_components/Turnstile";
import { useAuthForm } from "../_components/useAuthForm";

export default function ForgotPasswordPage() {
  const { state, pending, onSubmit, resetKey } = useAuthForm(requestPasswordReset);

  return (
    <AuthCard title="Mot de passe oublié" subtitle="Recevez un lien pour en choisir un nouveau">
      {state.success ? (
        <FormMessage success={state.success} />
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <input type="email" name="email" required autoComplete="email" placeholder="Email" className={inputClass} />
          <Turnstile resetKey={resetKey} />
          <FormMessage error={state.error} />
          <button type="submit" disabled={pending} className={primaryButtonClass}>
            {pending ? "Envoi..." : "Envoyer le lien"}
          </button>
        </form>
      )}
      <p className="text-xs text-center text-ink/60 mt-6">
        <Link href="/login" className="text-gold-600 hover:underline">
          Retour à la connexion svp 
        </Link>
      </p>
    </AuthCard>
  );
}
