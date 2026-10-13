"use client";

import { useEffect, useState } from "react";
import Quiz from "./Quiz";
import LessonProgressButton from "./LessonProgressButton";
import LessonContent from "../../../../components/LessonContent";
import DownloadImageButton from "./DownloadImageButton";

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

type LessonItem = {
  lesson: Lesson;
  module: Module;
  chapter: Chapter;
};

type QuizGroup = {
  moduleId: string | null;
  modulePosition: number;
  quizzes: CourseQuiz[];
};

export default function CourseContentViewer({
  formationId,
  modules,
  completedLessonIds,
  quizGroups,
}: {
  formationId: string;
  modules: Module[];
  completedLessonIds: string[];
  quizGroups: QuizGroup[];
}) {
  const lessonNavigation = [...modules]
    .sort((a, b) => a.position - b.position)
    .flatMap((module) =>
      [...(module.chapitres || [])]
        .sort((a, b) => a.position - b.position)
        .flatMap((chapter) =>
          [...(chapter.lecons || [])]
            .sort((a, b) => a.position - b.position)
            .map((lesson) => ({ lesson, module, chapter }))
        )
    );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pendingQuizId, setPendingQuizId] = useState<string | null>(null);
  const [completionOverrides, setCompletionOverrides] = useState<Record<string, boolean>>({});
  const [expandedChapterLists, setExpandedChapterLists] = useState<Record<string, boolean>>({});
  const current = lessonNavigation[currentIndex];
  const completedIds = new Set(completedLessonIds);
  Object.entries(completionOverrides).forEach(([lessonId, completed]) => {
    if (completed) completedIds.add(lessonId);
    else completedIds.delete(lessonId);
  });

  useEffect(() => {
    if (!pendingQuizId) return;
    document.getElementById(`quiz-${pendingQuizId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setPendingQuizId(null);
  }, [currentIndex, pendingQuizId]);

  if (!current) {
    return (
      <p className="mt-6 border border-olive-200 bg-white/80 px-6 py-8 text-sm leading-6 text-black">
        Le contenu de cette formation sera bientôt disponible.
      </p>
    );
  }

  const previousLesson = lessonNavigation[currentIndex - 1];
  const nextLesson = lessonNavigation[currentIndex + 1];
  const currentModuleLessonIndices = lessonNavigation.flatMap((item, index) =>
    item.module.id === current.module.id ? [index] : []
  );
  const allCurrentModuleLessonsCompleted = currentModuleLessonIndices.every((index) =>
    completedIds.has(lessonNavigation[index].lesson.id)
  );
  const isLastLessonOfModule = currentModuleLessonIndices[currentModuleLessonIndices.length - 1] === currentIndex;
  const chapterQuizzes = quizGroups.find((group) => group.moduleId === current.module.id)
    ?.quizzes
    ?? quizGroups.find((group) => group.modulePosition === current.module.position)?.quizzes
    ?? [];
  const { lesson, module, chapter } = current;

  function goToLesson(index: number) {
    const target = lessonNavigation[index];
    if (target) {
      const firstChapter = [...(target.module.chapitres || [])].sort((a, b) => a.position - b.position)[0];
      if (firstChapter && target.chapter.id !== firstChapter.id) {
        setExpandedChapterLists((expanded) => ({ ...expanded, [target.module.id]: true }));
      }
    }
    setCurrentIndex(index);
    window.requestAnimationFrame(() => {
      document.getElementById("course-lesson-content")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function goToQuiz(moduleId: string, quizId: string) {
    const lastModuleLessonIndex = lessonNavigation.reduce((lastIndex, item, index) =>
      item.module.id === moduleId ? index : lastIndex, -1
    );
    if (lastModuleLessonIndex < 0) return;
    setCurrentIndex(lastModuleLessonIndex);
    setPendingQuizId(quizId);
  }

  function handleLessonCompletion(lessonId: string, completed: boolean) {
    setCompletionOverrides((currentOverrides) => ({ ...currentOverrides, [lessonId]: completed }));
    if (!completed) return;

    const moduleLessons = lessonNavigation.filter((item) => {
      const completedLesson = lessonNavigation.find((entry) => entry.lesson.id === lessonId);
      return completedLesson && item.module.id === completedLesson.module.id;
    });
    const allLessonsWillBeCompleted = moduleLessons.length > 0 && moduleLessons.every((item) =>
      item.lesson.id === lessonId || completedIds.has(item.lesson.id)
    );
    if (!allLessonsWillBeCompleted) return;

    const lastLesson = moduleLessons[moduleLessons.length - 1];
    const moduleQuizGroup = quizGroups.find((group) => group.moduleId === lastLesson.module.id)
      ?? quizGroups.find((group) => group.modulePosition === lastLesson.module.position);
    const quiz = moduleQuizGroup?.quizzes[0];
    if (!quiz) return;

    const lastLessonIndex = lessonNavigation.indexOf(lastLesson);
    setCurrentIndex(lastLessonIndex);
    setPendingQuizId(quiz.id);
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
      <aside className="self-start border border-olive-300/70 bg-[#f9f8f0] p-5 lg:sticky lg:top-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">Dans ce cours</p>
        <h2 className="mt-2 text-xl text-olive-800">Modules</h2>
        <nav aria-label="Modules de la formation" className="mt-4 space-y-2">
          {[...modules].sort((a, b) => a.position - b.position).map((courseModule) => {
            const moduleIndex = lessonNavigation.findIndex((item) => item.module.id === courseModule.id);
            const active = current.module.id === courseModule.id;
            const chapters = [...(courseModule.chapitres || [])].sort((a, b) => a.position - b.position);
            const chapterCount = chapters.length;
            const firstChapter = chapters[0];
            const firstChapterIndex = firstChapter
              ? lessonNavigation.findIndex((item) => item.chapter.id === firstChapter.id)
              : -1;
            const showOtherChapters = expandedChapterLists[courseModule.id] ?? false;
            const courseModuleLessonIndices = lessonNavigation.flatMap((item, index) =>
              item.module.id === courseModule.id ? [index] : []
            );
            const moduleLessonsCompleted = courseModuleLessonIndices.length > 0
              && courseModuleLessonIndices.every((index) => completedIds.has(lessonNavigation[index].lesson.id));
            const moduleQuizGroup = quizGroups.find((group) => group.moduleId === courseModule.id)
              ?? quizGroups.find((group) => group.modulePosition === courseModule.position);
            const moduleQuizzes = moduleQuizGroup?.quizzes ?? [];

            return (
              <div key={courseModule.id}>
                <button
                  type="button"
                  disabled={moduleIndex < 0}
                  onClick={() => moduleIndex >= 0 && goToLesson(moduleIndex)}
                  aria-current={active ? "step" : undefined}
                  className={`w-full border-l-2 px-2 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${active ? "border-gold-500 bg-white" : "border-olive-200 hover:border-gold-500 hover:bg-white/70"}`}
                >
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-gold-700">Module {courseModule.position}</span>
                  <span className="mt-0.5 block text-xs font-bold leading-5 text-olive-900">{courseModule.titre}</span>
                </button>
                {chapterCount > 0 && (
                  <div className="ml-3 mt-1 border-l border-olive-200 pl-2">
                    {firstChapter && (
                      <button
                        type="button"
                        aria-expanded={showOtherChapters}
                        aria-controls={`other-chapters-${courseModule.id}`}
                        aria-current={current.chapter.id === firstChapter.id ? "step" : undefined}
                        onClick={() => {
                          setExpandedChapterLists((expanded) => ({
                            ...expanded,
                            [courseModule.id]: !showOtherChapters,
                          }));
                          if (firstChapterIndex >= 0) goToLesson(firstChapterIndex);
                        }}
                        className={`flex w-full items-center justify-between gap-2 border-l-2 px-2 py-2 text-left transition-colors ${current.chapter.id === firstChapter.id ? "border-gold-500 bg-white text-olive-900" : "border-transparent text-ink/65 hover:border-olive-300 hover:bg-white/70"}`}
                      >
                        <span className="min-w-0">
                          <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-gold-700">Chapitre {firstChapter.position}</span>
                          <span className="mt-0.5 block text-xs leading-5">{firstChapter.titre}</span>
                        </span>
                        <span aria-hidden="true" className="shrink-0 text-sm text-olive-700">{showOtherChapters ? "⌃" : "⌄"}</span>
                      </button>
                    )}
                    {showOtherChapters && chapters.length > 1 && (
                      <div id={`other-chapters-${courseModule.id}`} className="ml-3 border-l border-olive-100 pl-2">
                        {chapters.slice(1).map((courseChapter) => {
                          const chapterIndex = lessonNavigation.findIndex((item) => item.chapter.id === courseChapter.id);
                          return (
                            <button
                              key={courseChapter.id}
                              type="button"
                              disabled={chapterIndex < 0}
                              onClick={() => chapterIndex >= 0 && goToLesson(chapterIndex)}
                              aria-current={current.chapter.id === courseChapter.id ? "step" : undefined}
                              className={`w-full border-l-2 px-2 py-2 text-left text-xs font-bold leading-5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${current.chapter.id === courseChapter.id ? "border-gold-500 bg-gold-50 text-olive-900" : "border-transparent text-ink/70 hover:border-olive-300 hover:bg-white/70"}`}
                            >
                              {courseChapter.titre}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
                {moduleQuizzes.map((quiz, quizIndex) => (
                  <button
                    key={quiz.id}
                    type="button"
                    disabled={!moduleLessonsCompleted}
                    onClick={() => goToQuiz(courseModule.id, quiz.id)}
                    className={`ml-3 mt-1 flex w-[calc(100%-0.75rem)] items-start gap-2 border-l-2 px-3 py-2 text-left transition-colors ${moduleLessonsCompleted ? "border-gold-400 text-olive-800 hover:bg-white" : "border-olive-200 text-ink/45"}`}
                  >
                    <span aria-hidden="true" className="mt-0.5 text-xs">{moduleLessonsCompleted ? "✓" : "•"}</span>
                    <span className="min-w-0">
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-gold-700">Quiz {quizIndex + 1}</span>
                      <span className="mt-0.5 block text-xs font-semibold leading-5">{quiz.titre}</span>
                      {!moduleLessonsCompleted && <span className="mt-0.5 block text-[10px] leading-4 text-ink/45">Terminez les leçons du module pour y accéder</span>}
                    </span>
                  </button>
                ))}
              </div>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-olive-200 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Votre parcours</p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-olive-900">Contenu de la formation</h2>
        </div>
        <span className="text-xs font-semibold uppercase tracking-[0.15em] text-ink/50">
          Leçon {currentIndex + 1} / {lessonNavigation.length}
        </span>
      </div>

      <article id="course-lesson-content" className="scroll-mt-6 border border-olive-300/70 border-t-4 border-t-gold-500 bg-[#fffdf8] p-5 shadow-[0_10px_30px_rgba(48,53,43,0.07)] md:p-8">
        <div className="border-b border-olive-200 pb-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-bold uppercase tracking-[0.16em] text-olive-700">
                <span className="bg-sage/60 px-2 py-1">Module {module.position}</span>
                <span aria-hidden="true" className="text-gold-600">/</span>
                <span>Chapitre {chapter.position}</span>
                <span aria-hidden="true" className="text-gold-600">/</span>
                <span className="text-gold-700">Leçon {lesson.position}</span>
              </p>
              <h3 className="mt-3 max-w-3xl font-serif text-3xl font-bold leading-tight text-olive-900 md:text-4xl">{lesson.titre}</h3>
              {lesson.description && <p className="mt-3 max-w-3xl text-sm leading-7 text-ink/65 md:text-base">{lesson.description}</p>}
            </div>
            {lesson.duree_minutes && <span className="inline-flex shrink-0 items-center border border-olive-200 bg-sage/30 px-3 py-2 text-xs font-semibold text-olive-800">{lesson.duree_minutes} min de lecture</span>}
          </div>
        </div>

        {(module.titre || chapter.titre) && (
          <div className="mt-5 grid gap-4 border-l-2 border-olive-300 bg-[#f7f6ef] px-5 py-4 md:grid-cols-2 md:px-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold-600">Module actuel</p>
              <p className="mt-1 font-serif text-xl font-bold text-olive-900">{module.titre}</p>
              {module.description && <p className="mt-1 text-sm leading-6 text-ink/60">{module.description}</p>}
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold-600">Chapitre actuel</p>
              <p className="mt-1 font-serif text-xl font-bold text-olive-900">{chapter.titre}</p>
              {chapter.description && <p className="mt-1 text-sm leading-6 text-ink/60">{chapter.description}</p>}
            </div>
          </div>
        )}

        {lesson.video_url && (
          <div className="mt-6 border-l-2 border-gold-500 bg-[#f7f6ef] px-5 py-5 md:px-6 md:py-6">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-olive-700">Vidéo de la leçon</p>
            <video src={lesson.video_url} controls playsInline className="aspect-video w-full bg-black" />
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-olive-100 pt-4">
          <LessonProgressButton
            formationId={formationId}
            lessonId={lesson.id}
            completed={completedIds.has(lesson.id)}
            onCompletionChange={(completed) => handleLessonCompletion(lesson.id, completed)}
          />
          {lesson.audio_url && <a href={lesson.audio_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-2 border-gold-600 bg-gold-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-olive-900 transition-colors hover:bg-gold-200">Audio ↗</a>}
          {lesson.pdf_url && <a href={lesson.pdf_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-2 border-olive-300 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-olive-800 transition-colors hover:border-gold-600 hover:text-gold-700">PDF ↗</a>}
        </div>

        {lesson.contenu && lesson.image_url ? (
          <div id={`lesson-content-${lesson.id}`} className="mt-6 grid gap-6 md:grid-cols-2 md:items-start">
            <div className="border-l-2 border-gold-500 bg-[#f7f6ef] px-5 py-5 md:px-6 md:py-6">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-olive-700">Contenu de la leçon</p>
              <LessonContent content={lesson.contenu} className="max-w-3xl text-[15px] leading-8 text-black" />
            </div>
            <div className="space-y-3">
              <img src={lesson.image_url} alt={lesson.titre} className="h-auto w-full border border-olive-100 bg-[#f7f6ef] p-3 object-contain" />
              <DownloadImageButton src={lesson.image_url} />
            </div>
          </div>
        ) : (
          <>
            {lesson.contenu && (
              <div id={`lesson-content-${lesson.id}`} className="mt-6">
                <div className="border-l-2 border-gold-500 bg-[#f7f6ef] px-5 py-5 md:px-6 md:py-6">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-olive-700">Contenu de la leçon</p>
                  <LessonContent content={lesson.contenu} className="max-w-3xl text-[15px] leading-8 text-black" />
                </div>
              </div>
            )}
            {lesson.image_url && (
              <div className="mt-6 space-y-3">
                <img src={lesson.image_url} alt={lesson.titre} className="h-auto w-full border border-olive-100 bg-[#f7f6ef] p-3 object-contain" />
                <DownloadImageButton src={lesson.image_url} />
              </div>
            )}
          </>
        )}

        {isLastLessonOfModule && !allCurrentModuleLessonsCompleted && chapterQuizzes.length > 0 && (
          <p className="mt-7 border-l-2 border-gold-500 bg-[#f7f6ef] px-4 py-3 text-sm text-ink/70">
            {currentModuleLessonIndices.filter((index) => completedIds.has(lessonNavigation[index].lesson.id)).length}/{currentModuleLessonIndices.length} leçons terminées. Terminez les leçons restantes pour accéder au quiz.
          </p>
        )}
        {isLastLessonOfModule && allCurrentModuleLessonsCompleted && chapterQuizzes.map((quiz) => (
          <div key={quiz.id} id={`quiz-${quiz.id}`} className="scroll-mt-6">
            <Quiz
              quizId={quiz.id}
              titre={quiz.titre}
              scorePassage={module.position === 11 ? 70 : quiz.score_passage}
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
          </div>
        ))}

        <nav aria-label="Navigation de la formation" className="mt-6 grid gap-3 border-t border-olive-100 pt-5 sm:grid-cols-2">
          {previousLesson ? (
            <button type="button" onClick={() => goToLesson(currentIndex - 1)} className="border border-olive-200 px-4 py-3 text-left transition-colors hover:border-gold-500 hover:bg-gold-50">
              <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-gold-600">← Précédent</span>
              <span className="mt-1 block text-sm font-bold text-olive-800">{previousLesson.lesson.titre}</span>
              <span className="mt-1 block text-[10px] text-ink/50">Module {previousLesson.module.position} · Chapitre {previousLesson.chapter.position}</span>
            </button>
          ) : <span />}
          {nextLesson && (
            <button type="button" onClick={() => goToLesson(currentIndex + 1)} className="border border-olive-700 bg-olive-700 px-4 py-3 text-right transition-colors hover:border-gold-600 hover:bg-gold-600">
              <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#f0d18d]">Suivant →</span>
              <span className="mt-1 block text-sm font-bold text-white">{nextLesson.lesson.titre}</span>
              <span className="mt-1 block text-[10px] text-white/70">Module {nextLesson.module.position} · Chapitre {nextLesson.chapter.position}</span>
            </button>
          )}
        </nav>
      </article>
      </div>
    </div>
  );
}
