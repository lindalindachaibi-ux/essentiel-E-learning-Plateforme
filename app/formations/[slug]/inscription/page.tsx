"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "../../../../lib/supabase/client";

const N8N_WEBHOOK_URL =
  "https://automation123tn-n8n.hf.space/webhook/inscription-en-ligne-plateforme";

type Formation = {
  id: string;
  titre: string;
  description: string | null;
  prix: number | null;
};

type Coordonnees = {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
};

const FORMULES = [
  { value: "initiale", label: "Formule initiale", supplement: 0 },
  { value: "formule_2", label: "Formule 2", supplement: 200 },
  { value: "formule_3", label: "Formule 3", supplement: 600 },
] as const;

type FormulaChoice = (typeof FORMULES)[number]["value"];

const REFLEXOLOGIE_ID = "bfcdaf2c-72ea-429e-8862-c4b30c129287";

// Exceptions de supplément par formation
const SUPPLEMENTS_PAR_FORMATION: Record<
  string,
  Partial<Record<FormulaChoice, number>>
> = {
  [REFLEXOLOGIE_ID]: { formule_3: 1790 },
};

function getSupplement(
  formationId: string | undefined,
  formule: FormulaChoice
): number {
  const defaut = FORMULES.find((f) => f.value === formule)?.supplement ?? 0;
  const exception = formationId
    ? SUPPLEMENTS_PAR_FORMATION[formationId]?.[formule]
    : undefined;
  return exception ?? defaut;
}

export default function FormationInscriptionPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const supabase = createClient();

  // Le slug peut arriver encodé (R%C3%A9flexologie) : on le décode toujours
  const rawSlug = params.slug;
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug).normalize("NFC");
  } catch {
    slug = rawSlug;
  }

  const [formation, setFormation] = useState<Formation | null>(null);
  const [coordonnees, setCoordonnees] = useState<Coordonnees>({
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
  });
  const [selectedFormula, setSelectedFormula] = useState<FormulaChoice>("initiale");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const selectedSupplement = getSupplement(formation?.id, selectedFormula);
  const selectedPrice =
    formation?.prix == null ? null : Number(formation.prix) + selectedSupplement;

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace(`/login?next=/formations/${encodeURIComponent(slug)}/inscription`);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("prenom, nom, email, telephone")
        .eq("id", user.id)
        .maybeSingle();

      setCoordonnees({
        prenom: profile?.prenom || "",
        nom: profile?.nom || "",
        email: profile?.email || user.email || "",
        telephone: profile?.telephone || "",
      });

      // On cherche avec le slug décodé ET le slug brut
      const { data, error: formationError } = await supabase
        .from("formations")
        .select("id, titre, description, prix")
        .in("slug", Array.from(new Set([slug, rawSlug])))
        .limit(1)
        .maybeSingle();

      if (formationError) {
        setError(`Erreur de chargement : ${formationError.message}`);
      } else if (!data) {
        setError("Cette formation n'est pas encore disponible dans le catalogue.");
      } else {
        setFormation(data);
      }
      setLoading(false);
    }

    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawSlug]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSubmitting(false);
      router.push(`/login?next=/formations/${encodeURIComponent(slug)}/inscription`);
      return;
    }

    if (!formation) {
      setSubmitting(false);
      setError("Formation introuvable.");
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
      console.warn("[profil]", JSON.stringify(profileError, null, 2));
      setSubmitting(false);
      setError("Vos coordonnées n'ont pas pu être enregistrées.");
      return;
    }

    const { error: inscriptionError } = await supabase.rpc(
      "create_inscription_with_formula",
      {
        p_formation_id: formation.id,
        p_formule_choisie: selectedFormula,
      }
    );

    if (inscriptionError) {
      // JSON.stringify pour voir code, message et details dans la console
      console.warn("[rpc]", JSON.stringify(inscriptionError, null, 2));
      setSubmitting(false);
      setError(
        inscriptionError.code === "23505"
          ? "Vous êtes déjà inscrite à cette formation."
          : `Votre inscription n'a pas pu être enregistrée : ${inscriptionError.message}`
      );
      return;
    }

    // Envoi vers n8n (emails élève + admin), sans bloquer la redirection.
    // L'inscription existe déjà en base : n8n ne fait qu'envoyer les emails.
    fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eleve_id: user.id,
        formation_id: formation.id,
        formation_titre: formation.titre,
        prenom: coordonnees.prenom.trim(),
        nom: coordonnees.nom.trim(),
        email: coordonnees.email,
        telephone: coordonnees.telephone.trim(),
        formule_choisie: selectedFormula,
        prix_choisi: selectedPrice,
        statut_paiement: "en_attente",
      }),
    }).catch((e) => console.warn("[n8n]", e));

    router.push(`/eleve/formations/${encodeURIComponent(slug)}/paiement`);
    router.refresh();
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-beige-100 p-8 text-sm text-ink/60">
        Chargement attendez...
      </main>
    );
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
          {formation?.description && (
            <p className="mt-4 text-sm leading-6 text-ink/65">{formation.description}</p>
          )}
          {formation && (
            <p className="mt-4 text-sm font-semibold text-olive-700">
              Tarif de base : {formation.prix ?? "—"} DT
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">
                Prénom
                <input
                  required
                  value={coordonnees.prenom}
                  onChange={(event) =>
                    setCoordonnees({ ...coordonnees, prenom: event.target.value })
                  }
                  className="mt-2 w-full rounded-md border border-olive-200 px-3 py-3 text-sm font-normal normal-case tracking-normal focus:outline-none focus:ring-1 focus:ring-gold-500"
                />
              </label>
              <label className="text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">
                Nom
                <input
                  required
                  value={coordonnees.nom}
                  onChange={(event) =>
                    setCoordonnees({ ...coordonnees, nom: event.target.value })
                  }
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
                onChange={(event) =>
                  setCoordonnees({ ...coordonnees, telephone: event.target.value })
                }
                className="mt-2 w-full rounded-md border border-olive-200 px-3 py-3 text-sm font-normal normal-case tracking-normal focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </label>

            <fieldset>
              <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">
                Choisissez votre formule
              </legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-3">
                {FORMULES.map((formula) => {
                  const supplement = getSupplement(formation?.id, formula.value);
                  const price =
                    formation?.prix == null
                      ? null
                      : Number(formation.prix) + supplement;
                  const selected = selectedFormula === formula.value;

                  return (
                    <label
                      key={formula.value}
                      className={`cursor-pointer border p-4 ${
                        selected ? "border-olive-700 bg-olive-50" : "border-olive-200 bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="formule"
                        value={formula.value}
                        checked={selected}
                        onChange={() => setSelectedFormula(formula.value)}
                        className="mr-2 accent-[#536044]"
                      />
                      <span className="text-sm font-semibold text-olive-800">
                        {formula.label}
                      </span>
                      <span className="mt-2 block text-xs text-ink/60">
                        {supplement === 0 ? "Tarif de base" : `+ ${supplement} DT`}
                      </span>
                      <span className="mt-1 block text-sm font-semibold text-olive-700">
                        {price == null ? "—" : `${price} DT`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <p className="border-y border-olive-200 py-4 text-sm font-semibold text-olive-800">
              Total à payer : {selectedPrice == null ? "—" : `${selectedPrice} DT`}
            </p>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting || !formation || selectedPrice == null}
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