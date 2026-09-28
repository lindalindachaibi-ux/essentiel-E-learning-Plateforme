import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import LogoutButton from "../eleve/LogoutButton";
import FormationsManager from "./FormationsManager";

type Formation = {
  id: string;
  titre: string;
  slug: string;
  description: string | null;
  programme: string | null;
  prix: number;
  image_url: string | null;
  mode: string;
  score_passage: number;
  is_published: boolean;
  created_at: string;
};

type Enrollment = {
  formation_id: string;
  formation_titre: string;
  eleve_id: string;
  eleve_prenom: string | null;
  eleve_nom: string | null;
  eleve_email: string;
  statut_paiement: string;
  progression: number;
  inscription_date: string;
};

export default async function FormateurDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/formateur");

  const [{ data: profile }, { data: formationsData, error: formationsError }, { data: enrollmentsData, error: enrollmentsError }] = await Promise.all([
    supabase.from("profiles").select("prenom, nom").eq("id", user.id).single(),
    supabase
      .from("formations")
      .select("id, titre, slug, description, programme, prix, image_url, mode, score_passage, is_published, created_at")
      .eq("formateur_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.rpc("formateur_dashboard_inscriptions"),
  ]);

  const formations = (formationsData ?? []) as Formation[];
  const enrollments = (enrollmentsData ?? []) as Enrollment[];
  const studentCount = new Set(enrollments.map((enrollment) => enrollment.eleve_id)).size;
  const paidEnrollmentCount = enrollments.filter((enrollment) => enrollment.statut_paiement === "reussi").length;
  const displayName = profile?.prenom || profile?.nom || user.email?.split("@")[0] || "Formateur";

  return (
    <main className="min-h-screen bg-beige-100 px-5 py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col justify-between gap-5 border-b border-olive-200 pb-7 sm:flex-row sm:items-end">
          <div>
            <Link href="/" className="font-serif text-2xl font-semibold text-olive-700">
              Essenti<span className="text-gold-600">&apos;</span>Elle
            </Link>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Espace formateur</p>
            <h1 className="mt-2 text-4xl text-olive-800">Bonjour {displayName}</h1>
            <p className="mt-2 text-sm text-ink/60">Gérez vos formations et suivez vos participants.</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/" className="text-xs font-semibold uppercase tracking-[0.14em] text-olive-700 hover:text-gold-600">Voir le site</Link>
            <LogoutButton />
          </div>
        </header>

        <section aria-label="Résumé de l’activité" className="mt-8 grid border-y border-olive-200 bg-white/50 sm:grid-cols-3">
          <div className="border-b border-olive-200 px-5 py-5 sm:border-b-0 sm:border-r">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Mes formations</p>
            <p className="mt-2 text-3xl text-olive-800">{formations.length}</p>
            <p className="mt-2 text-xs text-ink/55">{formations.filter((formation) => formation.is_published).length} publiées</p>
          </div>
          <div className="border-b border-olive-200 px-5 py-5 sm:border-b-0 sm:border-r">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Participants inscrits</p>
            <p className="mt-2 text-3xl text-olive-800">{studentCount}</p>
            <p className="mt-2 text-xs text-ink/55">sur l’ensemble de vos formations</p>
          </div>
          <div className="px-5 py-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Paiements validés</p>
            <p className="mt-2 text-3xl text-olive-800">{paidEnrollmentCount}</p>
            <p className="mt-2 text-xs text-ink/55">inscriptions avec accès activé</p>
          </div>
        </section>

        {formationsError && (
          <p role="alert" className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Impossible de charger vos formations. Vérifiez que la migration formateur a été appliquée.
          </p>
        )}

        <FormationsManager formations={formations} />

        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-olive-200 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Suivi pédagogique</p>
              <h2 className="mt-2 text-3xl text-olive-800">Mes participants</h2>
            </div>
            <span className="text-xs uppercase tracking-[0.14em] text-ink/50">{enrollments.length} inscriptions</span>
          </div>

          {enrollmentsError ? (
            <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Impossible de charger les participants. Exécutez la migration formateur dans Supabase.
            </p>
          ) : enrollments.length === 0 ? (
            <p className="mt-5 border border-olive-200 bg-white/60 px-5 py-8 text-sm text-ink/60">
              Aucun participant n&apos;est inscrit à vos formations pour le moment.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto border-y border-olive-200">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-olive-200 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/55">
                    <th className="px-3 py-3">Participant</th>
                    <th className="px-3 py-3">Formation</th>
                    <th className="px-3 py-3">Paiement</th>
                    <th className="px-3 py-3">Progression</th>
                    <th className="px-3 py-3">Inscription</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((enrollment) => {
                    const participant = [enrollment.eleve_prenom, enrollment.eleve_nom].filter(Boolean).join(" ") || "Participant";
                    const progress = Math.min(100, Math.max(0, Number(enrollment.progression) || 0));
                    return (
                      <tr key={`${enrollment.formation_id}-${enrollment.eleve_id}`} className="border-b border-olive-100 last:border-0">
                        <td className="px-3 py-4">
                          <p className="text-sm font-semibold text-olive-800">{participant}</p>
                          <a href={`mailto:${enrollment.eleve_email}`} className="mt-1 block text-xs text-ink/55 hover:text-gold-600">{enrollment.eleve_email}</a>
                        </td>
                        <td className="px-3 py-4 text-sm text-ink/70">{enrollment.formation_titre}</td>
                        <td className="px-3 py-4">
                          <span className={`text-xs font-semibold ${enrollment.statut_paiement === "reussi" ? "text-olive-700" : "text-gold-700"}`}>
                            {enrollment.statut_paiement === "reussi" ? "Validé" : enrollment.statut_paiement === "en_attente" ? "En attente" : enrollment.statut_paiement}
                          </span>
                        </td>
                        <td className="px-3 py-4">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-24 bg-olive-100"><div className="h-full bg-gold-500" style={{ width: `${progress}%` }} /></div>
                            <span className="text-xs text-ink/65">{Math.round(progress)}%</span>
                          </div>
                        </td>
                        <td className="px-3 py-4 text-xs text-ink/55">{new Date(enrollment.inscription_date).toLocaleDateString("fr-FR")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
