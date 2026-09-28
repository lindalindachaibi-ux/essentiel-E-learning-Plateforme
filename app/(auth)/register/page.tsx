"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"eleve" | "formateur">("eleve");
  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const email = form.email.trim().toLowerCase();

    const { error } = await supabase.auth.signUp({
      email,
      password: form.password,
      options: {
        data: { prenom: form.prenom, nom: form.nom, role },
      },
    });

    setLoading(false);

    if (error) {
      if (
        error.status === 429 ||
        error.message.toLowerCase().includes("rate limit")
      ) {
        setError(
          "Supabase limite temporairement l'envoi des emails de confirmation pour ce projet. Attendez un moment puis réessayez, ou configurez un SMTP personnalisé dans Supabase."
        );
      } else {
        setError(error.message);
      }
      return;
    }

    router.push("/login");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-beige-100 px-4">
      <div className="w-full max-w-sm bg-white/80 rounded-card border border-gold-500/30 p-8 shadow-sm">
        <h1 className="font-serif text-3xl text-olive-700 mb-1 text-center">
          Créer un compte
        </h1>
        <p className="text-sm text-ink/60 text-center mb-6">
          Rejoignez la communauté Essenti&apos;Elle
        </p>

        <form onSubmit={handleRegister} className="space-y-4">
          <fieldset>
            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">Je crée un compte</legend>
            <div className="grid grid-cols-2 border border-olive-200 p-1">
              <button
                type="button"
                aria-pressed={role === "eleve"}
                onClick={() => setRole("eleve")}
                className={`px-3 py-2 text-sm font-medium transition-colors ${role === "eleve" ? "bg-olive-700 text-white" : "text-olive-700 hover:bg-olive-50"}`}
              >
                Élève
              </button>
              <button
                type="button"
                aria-pressed={role === "formateur"}
                onClick={() => setRole("formateur")}
                className={`px-3 py-2 text-sm font-medium transition-colors ${role === "formateur" ? "bg-olive-700 text-white" : "text-olive-700 hover:bg-olive-50"}`}
              >
                Formateur
              </button>
            </div>
          </fieldset>

          <div className="flex gap-3">
            <input
              required
              placeholder="Prénom"
              value={form.prenom}
              onChange={(e) => setForm({ ...form, prenom: e.target.value })}
              className="w-1/2 rounded-md border border-olive-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
            <input
              required
              placeholder="Nom"
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
              className="w-1/2 rounded-md border border-olive-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>
          <input
            type="email"
            required
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-md border border-olive-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold-500"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Mot de passe (6 caractères min.)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-md border border-olive-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold-500"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-olive-600 hover:bg-olive-700 text-white rounded-md py-2 text-sm font-medium transition-colors disabled:opacity-50"
          >
            {loading ? "Création..." : "Créer mon compte"}
          </button>
        </form>

        <p className="text-xs text-center text-ink/60 mt-6">
          Déjà un compte ?{" "}
          <a href="/login" className="text-gold-600 hover:underline">
            Se connecter
          </a>
        </p>
      </div>
    </main>
  );
}
