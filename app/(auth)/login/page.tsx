
"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError("Email ou mot de passe incorrect.");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    const next = searchParams.get("next");
    router.push(next ?? `/${profile?.role ?? "eleve"}`);
    router.refresh();
  }

  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-beige-100 px-4">
      <div className="w-full max-w-sm bg-white/80 rounded-card border border-gold-500/30 p-8 shadow-sm">
        <h1 className="font-serif text-3xl text-olive-700 mb-1 text-center">
          Connexion
        </h1>
        <p className="text-sm text-ink/60 text-center mb-6">
          Accédez à votre espace Essenti&apos;Elle
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-olive-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold-500"
          />
          <input
            type="password"
            required
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-olive-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold-500"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-olive-600 hover:bg-olive-700 text-white rounded-md py-2 text-sm font-medium transition-colors disabled:opacity-50"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="h-px flex-1 bg-olive-200" />
          <span className="text-xs text-ink/40">ou</span>
          <div className="h-px flex-1 bg-olive-200" />
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full border border-olive-300 rounded-md py-2 text-sm font-medium hover:bg-beige-50 transition-colors"
        >
          Continuer avec Google
        </button>

        <p className="text-xs text-center text-ink/60 mt-6">
          Pas encore de compte ?{" "}
          <a href="/register" className="text-gold-600 hover:underline">
            Créer un compte (formateur ou éleve) 
            
          </a>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-beige-100">
          <p className="text-sm text-ink/60">Chargement...</p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}