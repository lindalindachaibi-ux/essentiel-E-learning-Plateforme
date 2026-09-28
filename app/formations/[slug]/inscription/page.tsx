"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "../../../../lib/supabase/client";

type Formation = {
  id: string;
  titre: string;
  description: string | null;
  prix: number;
};

type Coordonnees = {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
};

export default function FormationInscriptionPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const supabase = createClient();
  const [formation, setFormation] = useState<Formation | null>(null);
  const [coordonnees, setCoordonnees] = useState<Coordonnees>({
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace(`/login?next=/formations/${params.slug}/inscription`);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("prenom, nom, email, telephone")
        .eq("id", user.id)
        .single();

      setCoordonnees({
        prenom: profile?.prenom || "",
        nom: profile?.nom || "",
        email: profile?.email || user.email || "",
        telephone: profile?.telephone || "",
      });

      const { data, error: formationError } = await supabase
        .from("formations")
        .select("id, titre, description, prix")
        .eq("slug", params.slug)
        .eq("is_published", true)
        .single();

      if (formationError || !data) {
        setError(
          "Cette formation n'est pas encore disponible dans le catalogue. Elle doit être créée et publiée dans la table formations."
        );
      } else {
        setFormation(data);
      }
      setLoading(false);
    }

    void load();
  }, [params.slug, router, supabase]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !formation) {
      router.push(`/login?next=/formations/${params.slug}/inscription`);
      return;
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        prenom: coordonnees.prenom.trim(),
        nom: coordonnees.nom.trim(),
        telephone: coordonnees.telephone.trim(),
      })
      .eq("id", user.id);

    if (profileError) {
      setSubmitting(false);
      setError("Vos coordonnées n'ont pas pu être enregistrées.");
      return;
    }

    const { error: inscriptionError } = await supabase.from("inscriptions").insert({
      eleve_id: user.id,
      formation_id: formation.id,
    });

    if (inscriptionError) {
      setSubmitting(false);
      setError(
        inscriptionError.code === "23505"
          ? "Vous êtes déjà inscrite à cette formation."
          : "Votre inscription n'a pas pu être enregistrée. Réessayez."
      );
      return;
    }

    router.push("/eleve");
    router.refresh();
  }

  if (loading) {
    return <main className="min-h-screen bg-beige-100 p-8 text-sm text-ink/60">Chargement...</main>;
  }

  return (
    <main className="min-h-screen bg-beige-100 px-5 py-10 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-xs font-semibold uppercase tracking-[0.16em] text-olive-700 hover:text-gold-600"
        >
          ← Retour
        </button>

        <section className="mt-8 border border-olive-200 bg-white/80 p-7 md:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">
            Inscription à une formation
          </p>
          <h1 className="mt-3 text-4xl text-olive-800">{formation?.titre}</h1>
          <p className="mt-4 text-sm leading-6 text-ink/65">{formation?.description}</p>
          <p className="mt-4 text-sm font-semibold text-olive-700">
            Tarif : {formation?.prix} DT
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">
                Prénom
                <input
                  required
                  value={coordonnees.prenom}
                  onChange={(event) => setCoordonnees({ ...coordonnees, prenom: event.target.value })}
                  className="mt-2 w-full rounded-md border border-olive-200 px-3 py-3 text-sm font-normal normal-case tracking-normal focus:outline-none focus:ring-1 focus:ring-gold-500"
                />
              </label>
              <label className="text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">
                Nom
                <input
                  required
                  value={coordonnees.nom}
                  onChange={(event) => setCoordonnees({ ...coordonnees, nom: event.target.value })}
                  className="mt-2 w-full rounded-md border border-olive-200 px-3 py-3 text-sm font-normal normal-case tracking-normal focus:outline-none focus:ring-1 focus:ring-gold-500"
                />
              </label>
            </div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">
              Email
              <input
                required
                type="email"
                value={coordonnees.email}
                readOnly
                className="mt-2 w-full rounded-md border border-olive-200 bg-beige-50 px-3 py-3 text-sm font-normal normal-case tracking-normal text-ink/60"
              />
            </label>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">
              Téléphone
              <input
                required
                type="tel"
                value={coordonnees.telephone}
                onChange={(event) => setCoordonnees({ ...coordonnees, telephone: event.target.value })}
                className="mt-2 w-full rounded-md border border-olive-200 px-3 py-3 text-sm font-normal normal-case tracking-normal focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting || !formation}
              className="w-full bg-olive-700 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white hover:bg-gold-600 disabled:opacity-50"
            >
              {submitting ? "Enregistrement..." : "Valider mon inscription"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
