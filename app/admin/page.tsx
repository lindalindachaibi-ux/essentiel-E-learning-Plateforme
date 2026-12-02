import Link from "next/link";
import { redirect } from "next/navigation";
import AdminSidebar from "../../components/AdminSidebar";
import LogoutButton from "../eleve/LogoutButton";
import { createClient } from "../../lib/supabase/server";
import FormationsManager from "../formateur/FormationsManager";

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
};

type Enrollment = {
  id: string;
  eleve_id: string;
  formation_id: string;
  statut_paiement: string;
  progression: number;
  created_at: string;
  profiles: {
    prenom: string | null;
    nom: string | null;
    email: string;
  }[] | {
    prenom: string | null;
    nom: string | null;
    email: string;
  } | null;
  formations: { titre: string }[] | { titre: string } | null;
};

type QuizScore = {
  formation_id: string;
  eleve_id: string;
  score_moyen: number;
  nombre_tentatives: number;
};

function getProgress(value: number) {
  return Math.min(100, Math.max(0, Number(value) || 0));
}

function getRelation<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/admin");

  const [
    { data: profile },
    { data: formationsData, error: formationsError },
    { data: enrollmentData, error: enrollmentsError },
    { data: quizScoreData, error: quizScoresError },
  ] = await Promise.all([
    supabase.from("profiles").select("prenom, nom, role").eq("id", user.id).single(),
    supabase
      .from("formations")
      .select("id, titre, slug, description, programme, prix, image_url, mode, score_passage, is_published")
      .order("created_at", { ascending: false }),
    supabase
      .from("inscriptions")
      .select(
        "id, eleve_id, formation_id, statut_paiement, progression, created_at, profiles(prenom, nom, email), formations(titre)"
      )
      .order("created_at", { ascending: false }),
    supabase.rpc("admin_dashboard_quiz_scores"),
  ]);

  if (profile?.role !== "admin") redirect("/");

  const formations = (formationsData ?? []) as Formation[];
  const enrollments = (enrollmentData ?? []) as Enrollment[];
  const quizScores = (quizScoreData ?? []) as QuizScore[];
  const quizScoresByEnrollment = new Map(
    quizScores.map((score) => [`${score.formation_id}-${score.eleve_id}`, score])
  );
  const uniqueStudentCount = new Set(enrollments.map((enrollment) => enrollment.eleve_id)).size;
  const paidEnrollmentCount = enrollments.filter(
    (enrollment) => enrollment.statut_paiement === "reussi"
  ).length;
  const quizAttemptCount = quizScores.reduce(
    (total, score) => total + Number(score.nombre_tentatives || 0),
    0
  );
  const averageProgress = enrollments.length
    ? Math.round(
        enrollments.reduce((total, enrollment) => total + getProgress(enrollment.progression), 0) /
          enrollments.length
      )
    : 0;
  const scoresWithAttempts = quizScores.filter((score) => Number(score.nombre_tentatives) > 0);
  const averageQuizScore = scoresWithAttempts.length
    ? Math.round(
        scoresWithAttempts.reduce((total, score) => total + Number(score.score_moyen), 0) /
          scoresWithAttempts.length
      )
    : null;
  const displayName =
    profile.prenom || profile.nom || user.email?.split("@")[0] || "Admin";

  return (
    <main className="min-h-screen bg-beige-100 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-[1440px]">
        <header className="flex flex-col justify-between gap-5 border-b border-olive-200 pb-6 sm:flex-row sm:items-center">
          <div>
            <Link href="/" className="font-serif text-2xl font-semibold text-olive-700">
              Essenti<span className="text-gold-600">&apos;</span>Elle
            </Link>
            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">
              Tableau de bord · Administration
            </p>
            <h1 className="mt-1 text-4xl text-olive-800">Bonjour {displayName}</h1>
          </div>
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="text-xs font-semibold uppercase tracking-[0.12em] text-olive-700 hover:text-gold-600"
            >
              Voir le site
            </Link>
            <LogoutButton />
          </div>
        </header>

        <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-[230px_minmax(0,1fr)]">
          <AdminSidebar />

          <div className="min-w-0">
            <section id="apercu" aria-labelledby="overview-title" className="scroll-mt-8">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-600">
                    Vue d&apos;ensemble
                  </p>
                  <h2 id="overview-title" className="mt-1 text-3xl text-olive-800">
                    Activité de la plateforme
                  </h2>
                </div>
                <p className="text-xs text-ink/50">
                  Mis à jour le {new Date().toLocaleDateString("fr-FR")}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <article className="rounded-xl border border-olive-200 bg-white/90 p-5 shadow-sm transition-shadow hover:shadow-md">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/50">
                    Formations
                  </p>
                  <p className="mt-3 text-3xl text-olive-800">{formations.length}</p>
                  <p className="mt-1 text-xs text-ink/55">
                    <span className="font-semibold text-emerald-700">
                      {formations.filter((formation) => formation.is_published).length} publiées
                    </span>
                    {" · "}
                    {formations.filter((formation) => !formation.is_published).length} brouillons
                  </p>
                </article>
                <article className="rounded-xl border border-olive-200 bg-white/90 p-5 shadow-sm transition-shadow hover:shadow-md">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/50">
                    Élèves inscrits
                  </p>
                  <p className="mt-3 text-3xl text-olive-800">{uniqueStudentCount}</p>
                  <p className="mt-1 text-xs text-ink/55">
                    <span className="font-semibold text-emerald-700">{paidEnrollmentCount} accès validés</span>
                  </p>
                </article>
                <article className="rounded-xl border border-olive-200 bg-white/90 p-5 shadow-sm transition-shadow hover:shadow-md">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/50">
                    Progression moyenne
                  </p>
                  <p className="mt-3 text-3xl text-olive-800">{averageProgress}%</p>
                  <div
                    className="mt-3 h-2 overflow-hidden rounded-full bg-olive-100"
                    role="progressbar"
                    aria-label="Progression moyenne des inscriptions"
                    aria-valuenow={averageProgress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-olive-500 to-emerald-500 transition-[width]"
                      style={{ width: `${averageProgress}%` }}
                    />
                  </div>
                </article>
                <article className="rounded-xl border border-olive-200 bg-white/90 p-5 shadow-sm transition-shadow hover:shadow-md">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/50">
                    Score moyen aux quiz
                  </p>
                  <p className="mt-3 text-3xl text-olive-800">
                    {averageQuizScore === null ? "—" : `${averageQuizScore}%`}
                  </p>
                  <p className="mt-1 text-xs text-ink/55">
                    {quizAttemptCount} tentative{quizAttemptCount === 1 ? "" : "s"} enregistrée
                    {quizAttemptCount === 1 ? "" : "s"}
                  </p>
                </article>
              </div>
            </section>

            {(formationsError || enrollmentsError) && (
              <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                Certaines données du tableau de bord n&apos;ont pas pu être chargées. Vérifiez les
                droits d&apos;accès Supabase puis actualisez la page.
              </p>
            )}
            {quizScoresError && (
              <p role="alert" className="mt-3 border border-gold-300 bg-white px-4 py-3 text-sm text-ink/70">
                Pour afficher les scores, exécutez la fonction SQL du fichier{" "}
                <code className="font-semibold">migration-admin-dashboard.sql</code> dans Supabase.
                Elle utilise les tables de quiz existantes et n&apos;en crée aucune.
              </p>
            )}
            <section id="eleves" aria-labelledby="students-title" className="mt-10 scroll-mt-8">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-600">
                    Suivi pédagogique
                  </p>
                  <h2 id="students-title" className="mt-1 text-3xl text-olive-800">
                    Élèves inscrits
                  </h2>
                </div>
                <span className="text-xs text-ink/50">
                  {enrollments.length} inscription{enrollments.length === 1 ? "" : "s"}
                </span>
              </div>

              {enrollments.length === 0 ? (
                <p className="border border-olive-200 bg-white/70 px-5 py-8 text-sm text-ink/60">
                  {enrollmentsError
                    ? "La liste des élèves n’est pas disponible pour le moment."
                    : "Aucun élève n’est inscrit pour le moment."}
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-olive-200 bg-white/90 shadow-sm">
                  <table className="w-full min-w-[840px] border-collapse text-left">
                    <thead className="bg-olive-50/80">
                      <tr className="border-b border-olive-200 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink/55">
                        <th className="px-4 py-3">Élève</th>
                        <th className="px-4 py-3">Formation</th>
                        <th className="px-4 py-3">Progression</th>
                        <th className="px-4 py-3">Score moyen</th>
                        <th className="px-4 py-3">Paiement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enrollments.map((enrollment) => {
                        const studentProfile = getRelation(enrollment.profiles);
                        const formation = getRelation(enrollment.formations);
                        const student =
                          [studentProfile?.prenom, studentProfile?.nom]
                            .filter(Boolean)
                            .join(" ") || "Élève";
                        const progress = getProgress(enrollment.progression);
                        const quizScore = quizScoresByEnrollment.get(
                          `${enrollment.formation_id}-${enrollment.eleve_id}`
                        );
                        const paid = enrollment.statut_paiement === "reussi";

                        return (
                          <tr
                            key={enrollment.id}
                            className="border-b border-olive-100 transition-colors last:border-0 hover:bg-olive-50/40"
                          >
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <span
                                  aria-hidden="true"
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-olive-100 text-xs font-semibold uppercase text-olive-700"
                                >
                                  {student
                                    .split(/\s+/)
                                    .slice(0, 2)
                                    .map((part) => part[0])
                                    .join("")}
                                </span>
                                <div>
                                  <p className="text-sm font-semibold text-olive-800">{student}</p>
                                  <a
                                    href={`mailto:${studentProfile?.email ?? ""}`}
                                    className="mt-1 block text-xs text-ink/55 hover:text-gold-600"
                                  >
                                    {studentProfile?.email || "Adresse e-mail indisponible"}
                                  </a>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-sm text-ink/70">
                              <span className="font-medium text-olive-800">
                                {formation?.titre || "Formation"}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                <div
                                  className="h-2 w-20 overflow-hidden rounded-full bg-olive-100"
                                  role="progressbar"
                                  aria-label={`Progression de ${student}`}
                                  aria-valuenow={Math.round(progress)}
                                  aria-valuemin={0}
                                  aria-valuemax={100}
                                >
                                  <div
                                    className={`h-full rounded-full ${
                                      progress >= 100 ? "bg-emerald-500" : "bg-gold-500"
                                    }`}
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                                <span className="text-xs font-medium text-ink/65">
                                  {Math.round(progress)}%
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <p className="text-sm font-semibold text-olive-800">
                                {quizScore ? `${Math.round(Number(quizScore.score_moyen))}%` : "—"}
                              </p>
                              <p className="mt-1 text-[10px] text-ink/50">
                                {quizScore
                                  ? `${quizScore.nombre_tentatives} tentative${Number(quizScore.nombre_tentatives) > 1 ? "s" : ""}`
                                  : "Aucun quiz passé"}
                              </p>
                            </td>
                            <td className="px-4 py-4">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                  paid
                                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200"
                                    : "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200"
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    paid ? "bg-emerald-500" : "bg-red-500"
                                  }`}
                                />
                                {paid ? "Validé" : "Non validé"}
                              </span>
                              <p className="mt-1 text-[10px] text-ink/45">
                                {formatDate(enrollment.created_at)}
                              </p>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section id="formations" className="mt-12 scroll-mt-8">
              <FormationsManager
                formations={formations}
                title="Toutes les formations"
                eyebrow="Gestion du catalogue"
              />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
