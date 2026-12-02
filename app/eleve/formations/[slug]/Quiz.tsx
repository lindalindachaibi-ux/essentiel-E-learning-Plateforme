"use client";

import { useState } from "react";
import DownloadImageButton from "./DownloadImageButton";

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

type ExerciseChoice = {
  id: string;
  texte: string;
  ok?: boolean;
};

type ExerciseStatement = {
  id: string;
  texte: string;
  reponse: string | string[] | number;
  options?: ExerciseChoice[];
  explication?: string;
};

type MultipleChoiceQuestion = {
  id: string;
  question: string;
  options: ExerciseChoice[];
  correctOptionIds: string[];
  explication?: string;
};

type QuizProps = {
  quizId: string;
  titre: string;
  scorePassage: number;
  questions: Question[];
  exerciseImageUrl?: string | null;
  exerciseFields?: DiagramField[];
  exerciseType?: "schema" | "affirmations" | "ordre" | "association" | "redaction" | "choix_multiple";
  exerciseInstruction?: string;
  exerciseStatements?: ExerciseStatement[];
  exerciseChoiceData?: unknown[];
};

// CHANGÉ : correctOptionIds est optionnel (le serveur ne l'envoie qu'en cas de réussite)
type QuestionReview = {
  questionId: string;
  correct: boolean;
  correctOptionIds?: string[];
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
  exerciseType = "schema",
  exerciseInstruction = "",
  exerciseStatements = [],
  exerciseChoiceData = [],
}: QuizProps) {
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<string, string>>({});
  const [statementAnswers, setStatementAnswers] = useState<Record<string, ExerciseStatement["reponse"]>>({});
  const [multipleChoiceAnswers, setMultipleChoiceAnswers] = useState<Record<string, string[]>>({});
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [orderingAnswers, setOrderingAnswers] = useState<Record<string, string>>({});
  const [selectedExerciseChoice, setSelectedExerciseChoice] = useState<string | null>(null);
  const [exerciseReviewed, setExerciseReviewed] = useState(false);
  const [writingCompleted, setWritingCompleted] = useState(false);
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
  const storedChoiceStatements = exerciseChoiceData.length > 0 ? [] : exerciseStatements;
  const multipleChoiceQuestions: MultipleChoiceQuestion[] = storedChoiceStatements.length > 0
    ? storedChoiceStatements.map((item) => {
        const options = (item.options ?? []).map((option, index) => ({
          ...option,
          id: option.id || `${item.id}-option-${index}`,
        }));
        const correctOptionIds = Array.isArray(item.reponse)
          ? item.reponse.filter((id): id is string => typeof id === "string")
          : options.filter((option) => option.ok).map((option) => option.id);
        return { id: item.id, question: item.texte, options, correctOptionIds, explication: item.explication };
      })
    : exerciseChoiceData.flatMap((rawQuestion, questionIndex) => {
        if (!rawQuestion || typeof rawQuestion !== "object") return [];
        const question = rawQuestion as Record<string, unknown>;
        const questionId = typeof question.id === "string" ? question.id : `stored-question-${questionIndex}`;
        const options = Array.isArray(question.options)
          ? question.options.flatMap((rawOption, optionIndex) => {
              if (!rawOption || typeof rawOption !== "object") return [];
              const option = rawOption as Record<string, unknown>;
              if (typeof option.texte !== "string") return [];
              return [{ id: `${questionId}-option-${optionIndex}`, texte: option.texte, ok: option.ok === true }];
            })
          : [];
        const prompt = typeof question.question === "string" ? question.question : question.texte;
        if (typeof prompt !== "string") return [];
        return [{
          id: questionId,
          question: prompt,
          options,
          correctOptionIds: options.filter((option) => option.ok).map((option) => option.id),
          explication: typeof question.explication === "string" ? question.explication : undefined,
        }];
      });
  const hasExercise = exerciseType === "choix_multiple"
    ? multipleChoiceQuestions.length > 0
    : exerciseType !== "schema"
    ? exerciseStatements.length > 0
    : Boolean(exerciseImageUrl && exerciseFields.length > 0);
  const correctExerciseCount = exerciseType === "choix_multiple"
    ? multipleChoiceQuestions.filter((item) => {
        const selected = multipleChoiceAnswers[item.id] ?? [];
        return selected.length === item.correctOptionIds.length && item.correctOptionIds.every((id) => selected.includes(id));
      }).length
    : exerciseType === "ordre"
    ? exerciseStatements.filter((item) => Number(orderingAnswers[item.id]) === item.reponse).length
    : exerciseType === "affirmations" || exerciseType === "association"
    ? exerciseStatements.filter((statement) => statementAnswers[statement.id] === statement.reponse).length
    : exerciseFields.filter((field) => exerciseAnswers[field.id] === field.id).length;

  function placeExerciseChoice(fieldId: string, choiceId: string) {
    if (!exerciseFields.some((field) => field.id === choiceId)) return;
    setExerciseAnswers((current) => {
      const next = { ...current };
      for (const [assignedFieldId, assignedChoiceId] of Object.entries(next)) {
        if (assignedChoiceId === choiceId) delete next[assignedFieldId];
      }
      next[fieldId] = choiceId;
      return next;
    });
    setSelectedExerciseChoice(null);
    setExerciseReviewed(false);
  }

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
        <span className="text-xs font-bold text-red-700">Réussite à partir de {scorePassage} % pour passer</span>
      </div>

      <div className={`mt-5 ${hasExercise ? "grid gap-8 md:grid-cols-2 md:items-start" : ""}`}>
        <section aria-label="Questions du quiz" className="min-w-0">
        <div className="space-y-6">
        {questions.map((question, index) => (
          <fieldset key={question.id}>
            {(() => {
              const review = result?.details.find((item) => item.questionId === question.id);
              // CHANGÉ : ?. sur correctOptionIds (absent quand le quiz est raté)
              const correctOptions = question.quiz_options
                .filter((option) => review?.correctOptionIds?.includes(option.id))
                .map((option) => option.libelle);
              return (
                <>
            <legend className="text-sm font-bold leading-6 text-[#111111]">
              {index + 1}. {question.question}
            </legend>
            <div className="mt-3 grid gap-2">
              {/* CHANGÉ : le style se base sur review.correct quand les bonnes réponses ne sont pas envoyées */}
              {question.quiz_options.map((option) => {
                const isSelected = Array.isArray(answers[question.id])
                  ? (answers[question.id] as string[]).includes(option.id)
                  : answers[question.id] === option.id;
                const isCorrectOption = review?.correctOptionIds?.includes(option.id) ?? false;

                const style = isCorrectOption
                  ? "border-olive-500 bg-olive-50 text-olive-900"
                  : review && isSelected
                    ? review.correct
                      ? "border-olive-500 bg-olive-50 text-olive-900"
                      : "border-red-300 bg-red-50 text-red-800"
                    : "border-olive-100 bg-white/70 text-ink/70 hover:border-gold-500";

                return (
                  <label key={option.id} className={`flex cursor-pointer items-center gap-3 border px-3 py-2 text-sm transition-colors ${style}`}>
                    <input
                      type={question.type === "multiple" ? "checkbox" : "radio"}
                      name={question.id}
                      value={option.id}
                      checked={isSelected}
                      onChange={() => toggleAnswer(question, option.id)}
                      className="accent-[#536044]"
                    />
                    {option.libelle}
                  </label>
                );
              })}
            </div>
            {review && (
              <p className={`mt-3 text-sm ${review.correct ? "text-olive-800" : "text-red-700"}`}>
                {/* CHANGÉ : on n'affiche la bonne réponse que si le serveur l'a envoyée */}
                {review.correct
                  ? "Bonne réponse."
                  : correctOptions.length > 0
                    ? `Réponse incorrecte. Bonne réponse : ${correctOptions.join(" ; ")}.`
                    : "Réponse incorrecte."}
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

      {hasExercise && (
        <section className="min-w-0 border-t border-olive-200 pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-600">Exercice pédagogique</p>
              <h5 className="mt-1 text-xl text-olive-800">{exerciseType === "association" ? "Identifier le type de cellulite" : exerciseType === "ordre" ? "Remettre la séance corps dans l’ordre" : exerciseType === "affirmations" ? "Choisissez la bonne réponse" : exerciseType === "redaction" ? "Réponse rédigée" : exerciseType === "choix_multiple" ? "Choix multiples" : "Complétez le schéma"}</h5>
            </div>
          </div>
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink/80">
            <span className="font-bold text-[#111111]">{exerciseInstruction || (exerciseType === "association" ? "Associez les 4 profils aux types : aqueuse, adipeuse, fibreuse, mixte." : exerciseType === "ordre" ? "Numérotez de 1 à 5 les étapes de la séance corps." : exerciseType === "affirmations" ? "Pour chaque affirmation, indiquez si elle est correcte ou à corriger." : exerciseType === "redaction" ? "Répondez aux questions en rédigeant vos propositions." : exerciseType === "choix_multiple" ? "Pour chaque question, cochez toutes les réponses qui conviennent." : "Faites glisser chaque réponse dans la zone correspondante. Sur téléphone ou au clavier, sélectionnez une réponse puis une zone.")}</span>
          </p>
          {exerciseType === "choix_multiple" && (
            <div className="mt-4 space-y-4" aria-label="Questions à choix multiples">
              {multipleChoiceQuestions.map((item, index) => {
                const selected = multipleChoiceAnswers[item.id] ?? [];
                const expected = item.correctOptionIds;
                const isCorrect = selected.length === expected.length && expected.every((id) => selected.includes(id));
                return (
                  <fieldset key={item.id} className={`border p-4 ${exerciseReviewed ? isCorrect ? "border-olive-300 bg-olive-50/70" : "border-red-200 bg-red-50/60" : "border-olive-200 bg-white/70"}`}>
                    <legend className="px-1 text-sm font-semibold leading-6 text-ink">{index + 1}. {item.question}</legend>
                    <div className="mt-2 grid gap-2">
                      {(item.options ?? []).map((option) => {
                        const isSelected = selected.includes(option.id);
                        const isExpected = expected.includes(option.id);
                        return (
                          <label key={option.id} className={`flex cursor-pointer items-start gap-3 border px-3 py-2 text-sm leading-5 transition-colors ${exerciseReviewed && isExpected ? "border-olive-400 bg-olive-50 text-olive-900" : exerciseReviewed && isSelected ? "border-red-300 bg-red-50 text-red-800" : isSelected ? "border-olive-500 bg-olive-50 text-olive-900" : "border-olive-100 bg-white text-ink/80 hover:border-gold-500"}`}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {
                                setMultipleChoiceAnswers((current) => ({
                                  ...current,
                                  [item.id]: isSelected ? selected.filter((id) => id !== option.id) : [...selected, option.id],
                                }));
                                setExerciseReviewed(false);
                              }}
                              className="mt-1 accent-[#536044]"
                            />
                            <span>{option.texte}</span>
                          </label>
                        );
                      })}
                    </div>
                    {exerciseReviewed && <p className={`mt-2 text-xs font-semibold ${isCorrect ? "text-olive-800" : "text-red-700"}`}>{isCorrect ? "Bonne réponse." : "Sélection incomplète ou incorrecte. Les réponses attendues sont indiquées en vert."}</p>}
                    {exerciseReviewed && item.explication && <p className="mt-2 text-xs leading-5 text-ink/70">{item.explication}</p>}
                  </fieldset>
                );
              })}
            </div>
          )}
          {exerciseType === "redaction" && (
            <div className="mt-4 space-y-4" aria-label="Questions de l’exercice à rédiger">
              {exerciseStatements.map((item, index) => (
                <fieldset key={item.id} className="border border-olive-200 bg-white/70 p-4">
                  <label htmlFor={`written-${item.id}`} className="block text-sm font-semibold leading-6 text-ink">
                    {index + 1}. {item.texte}
                  </label>
                  <textarea
                    id={`written-${item.id}`}
                    rows={3}
                    value={writtenAnswers[item.id] ?? ""}
                    onChange={(event) => {
                      setWrittenAnswers((current) => ({ ...current, [item.id]: event.target.value }));
                      setWritingCompleted(false);
                    }}
                    className="mt-3 w-full resize-y border border-olive-300 bg-white px-3 py-2 text-sm leading-6 text-ink outline-none focus:border-gold-500"
                    aria-label={`Votre réponse à la question ${index + 1}`}
                  />
                </fieldset>
              ))}
              <button
                type="button"
                onClick={() => setWritingCompleted(true)}
                disabled={!exerciseStatements.every((item) => writtenAnswers[item.id]?.trim())}
                className="bg-olive-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-gold-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Terminer ma rédaction
              </button>
              {writingCompleted && <p role="status" className="text-sm text-olive-800">Exercice terminé. Les réponses rédigées ne sont pas notées automatiquement.</p>}
            </div>
          )}
          {exerciseType === "schema" && <div aria-label="Réponses à placer" className="mt-4 flex flex-wrap gap-2">
            {exerciseFields.map((field) => {
              const isPlaced = Object.values(exerciseAnswers).includes(field.id);
              return (
                <button
                  key={field.id}
                  type="button"
                  draggable
                  aria-pressed={selectedExerciseChoice === field.id}
                  onClick={() => setSelectedExerciseChoice((selected) => selected === field.id ? null : field.id)}
                  onDragStart={(event) => {
                    event.dataTransfer.setData("text/plain", field.id);
                    event.dataTransfer.effectAllowed = "move";
                    setSelectedExerciseChoice(field.id);
                  }}
                  onDragEnd={() => setSelectedExerciseChoice(null)}
                  className={`border px-3 py-2 text-xs font-semibold transition-colors ${selectedExerciseChoice === field.id ? "border-gold-600 bg-gold-100 text-olive-900" : isPlaced ? "border-olive-200 bg-olive-50 text-olive-500" : "border-olive-300 bg-white text-olive-800 hover:border-gold-500"}`}
                >
                  {field.reponse}
                </button>
              );
            })}
          </div>}
          {exerciseType === "schema" && exerciseImageUrl && <div className="relative mt-4 w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={exerciseImageUrl} alt="Schéma à compléter" className="block h-auto w-full" />
            {exerciseFields.map((field, index) => {
              const placedChoiceId = exerciseAnswers[field.id];
              const placedChoice = exerciseFields.find((choice) => choice.id === placedChoiceId);
              const isCorrect = placedChoiceId === field.id;
              const hasAnswer = Boolean(placedChoiceId);
              const reviewedWrong = exerciseReviewed && !isCorrect;
              return (
                <div
                  key={field.id}
                  style={{ left: `${field.x}%`, top: `${field.y}%` }}
                  className="absolute z-10 w-32 max-w-[38vw] -translate-x-1/2 -translate-y-1/2 text-center sm:w-40"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    const choiceId = event.dataTransfer.getData("text/plain");
                    if (choiceId) placeExerciseChoice(field.id, choiceId);
                  }}
                >
                  <span className="mb-1 block truncate border border-white/80 bg-white/90 px-1 py-0.5 text-[9px] font-semibold text-olive-900 shadow sm:text-[10px]">{field.libelle || `Champ ${index + 1}`}</span>
                  <button
                    type="button"
                    aria-label={`${field.libelle || `Zone ${index + 1}`}: ${placedChoice?.reponse ?? "déposer une réponse"}`}
                    onClick={() => selectedExerciseChoice && placeExerciseChoice(field.id, selectedExerciseChoice)}
                    className={`w-full border-2 bg-white/95 px-2 py-1.5 text-center text-[10px] font-semibold text-ink shadow outline-none focus:border-gold-500 sm:text-xs ${exerciseReviewed ? isCorrect ? "border-olive-600" : "border-red-500" : selectedExerciseChoice ? "border-gold-500" : "border-olive-300"}`}
                  >
                    {placedChoice?.reponse ?? "Déposer ici"}
                  </button>
                  {reviewedWrong && hasAnswer && <span className="mt-1 block bg-red-50 px-1 py-0.5 text-[10px] font-semibold text-red-700">Réponse : {field.reponse}</span>}
                  {exerciseReviewed && isCorrect && <span className="mt-1 block bg-olive-50 px-1 py-0.5 text-[10px] font-semibold text-olive-800">Correct</span>}
                </div>
              );
            })}
          </div>}
          {exerciseType === "schema" && exerciseImageUrl && <div className="mt-3"><DownloadImageButton src={exerciseImageUrl} /></div>}
          {exerciseType === "ordre" && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Étapes à remettre dans l’ordre">
              {exerciseStatements.map((item) => {
                const isCorrect = Number(orderingAnswers[item.id]) === item.reponse;
                return (
                  <div key={item.id} className={`flex aspect-square min-w-0 flex-col justify-between border p-3 ${exerciseReviewed ? isCorrect ? "border-olive-300 bg-olive-50/70" : "border-red-200 bg-red-50/60" : "border-olive-200 bg-white/70"}`}>
                    <label htmlFor={`order-${item.id}`} className="text-sm font-semibold leading-5 text-ink">{item.texte}</label>
                    <div>
                      <label htmlFor={`order-${item.id}`} className="mb-1 block text-[10px] font-semibold uppercase text-olive-700">Étape n°</label>
                      <input
                        id={`order-${item.id}`}
                        type="number"
                        min="1"
                        max={exerciseStatements.length}
                        step="1"
                        inputMode="numeric"
                        aria-label={`Numéro pour ${item.texte}`}
                        value={orderingAnswers[item.id] ?? ""}
                        onChange={(event) => {
                          setOrderingAnswers((current) => ({ ...current, [item.id]: event.target.value }));
                          setExerciseReviewed(false);
                        }}
                        className="w-full border border-olive-300 bg-white px-2 py-2 text-center text-base font-semibold text-olive-900 outline-none focus:border-gold-500"
                      />
                    </div>
                    {exerciseReviewed && <p className={`text-[11px] font-semibold ${isCorrect ? "text-olive-800" : "text-red-700"}`}>{isCorrect ? "Bonne réponse." : `Attendu : ${item.reponse}.`}</p>}
                  </div>
                );
              })}
            </div>
          )}
          {exerciseType === "association" && (
            <div className="mt-4 space-y-2" aria-label="Profils de cellulite à associer">
              {exerciseStatements.map((item) => {
                const selectedAnswer = statementAnswers[item.id];
                const isCorrect = selectedAnswer === item.reponse;
                const expectedAnswer = typeof item.reponse === "string" ? item.reponse : "";
                return (
                  <div key={item.id} className={`grid gap-2 border p-3 sm:grid-cols-[minmax(0,1fr)_minmax(10rem,0.7fr)] sm:items-center ${exerciseReviewed ? isCorrect ? "border-olive-300 bg-olive-50/70" : "border-red-200 bg-red-50/60" : "border-olive-200 bg-white/70"}`}>
                    <label htmlFor={`association-${item.id}`} className="text-sm font-semibold leading-6 text-ink">{item.texte}</label>
                    <select
                      id={`association-${item.id}`}
                      value={typeof selectedAnswer === "string" ? selectedAnswer : ""}
                      onChange={(event) => {
                        setStatementAnswers((current) => ({ ...current, [item.id]: event.target.value as ExerciseStatement["reponse"] }));
                        setExerciseReviewed(false);
                      }}
                      className="border border-olive-300 bg-white px-3 py-2 text-sm text-olive-900 outline-none focus:border-gold-500"
                    >
                      <option value="">Choisir un type</option>
                      <option value="aqueuse">Cellulite aqueuse</option>
                      <option value="adipeuse">Cellulite adipeuse</option>
                      <option value="fibreuse">Cellulite fibreuse</option>
                      <option value="mixte">Cellulite mixte</option>
                    </select>
                    {exerciseReviewed && <p className={`text-xs font-semibold sm:col-span-2 ${isCorrect ? "text-olive-800" : "text-red-700"}`}>{isCorrect ? "Bonne réponse." : `À corriger. Réponse attendue : cellulite ${expectedAnswer}.`}</p>}
                  </div>
                );
              })}
            </div>
          )}
          {exerciseType === "affirmations" && (
            <div className="mt-4 space-y-3">
              {exerciseStatements.map((statement, index) => {
                const selectedAnswer = statementAnswers[statement.id];
                const isCorrect = selectedAnswer === statement.reponse;
                const expectedAnswer = statement.reponse === "correct" ? "CORRECT" : "À CORRIGER";

                return (
                  <fieldset key={statement.id} className={`border p-3 ${exerciseReviewed ? isCorrect ? "border-olive-300 bg-olive-50/70" : "border-red-200 bg-red-50/60" : "border-olive-200 bg-white/70"}`}>
                    <legend className="px-1 text-sm font-semibold leading-6 text-ink">{index + 1}. {statement.texte}</legend>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {([
                        ["correct", "CORRECT"],
                        ["a_corriger", "À CORRIGER"],
                      ] as const).map(([value, label]) => (
                        <label key={value} className={`flex cursor-pointer items-center gap-2 border px-3 py-2 text-xs font-semibold transition-colors ${selectedAnswer === value ? "border-olive-600 bg-olive-100 text-olive-900" : "border-olive-100 bg-white text-ink/70 hover:border-gold-500"}`}>
                          <input
                            type="radio"
                            name={`statement-${statement.id}`}
                            value={value}
                            checked={selectedAnswer === value}
                            onChange={() => {
                              setStatementAnswers((current) => ({ ...current, [statement.id]: value }));
                              setExerciseReviewed(false);
                            }}
                            className="accent-[#536044]"
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                    {exerciseReviewed && (
                      <p className={`mt-2 text-xs font-semibold ${isCorrect ? "text-olive-800" : "text-red-700"}`}>
                        {isCorrect ? "Bonne réponse." : `À corriger. Réponse attendue : ${expectedAnswer}.`}
                      </p>
                    )}
                  </fieldset>
                );
              })}
            </div>
          )}
          {exerciseType !== "redaction" && <button
            type="button"
            onClick={() => setExerciseReviewed(true)}
            disabled={exerciseType !== "schema"
              ? exerciseType === "choix_multiple"
                ? !multipleChoiceQuestions.every((item) => (multipleChoiceAnswers[item.id]?.length ?? 0) > 0)
                : !exerciseStatements.every((statement) => exerciseType === "ordre" ? Boolean(orderingAnswers[statement.id]) : Boolean(statementAnswers[statement.id]))
              : !exerciseFields.every((field) => Boolean(exerciseAnswers[field.id]))}
            className="mt-4 bg-olive-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-gold-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Vérifier l’exercice
          </button>}
          {exerciseReviewed && <p role="status" className="mt-3 text-sm text-olive-800">{correctExerciseCount}/{exerciseType === "schema" ? exerciseFields.length : exerciseType === "choix_multiple" ? multipleChoiceQuestions.length : exerciseStatements.length} réponses correctes.</p>}
        </section>
      )}
      </div>
    </div>
  );
}