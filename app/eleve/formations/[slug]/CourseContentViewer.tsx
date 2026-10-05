"use client";

import { useState } from "react";
import Quiz from "./Quiz";
import LessonProgressButton from "./LessonProgressButton";
import LessonContent from "../../../../components/LessonContent";

type QuizOption = {
  id: string;
  libelle: string;
  position: number;
};

type QuizQuestion = {
  id: string;
  question: string;
  position: number;
  quiz_options: QuizOption[];
};

type CourseQuiz = {
  id: string;
  titre: string;
  score_passage: number;
  quiz_questions: QuizQuestion[];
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
    const [showLessonContent, setShowLessonContent] = useState(false);
  const current = lessonNavigation[currentIndex];
  const completedIds = new Set(completedLessonIds);

  if (!current) {
    return (
      <p className="mt-6 border border-olive-200 bg-white/80 px-6 py-8 text-sm leading-6 text-ink/60">
        Le contenu de cette formation sera bientôt disponible.
      </p>
    );
  }

  const previousLesson = lessonNavigation[currentIndex - 1];
  const nextLesson = lessonNavigation[currentIndex + 1];
  const chapterQuizzes = quizGroups.find((group) => group.modulePosition === current.module.position)?.quizzes ?? [];
  const { lesson, module, chapter } = current;

  function goToLesson(index: number) {
    setCurrentIndex(index);
    setShowLessonContent(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
      <aside className="border border-olive-300/70 bg-[#f9f8f0] p-5 lg:sticky lg:top-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">Dans ce cours</p>
        <h2 className="mt-2 text-xl text-olive-800">Modules</h2>
        <nav aria-label="Modules de la formation" className="mt-4 space-y-2">
          {[...modules].sort((a, b) => a.position - b.position).map((courseModule) => {
            const moduleIndex = lessonNavigation.findIndex((item) => item.module.id === courseModule.id);
            const active = current.module.id === courseModule.id;
            const chapterCount = courseModule.chapitres?.length ?? 0;

            return (
              <button
                key={courseModule.id}
                type="button"
                disabled={moduleIndex < 0}
                onClick={() => moduleIndex >= 0 && goToLesson(moduleIndex)}
                aria-current={active ? "step" : undefined}
                className={`w-full border-l-2 px-3 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${active ? "border-gold-500 bg-white" : "border-olive-200 hover:border-gold-500 hover:bg-white/70"}`}
              >
                <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-600">Module {courseModule.position}</span>
                <span className="mt-1 block text-sm font-semibold text-olive-900">{courseModule.titre}</span>
                <span className="mt-1 block text-xs text-ink/55">{chapterCount} chapitre{chapterCount > 1 ? "s" : ""}</span>
              </button>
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

      <article className="border border-olive-300/70 border-t-4 border-t-gold-500 bg-[#fffdf8] p-5 shadow-[0_10px_30px_rgba(48,53,43,0.07)] md:p-8">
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

        {lesson.video_url && <video src={lesson.video_url} controls playsInline className="mt-6 aspect-video w-full bg-black" />}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-olive-100 pt-4">
          <LessonProgressButton
            formationId={formationId}
            lessonId={lesson.id}
            completed={completedIds.has(lesson.id)}
          />
          {lesson.audio_url && <a href={lesson.audio_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-2 border-gold-600 bg-gold-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-olive-900 transition-colors hover:bg-gold-200">Audio ↗</a>}
          {lesson.contenu && (
            <button
              type="button"
              aria-expanded={showLessonContent}
              aria-controls={`lesson-content-${lesson.id}`}
              onClick={() => setShowLessonContent((isVisible) => !isVisible)}
              className="inline-flex items-center gap-2 border-2 border-olive-700 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-olive-800 transition-colors hover:bg-olive-100"
            >
              {showLessonContent ? "Masquer le contenu texte ↑" : "Contenu en texte ↓"}
            </button>
          )}
          {lesson.pdf_url && <a href={lesson.pdf_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-2 border-olive-300 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-olive-800 transition-colors hover:border-gold-600 hover:text-gold-700">PDF ↗</a>}
        </div>

        {showLessonContent && lesson.contenu && (
          <div id={`lesson-content-${lesson.id}`} className="mt-6">
            {lesson.image_url ? (
              <div className="grid gap-6 md:grid-cols-2 md:items-start">
                <div className="border-l-2 border-gold-500 bg-[#f7f6ef] px-5 py-5 md:px-6 md:py-6">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-olive-700">Contenu de la leçon</p>
                  <LessonContent content={lesson.contenu} className="max-w-3xl text-[15px] leading-8 text-ink/75" />
                </div>
                <img src={lesson.image_url} alt={lesson.titre} className="max-h-80 w-full border border-olive-100 bg-[#f7f6ef] p-3 object-contain" />
              </div>
            ) : (
              <div className="border-l-2 border-gold-500 bg-[#f7f6ef] px-5 py-5 md:px-6 md:py-6">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-olive-700">Contenu de la leçon</p>
                <LessonContent content={lesson.contenu} className="max-w-3xl text-[15px] leading-8 text-ink/75" />
              </div>
            )}
          </div>
        )}
        {!lesson.contenu && lesson.image_url && <img src={lesson.image_url} alt={lesson.titre} className="mt-6 max-h-80 w-full border border-olive-100 bg-[#f7f6ef] p-3 object-contain" />}

        {chapterQuizzes.map((quiz) => (
          <Quiz
            key={quiz.id}
            quizId={quiz.id}
            titre={quiz.titre}
            scorePassage={quiz.score_passage}
            questions={[...quiz.quiz_questions]
              .sort((a, b) => a.position - b.position)
              .map((question) => ({
                ...question,
                quiz_options: [...question.quiz_options].sort((a, b) => a.position - b.position),
              }))}
          />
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
