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

type QuizProps = {
  quizId: string;
  titre: string;
  scorePassage: number;
  questions: Question[];
};

export default function Quiz({ quizId, titre, scorePassage, questions }: QuizProps) {
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [result, setResult] = useState<{ score: number; correct: number; total: number } | null>(null);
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

      setResult({ score: result.score, correct: result.correct, total: result.total });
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

      <div className="mt-5 space-y-6">
        {questions.map((question, index) => (
          <fieldset key={question.id}>
            <legend className="text-sm font-semibold leading-6 text-ink">
              {index + 1}. {question.question}
            </legend>
            <div className="mt-3 grid gap-2">
              {question.quiz_options.map((option) => (
                <label key={option.id} className="flex cursor-pointer items-center gap-3 border border-olive-100 bg-white/70 px-3 py-2 text-sm text-ink/70 transition-colors hover:border-gold-500">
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
    </div>
  );
}
