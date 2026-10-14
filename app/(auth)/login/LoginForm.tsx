"use client";

import Link from "next/link";
import { login, signInWithGoogle } from "../../../lib/auth/actions";
import { AuthCard, FormMessage, inputClass, primaryButtonClass } from "../_components/AuthCard";
import Turnstile from "../_components/Turnstile";
import { useAuthForm } from "../_components/useAuthForm";

export default function LoginForm({
  next,
  notice,
}: {
  next: string;
  notice: { type: "error" | "info"; text: string } | null;
}) {
  const emailForm = useAuthForm(login);
  const googleForm = useAuthForm(signInWithGoogle);

  return (
    <AuthCard title="Connexion" subtitle="Accédez à votre espace Essenti'Elle">
      {notice && (
        <p role={notice.type === "error" ? "alert" : "status"} className={`mb-4 text-sm ${notice.type === "error" ? "text-red-600" : "text-olive-700"}`}>
          {notice.text}
        </p>
      )}

      <form onSubmit={emailForm.onSubmit} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="Email"
          className={inputClass}
        />
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          placeholder="Mot de passe"
          className={inputClass}
        />

        <Turnstile resetKey={emailForm.resetKey} />
        <FormMessage error={emailForm.state.error} />

        <button type="submit" disabled={emailForm.pending} className={primaryButtonClass}>
          {emailForm.pending ? "Connexion..." : "Se connecter"}
        </button>
        <p className="text-right text-xs">
          <Link href="/forgot-password" className="text-gold-600 hover:underline">
            Mot de passe oublié ?
          </Link>
        </p>
      </form>

      <div className="flex items-center gap-3 my-5">
        <div className="h-px flex-1 bg-olive-200" />
        <span className="text-xs text-ink/40">ou</span>
        <div className="h-px flex-1 bg-olive-200" />
      </div>

      <form onSubmit={googleForm.onSubmit} className="space-y-2">
        <input type="hidden" name="next" value={next} />
        <button
          type="submit"
          disabled={googleForm.pending}
          className="w-full border border-olive-300 rounded-md py-2 text-sm font-medium hover:bg-beige-50 transition-colors disabled:opacity-50"
        >
          Continuer avec Google
        </button>
        <FormMessage error={googleForm.state.error} />
      </form>

      <p className="text-xs text-center text-ink/60 mt-6">
        Pas encore de compte ?{" "}
        <Link href="/register" className="text-gold-600 hover:underline">
          Créer un compte
        </Link>
      </p>
    </AuthCard>
  );
}
