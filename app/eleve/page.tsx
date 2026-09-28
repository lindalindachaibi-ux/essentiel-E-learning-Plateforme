import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import LogoutButton from "./LogoutButton";

type Formation = {
  id: string;
  titre: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  mode: string;
};

type Inscription = {
  id: string;
  statut_paiement: string;
  progression: number;
  formations: Formation | Formation[] | null;
};

function getFormation(value: Inscription["formations"]): Formation | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

export default async function EleveDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/eleve");

  const [{ data: profile }, { data: inscriptions, error }] = await Promise.all([
    supabase.from("profiles").select("prenom, nom").eq("id", user.id).single(),
    supabase
      .from("inscriptions")
      .select(
        "id, statut_paiement, progression, formations(id, titre, slug, description, image_url, mode)"
      )
      .eq("eleve_id", user.id)
      .order("created_at", { ascending: false }),
  ]);
  const { data: quizAttempts } = await supabase
    .from("quiz_attempts")
    .select("score")
    .eq("eleve_id", user.id);

  const parcours = ((inscriptions ?? []) as Inscription[])
    .map((inscription) => ({
      ...inscription,
      formation: getFormation(inscription.formations),
    }))
    .filter((inscription) => inscription.formation);

  const prenom = profile?.prenom || user.email?.split("@")[0] || "Élève";
  const parcoursPayes = parcours.filter((inscription) => inscription.statut_paiement === "reussi");
  const progressionMoyenne = parcoursPayes.length
    ? Math.round(
        parcoursPayes.reduce((total, inscription) => total + (inscription.progression || 0), 0) /
          parcoursPayes.length
      )
    : 0;
  const parcoursTermines = parcoursPayes.filter((inscription) => inscription.progression >= 100).length;
  const scoreMoyen = quizAttempts?.length
    ? Math.round(quizAttempts.reduce((total, attempt) => total + attempt.score, 0) / quizAttempts.length)
    : null;

  return (
    <main className="min-h-screen bg-beige-100 px-5 py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col justify-between gap-5 border-b border-olive-200 pb-7 sm:flex-row sm:items-end">
          <div>
            <Link href="/" className="font-serif text-2xl font-semibold text-olive-700">
              Essenti<span className="text-gold-600">&apos;</span>Elle
            </Link>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">
              Espace élève
            </p>
            <h1 className="mt-2 text-4xl text-olive-800">Bonjour {prenom}</h1>
            <p className="mt-2 text-sm text-ink/60">
              Retrouvez ici les formations auxquelles vous êtes inscrite.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/"
              className="text-xs font-semibold uppercase tracking-[0.16em] text-olive-700 hover:text-gold-600"
            >
              Découvrir les formations →
            </Link>
            <LogoutButton />
          </div>
        </header>

        <section aria-label="Résumé de votre apprentissage" className="mt-8 grid border-y border-olive-200 bg-white/50 sm:grid-cols-3">
          <div className="border-b border-olive-200 px-5 py-5 sm:border-b-0 sm:border-r">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Progression moyenne</p>
            <p className="mt-2 text-3xl text-olive-800">{progressionMoyenne}<span className="ml-1 text-lg">%</span></p>
            <div className="mt-3 h-1.5 bg-olive-100">
              <div className="h-full bg-gold-500" style={{ width: `${Math.min(100, progressionMoyenne)}%` }} />
            </div>
          </div>
          <div className="border-b border-olive-200 px-5 py-5 sm:border-b-0 sm:border-r">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Parcours terminés</p>
            <p className="mt-2 text-3xl text-olive-800">{parcoursTermines}<span className="ml-2 text-sm text-ink/50">/ {parcoursPayes.length}</span></p>
            <p className="mt-2 text-xs text-ink/55">formations complétées</p>
          </div>
          <div className="px-5 py-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Score moyen aux quiz</p>
            <p className="mt-2 text-3xl text-olive-800">{scoreMoyen === null ? "—" : `${scoreMoyen}%`}</p>
            <p className="mt-2 text-xs text-ink/55">
              {quizAttempts?.length
                ? `${quizAttempts.length} tentative${quizAttempts.length > 1 ? "s" : ""} enregistrée${quizAttempts.length > 1 ? "s" : ""}`
                : "Passez un quiz pour voir votre score"}
            </p>
          </div>
        </section>

        {error && (
          <p className="mt-8 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Impossible de charger vos formations pour le moment.
          </p>
        )}

        {!error && parcours.length === 0 && (
          <section className="mt-10 border border-olive-200 bg-white/80 px-6 py-12 text-center">
            <h2 className="text-2xl text-olive-800">Votre espace est prêt</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink/60">
              Vous n&apos;êtes inscrite à aucune formation pour le moment.
            </p>
            <Link
              href="/#formations"
              className="mt-6 inline-flex bg-olive-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white hover:bg-gold-600"
            >
              Voir le catalogue
            </Link>
          </section>
        )}

        {parcours.length > 0 && (
          <section className="mt-10">
            <div className="mb-5 flex items-end justify-between border-b border-olive-200 pb-4">
              <h2 className="text-3xl text-olive-800">Mes formations</h2>
              <span className="text-xs uppercase tracking-[0.15em] text-ink/50">
                {parcours.length} parcours
              </span>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {parcours.map(({ id, statut_paiement, progression, formation }) => {
                const paiementValide = statut_paiement === "reussi";

                return (
                <article key={id} className="overflow-hidden border border-olive-200 bg-white/80">
                  {formation?.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={formation.image_url}
                      alt={formation.titre}
                      className="aspect-[16/7] w-full object-cover"
                    />
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-[0.15em]">
                      <span className="text-gold-600">{formation?.mode || "En ligne"}</span>
                      <span className={paiementValide ? "text-olive-600" : "text-red-600"}>
                        {paiementValide ? "Accès débloqué" : "Accès verrouillé"}
                      </span>
                    </div>
                    <h3 className="mt-3 text-2xl text-olive-800">{formation?.titre}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink/60">
                      {formation?.description || "Votre parcours de formation."}
                    </p>
                    <div className="mt-5">
                      <div className="mb-2 flex justify-between text-xs text-ink/60">
                        <span>Progression</span>
                        <span>{Math.round(progression || 0)} %</span>
                      </div>
                      <div className="h-2 bg-olive-100">
                        <div
                          className="h-full bg-gold-500"
                          style={{ width: `${Math.min(100, Math.max(0, progression || 0))}%` }}
                        />
                      </div>
                    </div>
                    {paiementValide ? (
                      <Link
                        href={`/eleve/formations/${formation?.slug}`}
                        className="mt-6 inline-flex bg-olive-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white hover:bg-gold-600"
                      >
                        Ouvrir la formation →
                      </Link>
                    ) : (
                      <Link
                        href={`/eleve/formations/${formation?.slug}/paiement`}
                        className="mt-6 inline-flex bg-gold-600 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white hover:bg-olive-700"
                      >
                        Continuer vers le paiement →
                      </Link>
                    )}
                  </div>
                </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
