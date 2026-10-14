"use client";

import { updatePassword } from "../../../lib/auth/actions";
import { AuthCard, FormMessage, inputClass, primaryButtonClass } from "../_components/AuthCard";
import { useAuthForm } from "../_components/useAuthForm";

export default function ResetPasswordForm() {
  const { state, pending, onSubmit } = useAuthForm(updatePassword);

  return (
    <AuthCard title="Nouveau mot de passe" subtitle="Choisissez un mot de passe d'au moins 10 caractères">
      <form onSubmit={onSubmit} className="space-y-4">
        <input
          type="password"
          name="password"
          required
          minLength={10}
          autoComplete="new-password"
          placeholder="Nouveau mot de passe"
          className={inputClass}
        />
        <input
          type="password"
          name="confirm"
          required
          minLength={10}
          autoComplete="new-password"
          placeholder="Confirmer le mot de passe"
          className={inputClass}
        />
        <FormMessage error={state.error} />
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Enregistrement..." : "Enregistrer le mot de passe"}
        </button>
      </form>
    </AuthCard>
  );
}
