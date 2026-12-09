import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../../lib/supabase/server";
import CourseContentViewer from "./CourseContentViewer";
import Quiz from "./Quiz";
import LessonProgressButton from "./LessonProgressButton";
import LessonContent from "../../../../components/LessonContent";
import { signMedia, signMediaUrl } from "../../../../lib/media/sign";

type QuizOption = {
  id: string;
  libelle: string;
  position: number;
};

type QuizQuestion = {
  id: string;
  question: string;
  type: "unique" | "multiple";
  position: number;
  quiz_options: QuizOption[];
};

type DiagramField = {
  id: string;
  libelle: string;
  reponse: string;
  x: number;
  y: number;
};

type ExerciseStatement = {
  id: string;
  texte: string;
  reponse: string | string[] | number;
};

type CourseQuiz = {
  id: string;
  titre: string;
  score_passage: number;
  quiz_questions: QuizQuestion[];
  exercice_image_url: string | null;
  exercice_champs: DiagramField[];
  exercice_type: "schema" | "affirmations" | "ordre" | "association" | "redaction" | "choix_multiple";
  exercice_consigne: string;
  exercice_items: ExerciseStatement[];
};

type CourseModule = {
  id: string;
  source_module_id: string | null;
  position: number;
  module_quizzes: CourseQuiz | CourseQuiz[] | null;
};

type QuizGroup = {
  moduleId: string | null;
  modulePosition: number;
  quizzes: CourseQuiz[];
};

type Lesson = {
  id: string;
  titre: string;
  description: string | null;
  position: number;
  contenu: string | null;
  image_url: string | null;
  video_url: string | null;
  audio_url: string | null;
  pdf_url: string | null;
  duree_minutes: number | null;
};

type Chapter = {
  id: string;
  titre: string;
  description: string | null;
  image_url: string | null;
  video_url: string | null;
  audio_url: string | null;
  position: number;
  lecons: Lesson[];
};

type Module = {
  id: string;
  titre: string;
  description: string | null;
  image_url: string | null;
  video_url: string | null;
  audio_url: string | null;
  position: number;
  chapitres: Chapter[];
};

export default async function EleveFormationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // Next 15 : params est une Promise, et le slug arrive encodé (ex. "Massage%20Lymphatique")
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const safeSlug = encodeURIComponent(slug);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=/eleve/formations/${safeSlug}`);

  const { data: formation } = await supabase
    .from("formations")
    .select("id, titre, description, image_url, mode, programme")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (!formation) notFound();
  formation.image_url = await signMediaUrl(formation.image_url);

  const { data: inscription } = await supabase
    .from("inscriptions")
    .select("id, statut_paiement, progression")
    .eq("eleve_id", user.id)
    .eq("formation_id", formation.id)
    .maybeSingle();

  if (!inscription) {
    redirect(`/formations/${safeSlug}/inscription`);
  }

  if (inscription.statut_paiement !== "reussi") {
    redirect(`/eleve/formations/${safeSlug}/paiement`);
  }

  const { data: certificate } = await supabase
    .from("certificats")
    .select("id, numero, delivre_le")
    .eq("inscription_id", inscription.id)
    .maybeSingle();

  const [
    { data: modulesData },
    { data: quizData, error: courseError },
    { data: lessonProgress },
  ] = await Promise.all([
    supabase
      .from("modules")
      .select(
        "id, titre, description, image_url, video_url, audio_url, position, chapitres(id, titre, description, image_url, video_url, audio_url, position, lecons(id, titre, description, contenu, image_url, video_url, audio_url, pdf_url, duree_minutes, position))"
      )
      .eq("formation_id", formation.id)
      .order("position"),
    supabase.rpc("get_student_module_quizzes", {
      p_formation_id: formation.id,
    }),
    supabase
      .from("lesson_progress")
      .select("lecon_id")
      .eq("eleve_id", user.id)
      .eq("formation_id", formation.id),
  ]);
  if (courseError) {
    console.error("Erreur de chargement des quiz élève:", courseError.message, courseError.code);
  }

  const modules = await Promise.all(
    ((modulesData ?? []) as unknown as Module[]).map(async (m) => ({
      ...(await signMedia(m)),
      chapitres: await Promise.all(
        (m.chapitres ?? []).map(async (c) => ({
          ...(await signMedia(c)),
          lecons: await Promise.all((c.lecons ?? []).map((l) => signMedia(l))),
        }))
      ),
    }))
  );
  const completedLessonIds = new Set((lessonProgress ?? []).map((item) => item.lecon_id));
  const orderedModules = [...modules].sort((a, b) => a.position - b.position);
  const lessonNavigation = orderedModules.flatMap((module) =>
    [...(module.chapitres || [])]
      .sort((a, b) => a.position - b.position)
      .flatMap((chapter) =>
        [...(chapter.lecons || [])]
          .sort((a, b) => a.position - b.position)
          .map((lesson) => ({ lesson, module, chapter }))
      )
  );
  const quizGroups = (quizData ?? []) as unknown as QuizGroup[];
  const quizIds = quizGroups.flatMap((group) => group.quizzes.map((quiz) => quiz.id));
  const exerciseByQuizId = new Map<string, {
    exercice_image_url: string | null;
    exercice_champs: DiagramField[];
    exercice_type: "schema" | "affirmations" | "ordre" | "association" | "redaction" | "choix_multiple";
    exercice_consigne: string;
    exercice_items: ExerciseStatement[];
  }>();
  if (quizIds.length > 0) {
    const { data: exerciseData } = await supabase
      .from("module_quizzes")
      .select("id, exercice_image_url, exercice_champs, exercice_type, exercice_consigne, exercice_items")
      .in("id", quizIds);
    for (const exercise of exerciseData ?? []) {
      exerciseByQuizId.set(exercise.id, {
        exercice_image_url: await signMediaUrl(exercise.exercice_image_url),
        exercice_champs: (exercise.exercice_champs ?? []) as DiagramField[],
        exercice_type: exercise.exercice_type ?? "schema",
        exercice_consigne: exercise.exercice_consigne ?? "",
        exercice_items: (exercise.exercice_items ?? []) as ExerciseStatement[],
      });
    }
  }
  const quizGroupsWithExercises = quizGroups.map((group) => ({
    ...group,
    quizzes: group.quizzes.map((quiz) => ({
      ...quiz,
      exercice_image_url: exerciseByQuizId.get(quiz.id)?.exercice_image_url ?? null,
      exercice_champs: exerciseByQuizId.get(quiz.id)?.exercice_champs ?? [],
      exercice_type: exerciseByQuizId.get(quiz.id)?.exercice_type ?? "schema",
      exercice_consigne: exerciseByQuizId.get(quiz.id)?.exercice_consigne ?? "",
      exercice_items: exerciseByQuizId.get(quiz.id)?.exercice_items ?? [],
    })),
  }));
  const quizzesByChapter = new Map(quizGroupsWithExercises.map((group) => [group.modulePosition, group.quizzes]));

  return (
    <main className="min-h-screen bg-[#e7e9df] px-5 py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/eleve" className="text-xs font-semibold uppercase tracking-[0.16em] text-olive-800 hover:text-gold-700">
          ← Retour à mon espace
        </Link>

        <section className="mt-8 overflow-hidden border border-olive-300/70 bg-[#fffdf8] shadow-[0_18px_50px_rgba(48,53,43,0.12)]">
          {formation.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={formation.image_url} alt={formation.titre} className="max-h-80 w-full object-cover" />
          )}
          <div className="p-7 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.15em]">
              <span className="text-gold-600">{formation.mode || "En ligne"}</span>
              <span className="inline-flex items-center gap-2 text-olive-700"><span className="h-2 w-2 rounded-full bg-gold-500" /> Accès actif</span>
            </div>
            <h1 className="mt-4 text-4xl text-olive-900 md:text-5xl">{formation.titre}</h1>
            <p className="mt-5 max-w-3xl text-sm leading-7 text-ink/65">
              {formation.description || "Votre parcours de formation Essenti’Elle."}
            </p>

            <div className="mt-8 max-w-2xl">
              <div className="mb-2 flex justify-between text-xs font-semibold text-ink/60">
                <span>Votre progression</span>
                <span className="text-olive-800">{Math.round(inscription.progression || 0)} % terminé</span>
              </div>
              <div className="h-2 bg-olive-200">
                <div
                  className="h-full bg-gold-500"
                  style={{ width: `${Math.min(100, Math.max(0, inscription.progression || 0))}%` }}
                />
              </div>
            </div>

            {certificate ? (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-l-2 border-gold-500 bg-gold-50/70 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-olive-900">Votre certificat est prêt</p>
                  <p className="mt-1 text-xs text-ink/60">{certificate.numero} · délivré le {certificate.delivre_le}</p>
                </div>
                <a
                  href={`/api/certificats/${slug}`}
                  download
                  className="inline-flex bg-olive-700 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-gold-600"
                >
                  Télécharger le certificat
                </a>
              </div>
            ) : Number(inscription.progression) >= 80 && Number(inscription.progression) <= 100 ? (
              <p role="status" className="mt-6 border-l-2 border-gold-500 bg-gold-50/70 px-4 py-3 text-sm text-ink/70">
                Votre progression atteint le seuil de 80 %. Le certificat sera disponible après vérification de votre nom et du domaine de la formation.
              </p>
            ) : null}

            {formation.programme && (
              <div className="mt-10 border-t border-olive-200 pt-7">
                <h2 className="text-2xl text-olive-800">Programme</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink/65">{formation.programme}</p>
              </div>
            )}
          </div>
        </section>

        <CourseContentViewer
          formationId={formation.id}
          modules={orderedModules}
          completedLessonIds={[...completedLessonIds]}
          quizGroups={quizGroupsWithExercises}
        />
        {courseError && (
          <p role="status" className="mt-4 border border-gold-300 bg-white/80 px-4 py-3 text-sm text-ink/70">
            Les quiz ne sont pas disponibles pour le moment. La configuration Supabase des quiz doit être vérifiée par l’administration.
            {process.env.NODE_ENV === "development" && <span className="mt-2 block break-words font-mono text-xs">{courseError.message}</span>}
          </p>
        )}

        {false && <section className="hidden">
          <aside className="border border-olive-300/70 bg-[#f9f8f0] p-5 shadow-[0_12px_30px_rgba(48,53,43,0.06)] lg:sticky lg:top-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">Dans ce cours</p>
            <h2 className="mt-2 text-xl text-olive-800">Programme</h2>
            <div className="mt-5 space-y-3">
              {modules.map((module) => (
                <a key={module.id} href={`#module-${module.id}`} className="block border-l-2 border-olive-300 py-1 pl-3 text-sm leading-5 text-ink/70 transition-colors hover:border-gold-600 hover:text-olive-900">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-600">Module {module.position}</span>
                  <span className="mt-1 block">{module.titre}</span>
                  <span className="mt-1 block text-xs text-ink/45">{module.chapitres?.length || 0} chapitres</span>
                </a>
              ))}
            </div>
            <div className="mt-6 border-t border-olive-100 pt-5 text-xs leading-5 text-ink/55">
              <p className="font-semibold text-olive-800">Votre accès</p>
              <p className="mt-1">Cours, supports et ressources disponibles à votre rythme.</p>
            </div>
          </aside>

          <div>
            <div className="flex flex-col justify-between gap-3 border-b border-olive-200 pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Votre parcours</p>
                <h2 className="mt-2 text-3xl text-olive-900">Modules, chapitres et leçons</h2>
              </div>
              <span className="text-xs uppercase tracking-[0.15em] text-ink/50">{modules.length} modules</span>
            </div>

            {modules.length === 0 ? (
              <p className="mt-6 border border-olive-200 bg-white/80 px-6 py-8 text-sm leading-6 text-ink/60">
                Le contenu de cette formation sera bientôt disponible.
              </p>
            ) : (
              <div className="mt-6 space-y-5">
                {orderedModules.map((module) => (
                  <article
                    id={`module-${module.id}`}
                    key={module.id}
                    className="scroll-mt-6 border border-olive-300/70 bg-[#fffdf8] p-6 shadow-[0_10px_30px_rgba(48,53,43,0.07)] transition-shadow hover:shadow-[0_16px_38px_rgba(48,53,43,0.12)] md:p-8"
                  >
                    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(240px,0.7fr)] md:items-center">
                      <div className="flex gap-4">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-olive-900 font-serif text-xl text-[#f0d18d]">{module.position}</span>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Module {module.position}</p>
                          <h3 className="mt-1 font-serif text-3xl font-bold text-olive-900">{module.titre}</h3>
                          {module.description && <p className="mt-2 max-w-3xl text-sm leading-7 text-ink/60">{module.description}</p>}
                        </div>
                      </div>
                      {module.image_url && <img src={module.image_url} alt={module.titre} className="max-h-56 w-full object-contain" />}
                    </div>
                    {(module.image_url || module.video_url || module.audio_url) && (
                      <div className="mt-5 grid gap-4 md:grid-cols-2">
                        {module.video_url && <video src={module.video_url} controls className="max-h-80 w-full md:col-span-2" />}
                        {module.audio_url && <audio src={module.audio_url} controls className="w-full md:col-span-2" />}
                      </div>
                    )}

                    <div className="mt-7 space-y-4">
                      {[...(module.chapitres || [])].sort((a, b) => a.position - b.position).map((chapter) => (
                        <section key={chapter.id} className="border border-olive-200 bg-[#f2f3eb] p-5">
                          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.65fr)] md:items-center">
                            <div className="flex items-start gap-3">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#ead6a6] text-xs font-semibold text-olive-900">{chapter.position}</span>
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gold-600">Chapitre {chapter.position}</p>
                                <h4 className="mt-1 font-serif text-2xl font-bold text-olive-900">{chapter.titre}</h4>
                                {chapter.description && <p className="mt-1 text-sm leading-7 text-ink/60">{chapter.description}</p>}
                              </div>
                            </div>
                            {chapter.image_url && <img src={chapter.image_url} alt={chapter.titre} className="max-h-48 w-full object-contain" />}
                          </div>
                          {(chapter.image_url || chapter.video_url || chapter.audio_url) && (
                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                              {chapter.video_url && <video src={chapter.video_url} controls className="max-h-72 w-full md:col-span-2" />}
                              {chapter.audio_url && <audio src={chapter.audio_url} controls className="w-full md:col-span-2" />}
                            </div>
                          )}
                          <div className="mt-4 space-y-3">
                            {[...(chapter.lecons || [])].sort((a, b) => a.position - b.position).map((lesson) => {
                              const currentLessonIndex = lessonNavigation.findIndex((item) => item.lesson.id === lesson.id);
                              const previousLesson = currentLessonIndex > 0 ? lessonNavigation[currentLessonIndex - 1] : null;
                              const nextLesson = currentLessonIndex >= 0 && currentLessonIndex < lessonNavigation.length - 1 ? lessonNavigation[currentLessonIndex + 1] : null;

                              return (
                              <article id={`lesson-${lesson.id}`} key={lesson.id} className="group scroll-mt-8 border border-olive-200 bg-[#fffdf8] p-5 transition-colors hover:border-gold-500 md:p-6">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                  <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Leçon {lesson.position}</p>
                                    <h5 className="mt-1 font-serif text-2xl font-bold leading-tight text-olive-900">{lesson.titre}</h5>
                                    {lesson.description && <p className="mt-2 max-w-3xl text-sm leading-6 text-ink/60">{lesson.description}</p>}
                                  </div>
                                  {lesson.duree_minutes && <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-600">{lesson.duree_minutes} min</span>}
                                </div>
                                <div className={`mt-5 grid gap-6 ${lesson.image_url ? "md:grid-cols-[minmax(0,1fr)_minmax(240px,0.75fr)] md:items-start" : "grid-cols-1"}`}>
                                  {lesson.contenu && (
                                    <div className="border-l-2 border-gold-500 bg-[#f7f6ef] px-5 py-5 md:px-6 md:py-6">
                                      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-olive-700">Contenu de la leçon</p>
                                      <LessonContent content={lesson.contenu} className="max-w-3xl text-[15px] leading-8 text-black" />
                                    </div>
                                  )}
                                  {lesson.image_url && <img src={lesson.image_url} alt={lesson.titre} className="max-h-72 w-full object-contain" />}
                                </div>
                                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-olive-100 pt-4">
                                  <LessonProgressButton
                                    formationId={formation.id}
                                    lessonId={lesson.id}
                                    completed={completedLessonIds.has(lesson.id)}
                                  />
                                  {lesson.video_url && <a href={lesson.video_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-2 border-olive-700 bg-olive-700 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:border-gold-600 hover:bg-gold-600">Vidéo ↗</a>}
                                  {lesson.audio_url && <a href={lesson.audio_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-2 border-gold-600 bg-gold-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-olive-900 transition-colors hover:bg-gold-200">Audio ↗</a>}
                                  {lesson.pdf_url && <a href={lesson.pdf_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-2 border-olive-300 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-olive-800 transition-colors hover:border-gold-600 hover:text-gold-700">PDF ↗</a>}
                                </div>
                                <nav aria-label={`Navigation de la leçon ${lesson.titre}`} className="mt-5 grid gap-3 border-t border-olive-100 pt-4 sm:grid-cols-2">
                                  {previousLesson ? (
                                    <a href={`#lesson-${previousLesson.lesson.id}`} className="border border-olive-200 px-4 py-3 text-left transition-colors hover:border-gold-500 hover:bg-gold-50">
                                      <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-gold-600">← Précédent</span>
                                      <span className="mt-1 block text-sm font-bold text-olive-800">{previousLesson.lesson.titre}</span>
                                      <span className="mt-1 block text-[10px] text-ink/50">Module {previousLesson.module.position} · Chapitre {previousLesson.chapter.position}</span>
                                    </a>
                                  ) : <span />}
                                  {nextLesson && (
                                    <a href={`#lesson-${nextLesson.lesson.id}`} className="border border-olive-700 bg-olive-700 px-4 py-3 text-right transition-colors hover:border-gold-600 hover:bg-gold-600">
                                      <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#f0d18d]">Suivant →</span>
                                      <span className="mt-1 block text-sm font-bold text-white">{nextLesson.lesson.titre}</span>
                                      <span className="mt-1 block text-[10px] text-white/70">Module {nextLesson.module.position} · Chapitre {nextLesson.chapter.position}</span>
                                    </a>
                                  )}
                                </nav>
                              </article>
                              );
                            })}
                          </div>
                          {(quizzesByChapter.get(chapter.position) ?? []).map((quiz) => (
                            <Quiz
                              key={quiz.id}
                              quizId={quiz.id}
                              titre={quiz.titre}
                              scorePassage={quiz.score_passage}
                              exerciseImageUrl={quiz.exercice_image_url}
                              exerciseFields={quiz.exercice_champs}
                              exerciseType={quiz.exercice_type}
                              exerciseInstruction={quiz.exercice_consigne}
                              exerciseStatements={quiz.exercice_items}
                              exerciseChoiceData={quiz.exercice_champs}
                              questions={[...quiz.quiz_questions]
                                .sort((a, b) => a.position - b.position)
                                .map((question) => ({
                                  ...question,
                                  quiz_options: [...question.quiz_options].sort((a, b) => a.position - b.position),
                                }))}
                            />
                          ))}
                        </section>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>}
      </div>
    </main>
  );
}