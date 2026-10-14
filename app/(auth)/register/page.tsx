"use client";

import Link from "next/link";
import { register } from "../../../lib/auth/actions";
import { AuthCard, FormMessage, inputClass, primaryButtonClass } from "../_components/AuthCard";
import Turnstile from "../_components/Turnstile";
import { useAuthForm } from "../_components/useAuthForm";

export default function RegisterPage() {
  const { state, pending, onSubmit, resetKey } = useAuthForm(register);

  if (state.success) {
    return (
      <AuthCard title="Vérifiez votre email" subtitle="Dernière étape">
        <FormMessage success={state.success} />
        <p className="text-xs text-center text-ink/60 mt-6">
          <Link href="/login" className="text-gold-600 hover:underline">
            Retour à la connexion
          </Link>
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Créer un compte" subtitle="Rejoignez la communauté Essenti'Elle">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="flex gap-3">
          <input name="prenom" required maxLength={80} autoComplete="given-name" placeholder="Prénom" className={`${inputClass} w-1/2`} />
          <input name="nom" required maxLength={80} autoComplete="family-name" placeholder="Nom" className={`${inputClass} w-1/2`} />
        </div>
        <input type="email" name="email" required autoComplete="email" placeholder="Email" className={inputClass} />
        <input
          type="password"
          name="password"
          required
          minLength={10}
          autoComplete="new-password"
          placeholder="Mot de passe (10 caractères min.)"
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

        <label className="flex items-start gap-2 text-xs text-ink/70">
          <input type="checkbox" name="cgv" required className="mt-0.5" />
          <span>
            J&apos;accepte les{" "}
            <Link href="/cgv" target="_blank" className="text-gold-600 hover:underline">
              conditions générales de vente
            </Link>
          </span>
        </label>

        <Turnstile resetKey={resetKey} />
        <FormMessage error={state.error} />

        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Création..." : "Créer mon compte"}
        </button>
      </form>

      <p className="text-xs text-center text-ink/60 mt-6">
        Déjà un compte ?{" "}
        <Link href="/login" className="text-gold-600 hover:underline">
          Se connecter
        </Link>
      </p>
    </AuthCard>
  );
}
