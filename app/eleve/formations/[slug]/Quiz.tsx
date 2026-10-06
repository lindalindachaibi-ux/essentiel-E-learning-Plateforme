"use client";

import { useState } from "react";

type Option = {
  id: string;
  libelle: string;
};

type Question = {
  id: string;
  question: string;
  type: "unique" | "multiple";
  quiz_options: Option[];
};

type DiagramField = {
  id: string;
  libelle: string;
  reponse: string;
  x: number;
  y: number;
};

type QuizProps = {
  quizId: string;
  titre: string;
  scorePassage: number;
  questions: Question[];
  exerciseImageUrl?: string | null;
  exerciseFields?: DiagramField[];
};

type QuestionReview = {
  questionId: string;
  correct: boolean;
  correctOptionIds: string[];
};

type QuizResult = {
  score: number;
  correct: number;
  total: number;
  details: QuestionReview[];
};

export default function Quiz({
  quizId,
  titre,
  scorePassage,
  questions,
  exerciseImageUrl,
  exerciseFields = [],
}: QuizProps) {
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<string, string>>({});
  const [exerciseReviewed, setExerciseReviewed] = useState(false);
  const [showExerciseSolutions, setShowExerciseSolutions] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggleAnswer(question: Question, optionId: string) {
    setResult(null);
    setAnswers((current) => {
      if (question.type === "unique") return { ...current, [question.id]: optionId };
      const selected = Array.isArray(current[question.id]) ? current[question.id] as string[] : [];
      const next = selected.includes(optionId)
        ? selected.filter((id) => id !== optionId)
        : [...selected, optionId];
      return { ...current, [question.id]: next };
    });
  }

  const allAnswered = questions.every((question) => {
    const answer = answers[question.id];
    return Array.isArray(answer) ? answer.length > 0 : Boolean(answer);
  });
  const passed = result !== null && result.score >= scorePassage;
  const correctExerciseCount = exerciseFields.filter((field) => {
    const submitted = exerciseAnswers[field.id]?.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
    const expected = field.reponse.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
    return submitted && submitted === expected;
  }).length;

  async function submitQuiz() {
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/quiz-attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId, answers }),
      });
      const result = (await response.json()) as {
        score?: number;
        correct?: number;
        total?: number;
        details?: QuestionReview[];
        error?: string;
      };

      if (
        !response.ok ||
        result.score === undefined ||
        result.correct === undefined ||
        result.total === undefined
      ) {
        setError(result.error || "Impossible d'enregistrer votre résultat.");
        return;
      }

      setResult({
        score: result.score,
        correct: result.correct,
        total: result.total,
        details: result.details ?? [],
      });
    } catch {
      setError("Une erreur est survenue. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-7 border-t border-olive-200 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-600">Évaluation</p>
          <h4 className="mt-1 text-2xl text-olive-800">{titre}</h4>
        </div>
        <span className="text-xs text-ink/55">Réussite à partir de {scorePassage} %</span>
      </div>

      <div className={`mt-5 ${exerciseImageUrl && exerciseFields.length > 0 ? "grid gap-8 md:grid-cols-2 md:items-start" : ""}`}>
        <section aria-label="Questions du quiz" className="min-w-0">
        <div className="space-y-6">
        {questions.map((question, index) => (
          <fieldset key={question.id}>
            {(() => {
              const review = result?.details.find((item) => item.questionId === question.id);
              const correctOptions = question.quiz_options
                .filter((option) => review?.correctOptionIds.includes(option.id))
                .map((option) => option.libelle);
              return (
                <>
            <legend className="text-sm font-semibold leading-6 text-ink">
              {index + 1}. {question.question}
            </legend>
            <div className="mt-3 grid gap-2">
              {question.quiz_options.map((option) => (
                <label key={option.id} className={`flex cursor-pointer items-center gap-3 border px-3 py-2 text-sm transition-colors ${review?.correctOptionIds.includes(option.id) ? "border-olive-500 bg-olive-50 text-olive-900" : review && (Array.isArray(answers[question.id]) ? answers[question.id].includes(option.id) : answers[question.id] === option.id) ? "border-red-300 bg-red-50 text-red-800" : "border-olive-100 bg-white/70 text-ink/70 hover:border-gold-500"}`}>
                  <input
                    type={question.type === "multiple" ? "checkbox" : "radio"}
                    name={question.id}
                    value={option.id}
                    checked={Array.isArray(answers[question.id])
                      ? answers[question.id].includes(option.id)
                      : answers[question.id] === option.id}
                    onChange={() => toggleAnswer(question, option.id)}
                    className="accent-[#536044]"
                  />
                  {option.libelle}
                </label>
              ))}
            </div>
            {review && (
              <p className={`mt-3 text-sm ${review.correct ? "text-olive-800" : "text-red-700"}`}>
                {review.correct
                  ? "Bonne réponse."
                  : `Réponse incorrecte. Bonne réponse : ${correctOptions.join(" ; ") || "aucune réponse définie"}.`}
              </p>
            )}
                </>
              );
            })()}
          </fieldset>
        ))}
        </div>

        <button
          type="button"
          onClick={submitQuiz}
          disabled={submitting || questions.length === 0 || !allAnswered || passed}
          className="mt-7 bg-olive-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-gold-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? "Enregistrement..." : passed ? "Quiz réussi" : result ? "Réessayer le quiz" : "Corriger le quiz"}
        </button>

        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
        {result !== null && (
          <p className={`mt-4 border px-4 py-3 text-sm ${result.score >= scorePassage ? "border-olive-200 bg-olive-50 text-olive-800" : "border-gold-200 bg-gold-50 text-ink"}`}>
            Votre score : <strong>{result.correct}/{result.total} bonnes réponses ({result.score} %)</strong>. {result.score >= scorePassage ? "Bravo, le module est réussi." : "Relisez les ressources puis retentez le quiz."}
          </p>
        )}
        </section>

      {exerciseImageUrl && exerciseFields.length > 0 && (
        <section className="min-w-0 border-t border-olive-200 pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-600">Exercice pédagogique</p>
              <h5 className="mt-1 text-xl text-olive-800">Complétez le schéma</h5>
            </div>
            <button
              type="button"
              aria-expanded={showExerciseSolutions}
              onClick={() => setShowExerciseSolutions((visible) => !visible)}
              className="border border-olive-300 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-olive-50"
            >
              {showExerciseSolutions ? "Masquer les réponses" : "Voir les réponses"}
            </button>
          </div>
          <p className="mt-2 text-xs leading-5 text-ink/60">Vous pouvez consulter les réponses avant de commencer. Remplissez les champs puis vérifiez votre exercice.</p>
          <div className="relative mt-4 w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={exerciseImageUrl} alt="Schéma à compléter" className="block h-auto w-full" />
            {exerciseFields.map((field, index) => {
              const submitted = exerciseAnswers[field.id]?.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
              const expected = field.reponse.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
              const isCorrect = submitted === expected && Boolean(submitted);
              const reviewedWrong = exerciseReviewed && !isCorrect;
              return (
                <label key={field.id} style={{ left: `${field.x}%`, top: `${field.y}%` }} className="absolute z-10 w-32 max-w-[38vw] -translate-x-1/2 -translate-y-1/2 text-center sm:w-40">
                  <span className="mb-1 block truncate border border-white/80 bg-white/90 px-1 py-0.5 text-[9px] font-semibold text-olive-900 shadow sm:text-[10px]">{field.libelle || `Champ ${index + 1}`}</span>
                  <input
                    aria-label={field.libelle || `Réponse du champ ${index + 1}`}
                    value={exerciseAnswers[field.id] ?? ""}
                    onChange={(event) => {
                      setExerciseAnswers((current) => ({ ...current, [field.id]: event.target.value }));
                      setExerciseReviewed(false);
                    }}
                    className={`w-full border-2 bg-white/95 px-2 py-1.5 text-center text-xs font-semibold text-ink shadow outline-none focus:border-gold-500 sm:text-sm ${exerciseReviewed ? isCorrect ? "border-olive-600" : "border-red-500" : "border-olive-300"}`}
                  />
                  {showExerciseSolutions && <span className="mt-1 block border border-gold-300 bg-[#fffdf2] px-1 py-0.5 text-[10px] font-semibold text-olive-900 shadow">{field.reponse}</span>}
                  {reviewedWrong && <span className="mt-1 block bg-red-50 px-1 py-0.5 text-[10px] font-semibold text-red-700">Réponse : {field.reponse}</span>}
                  {exerciseReviewed && isCorrect && <span className="mt-1 block bg-olive-50 px-1 py-0.5 text-[10px] font-semibold text-olive-800">Correct</span>}
                </label>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setExerciseReviewed(true)}
            disabled={!exerciseFields.every((field) => Boolean(exerciseAnswers[field.id]?.trim()))}
            className="mt-4 bg-olive-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-gold-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Vérifier le schéma
          </button>
          {exerciseReviewed && <p role="status" className="mt-3 text-sm text-olive-800">{correctExerciseCount}/{exerciseFields.length} réponses correctes.</p>}
        </section>
      )}
      </div>
    </div>
  );
}
