"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AssetUploadField from "../../../../../../formateur/AssetUploadField";

type QuizOption = {
  id?: string;
  texte: string;
  est_correcte: boolean;
};

type QuizQuestion = {
  id?: string;
  enonce: string;
  type: "unique" | "multiple";
  explication: string;
  options: QuizOption[];
};

export type DiagramField = {
  id: string;
  libelle: string;
  reponse: string;
  x: number;
  y: number;
};

export type ExerciseStatement = {
  id: string;
  texte: string;
  reponse: "correct" | "a_corriger";
};

type QuizDraft = {
  id?: string;
  titre: string;
  score_passage: number;
  questions: QuizQuestion[];
  exercice_image_url: string | null;
  exercice_champs: DiagramField[];
  exercice_type: "schema" | "affirmations";
  exercice_consigne: string;
  exercice_items: ExerciseStatement[];
};

type QuizEditorProps = {
  coursId: string;
  moduleId: string;
  formationId: string;
  coursTitre: string;
  moduleTitre: string;
  initialQuiz: QuizDraft | null;
};

const EMPTY_QUESTION: QuizQuestion = {
  enonce: "",
  type: "unique",
  explication: "",
  options: [
    { texte: "", est_correcte: false },
    { texte: "", est_correcte: false },
  ],
};

export default function QuizEditor({
  coursId,
  moduleId,
  formationId,
  coursTitre,
  moduleTitre,
  initialQuiz,
}: QuizEditorProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<QuizDraft>(initialQuiz
    ? {
        ...initialQuiz,
        exercice_image_url: initialQuiz.exercice_image_url ?? "",
        exercice_champs: initialQuiz.exercice_champs ?? [],
        exercice_type: initialQuiz.exercice_type ?? "schema",
        exercice_consigne: initialQuiz.exercice_consigne ?? "",
        exercice_items: initialQuiz.exercice_items ?? [],
      }
    : {
        titre: `Quiz - ${moduleTitre}`,
        score_passage: 80,
        questions: [{ ...EMPTY_QUESTION, options: EMPTY_QUESTION.options.map((option) => ({ ...option })) }],
        exercice_image_url: "",
        exercice_champs: [],
        exercice_type: "schema",
        exercice_consigne: "",
        exercice_items: [],
      });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const inputClass = "mt-1 w-full border border-olive-200 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-gold-500";
  const labelClass = "block text-xs font-semibold uppercase tracking-[0.12em] text-olive-700";

  function updateQuestion(index: number, changes: Partial<QuizQuestion>) {
    setDraft((current) => ({
      ...current,
      questions: current.questions.map((question, questionIndex) =>
        questionIndex === index ? { ...question, ...changes } : question
      ),
    }));
  }

  function updateDiagramField(index: number, changes: Partial<DiagramField>) {
    setDraft((current) => ({
      ...current,
      exercice_champs: current.exercice_champs.map((field, fieldIndex) =>
        fieldIndex === index ? { ...field, ...changes } : field
      ),
    }));
  }

  function updateExerciseStatement(index: number, changes: Partial<ExerciseStatement>) {
    setDraft((current) => ({
      ...current,
      exercice_items: current.exercice_items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...changes } : item
      ),
    }));
  }

  function addExerciseStatement() {
    setDraft((current) => ({
      ...current,
      exercice_items: [...current.exercice_items, {
        id: crypto.randomUUID(),
        texte: "",
        reponse: "correct",
      }],
    }));
  }

  function loadLymphaticExample() {
    setDraft((current) => ({
      ...current,
      exercice_consigne: "Pour chaque geste, indiquez s’il est correct ou à corriger.",
      exercice_items: [
        { id: crypto.randomUUID(), texte: "Pression légère", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "Rythme lent et régulier", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "Gestes dirigés vers les ganglions", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "Pression forte ou douloureuse", reponse: "a_corriger" },
        { id: crypto.randomUUID(), texte: "Ouverture ganglionnaire avant la zone", reponse: "correct" },
      ],
    }));
  }

  function addDiagramField(event: React.MouseEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - bounds.left) / bounds.width) * 1000) / 10;
    const y = Math.round(((event.clientY - bounds.top) / bounds.height) * 1000) / 10;
    setDraft((current) => ({
      ...current,
      exercice_champs: [...current.exercice_champs, {
        id: crypto.randomUUID(),
        libelle: `Champ ${current.exercice_champs.length + 1}`,
        reponse: "",
        x,
        y,
      }],
    }));
  }

  function updateOption(questionIndex: number, optionIndex: number, changes: Partial<QuizOption>) {
    const question = draft.questions[questionIndex];
    updateQuestion(questionIndex, {
      options: question.options.map((option, index) =>
        index === optionIndex ? { ...option, ...changes } : option
      ),
    });
  }

  function toggleCorrect(questionIndex: number, optionIndex: number) {
    const question = draft.questions[questionIndex];
    const options = question.options.map((option, index) => ({
      ...option,
      est_correcte: question.type === "unique" ? index === optionIndex : index === optionIndex ? !option.est_correcte : option.est_correcte,
    }));
    updateQuestion(questionIndex, { options });
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= draft.questions.length) return;
    const questions = [...draft.questions];
    [questions[index], questions[targetIndex]] = [questions[targetIndex], questions[index]];
    setDraft((current) => ({ ...current, questions }));
  }

  function duplicateQuestion(index: number) {
    const source = draft.questions[index];
    const duplicate = {
      ...source,
      id: undefined,
      options: source.options.map((option) => ({ ...option, id: undefined })),
    };
    setDraft((current) => ({
      ...current,
      questions: [...current.questions.slice(0, index + 1), duplicate, ...current.questions.slice(index + 1)],
    }));
    setSuccess(null);
  }

  function validate(): string | null {
    if (!draft.titre.trim()) return "Renseignez le titre du quiz.";
    if (!Number.isInteger(draft.score_passage) || draft.score_passage < 1 || draft.score_passage > 100) {
      return "Le score de passage doit être compris entre 1 et 100.";
    }
    if (draft.questions.length < 1) return "Ajoutez au moins une question au quiz.";
    if (draft.exercice_type === "schema") {
      if (draft.exercice_champs.length > 0 && !draft.exercice_image_url) return "Ajoutez une image au schéma.";
      for (const [index, field] of draft.exercice_champs.entries()) {
        if (!field.libelle.trim() || !field.reponse.trim()) return `Complétez le libellé et la réponse du champ ${index + 1}.`;
        if (field.x < 0 || field.x > 100 || field.y < 0 || field.y > 100) return `La position du champ ${index + 1} doit être comprise entre 0 et 100 %.`;
      }
    } else {
      if (!draft.exercice_consigne.trim()) return "Renseignez la consigne de l’exercice.";
      if (draft.exercice_items.length < 1) return "Ajoutez au moins une affirmation à l’exercice.";
      if (draft.exercice_items.some((item) => !item.texte.trim())) return "Complétez toutes les affirmations de l’exercice.";
    }

    for (const [index, question] of draft.questions.entries()) {
      const number = index + 1;
      if (!question.enonce.trim()) return `Renseignez l’énoncé de la question ${number}.`;
      if (!question.options.every((option) => option.texte.trim())) return `Complétez toutes les options de la question ${number}.`;
      if (question.options.length < 2) return `Ajoutez au moins deux options à la question ${number}.`;
      const correctCount = question.options.filter((option) => option.est_correcte).length;
      if (correctCount < 1) return `Cochez au moins une bonne réponse à la question ${number}.`;
      if (question.type === "unique" && correctCount !== 1) return `La question ${number} doit avoir une seule bonne réponse.`;
    }
    return null;
  }

  async function saveQuiz(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`/api/admin/cours/${coursId}/modules/${moduleId}/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(result.error || "Impossible d’enregistrer le quiz.");
        return;
      }
      setSuccess("Quiz enregistré.");
      router.refresh();
    } catch {
      setError("Une erreur est survenue. Vérifiez votre connexion puis réessayez.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteQuiz() {
    if (!draft.id || !window.confirm("Supprimer ce quiz et toutes ses questions ?")) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/cours/${coursId}/modules/${moduleId}/quiz`, { method: "DELETE" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(result.error || "Impossible de supprimer le quiz.");
        return;
      }
      router.push(`/admin/formations/${formationId}`);
      router.refresh();
    } catch {
      setError("Une erreur est survenue pendant la suppression.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-beige-100 px-5 py-8 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href={`/admin/formations/${formationId}`} className="text-xs font-semibold uppercase tracking-[0.14em] text-olive-700 hover:text-gold-600">
          ← Retour au cours
        </Link>
        <header className="mt-6 border-b border-olive-200 pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">{coursTitre} · {moduleTitre}</p>
          <h1 className="mt-2 text-4xl text-olive-800">{draft.id ? "Modifier le quiz" : "Créer le quiz du module"}</h1>
        </header>

        {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {success && <p role="status" className="mt-5 border border-olive-200 bg-white px-4 py-3 text-sm text-olive-800">{success}</p>}

        <form onSubmit={saveQuiz} className="mt-7">
          <section className="grid gap-4 border border-olive-200 bg-white/80 p-5 md:grid-cols-[1fr_180px] md:p-6">
            <label className={labelClass}>Titre du quiz
              <input required value={draft.titre} onChange={(event) => setDraft({ ...draft, titre: event.target.value })} className={inputClass} />
            </label>
            <label className={labelClass}>Score de passage (%)
              <input type="number" min="1" max="100" step="1" required value={draft.score_passage} onChange={(event) => setDraft({ ...draft, score_passage: Number(event.target.value) })} className={inputClass} />
            </label>
          </section>

          <section className="mt-5 border border-olive-200 bg-white/80 p-5 md:p-6">
            <div className="grid gap-4 border-b border-olive-100 pb-4 md:grid-cols-[1fr_250px] md:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-600">Exercice pédagogique</p>
                <h2 className="mt-1 text-xl text-olive-800">Format et contenu de l’exercice</h2>
              </div>
              <label className={labelClass}>Type d’exercice
                <select value={draft.exercice_type} onChange={(event) => setDraft((current) => ({ ...current, exercice_type: event.target.value as QuizDraft["exercice_type"] }))} className={inputClass}>
                  <option value="schema">Schéma à compléter</option>
                  <option value="affirmations">Correct / À corriger</option>
                </select>
              </label>
            </div>
            {draft.exercice_type === "schema" ? <>
            <div className="mt-4">
              <AssetUploadField
                label="Image du schéma sans réponses"
                folder={`quiz-schema/${moduleId}`}
                accept="image/jpeg,image/png,image/webp,image/gif"
                kind="image"
                value={draft.exercice_image_url ?? ""}
                onChange={(url) => setDraft((current) => ({ ...current, exercice_image_url: url }))}
              />
            </div>
            {draft.exercice_image_url && (
              <>
                <p className="mt-4 text-xs leading-5 text-ink/60">Cliquez sur l’image à l’emplacement de chaque réponse pour placer un champ.</p>
                <div onClick={addDiagramField} className="relative mt-2 inline-block max-w-full cursor-crosshair">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={draft.exercice_image_url} alt="Aperçu du schéma" className="block max-h-[500px] max-w-full object-contain" />
                  {draft.exercice_champs.map((field, index) => (
                    <span key={field.id} style={{ left: `${field.x}%`, top: `${field.y}%` }} className="pointer-events-none absolute flex h-7 min-w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-white bg-olive-700 px-1 text-xs font-bold text-white shadow">
                      {index + 1}
                    </span>
                  ))}
                </div>
                {draft.exercice_champs.length > 0 && (
                  <div className="mt-5 space-y-3">
                    {draft.exercice_champs.map((field, index) => (
                      <fieldset key={field.id} className="grid gap-3 border border-olive-100 bg-[#fffdf8] p-3 md:grid-cols-[1fr_1fr_100px_100px_auto] md:items-end">
                        <legend className="px-1 text-xs font-semibold text-olive-800">Champ {index + 1}</legend>
                        <label className={labelClass}>Libellé
                          <input required value={field.libelle} onChange={(event) => updateDiagramField(index, { libelle: event.target.value })} className={inputClass} />
                        </label>
                        <label className={labelClass}>Réponse correcte
                          <input required value={field.reponse} onChange={(event) => updateDiagramField(index, { reponse: event.target.value })} className={inputClass} />
                        </label>
                        <label className={labelClass}>X (%)
                          <input type="number" min="0" max="100" step="0.1" value={field.x} onChange={(event) => updateDiagramField(index, { x: Number(event.target.value) })} className={inputClass} />
                        </label>
                        <label className={labelClass}>Y (%)
                          <input type="number" min="0" max="100" step="0.1" value={field.y} onChange={(event) => updateDiagramField(index, { y: Number(event.target.value) })} className={inputClass} />
                        </label>
                        <button type="button" onClick={() => setDraft((current) => ({ ...current, exercice_champs: current.exercice_champs.filter((_, fieldIndex) => fieldIndex !== index) }))} aria-label={`Supprimer le champ ${index + 1}`} className="px-2 py-2 text-xs font-semibold text-red-700">Supprimer</button>
                      </fieldset>
                    ))}
                  </div>
                )}
              </>
            )}
            </> : (
              <div className="mt-4">
                <label className={labelClass}>Consigne
                  <textarea rows={2} value={draft.exercice_consigne} onChange={(event) => setDraft((current) => ({ ...current, exercice_consigne: event.target.value }))} className={inputClass} />
                </label>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={addExerciseStatement} className="border border-olive-700 px-3 py-2 text-xs font-semibold text-olive-700 hover:bg-olive-50">+ Ajouter une affirmation</button>
                  <button type="button" onClick={loadLymphaticExample} className="border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger l’exemple du drainage lymphatique</button>
                </div>
                <div className="mt-4 space-y-3">
                  {draft.exercice_items.map((item, index) => (
                    <div key={item.id} className="grid gap-3 border border-olive-100 bg-[#fffdf8] p-3 md:grid-cols-[minmax(0,1fr)_180px_auto] md:items-end">
                      <label className={labelClass}>Affirmation {index + 1}
                        <input value={item.texte} onChange={(event) => updateExerciseStatement(index, { texte: event.target.value })} className={inputClass} />
                      </label>
                      <label className={labelClass}>Réponse attendue
                        <select value={item.reponse} onChange={(event) => updateExerciseStatement(index, { reponse: event.target.value as ExerciseStatement["reponse"] })} className={inputClass}>
                          <option value="correct">CORRECT</option>
                          <option value="a_corriger">À CORRIGER</option>
                        </select>
                      </label>
                      <button type="button" onClick={() => setDraft((current) => ({ ...current, exercice_items: current.exercice_items.filter((_, itemIndex) => itemIndex !== index) }))} aria-label={`Supprimer l’affirmation ${index + 1}`} className="px-2 py-2 text-xs font-semibold text-red-700">Supprimer</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-b border-olive-200 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-600">Contenu du quiz</p>
              <h2 className="mt-1 text-2xl text-olive-800">{draft.questions.length} question{draft.questions.length > 1 ? "s" : ""}</h2>
            </div>
            <button type="button" onClick={() => setDraft((current) => ({ ...current, questions: [...current.questions, { ...EMPTY_QUESTION, options: EMPTY_QUESTION.options.map((option) => ({ ...option })) }] }))} className="border border-olive-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-olive-700 hover:bg-olive-50">
              + Ajouter une question
            </button>
          </div>

          <div className="mt-5 space-y-5">
            {draft.questions.map((question, questionIndex) => (
              <fieldset key={question.id ?? `question-${questionIndex}`} className="border border-olive-200 bg-white/80 p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-olive-100 pb-4">
                  <legend className="text-xl text-olive-800">Question {questionIndex + 1}</legend>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={questionIndex === 0} onClick={() => moveQuestion(questionIndex, -1)} aria-label="Monter la question" title="Monter" className="border border-olive-200 px-3 py-2 text-sm text-olive-700 disabled:opacity-40">↑</button>
                    <button type="button" disabled={questionIndex === draft.questions.length - 1} onClick={() => moveQuestion(questionIndex, 1)} aria-label="Descendre la question" title="Descendre" className="border border-olive-200 px-3 py-2 text-sm text-olive-700 disabled:opacity-40">↓</button>
                    <button type="button" onClick={() => duplicateQuestion(questionIndex)} className="border border-olive-200 px-3 py-2 text-xs font-semibold text-olive-700 hover:bg-olive-50">Dupliquer la question</button>
                    <button type="button" disabled={draft.questions.length === 1} onClick={() => setDraft((current) => ({ ...current, questions: current.questions.filter((_, index) => index !== questionIndex) }))} className="border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-40">Supprimer</button>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <label className={`${labelClass} md:col-span-2`}>Énoncé
                    <textarea rows={3} required value={question.enonce} onChange={(event) => updateQuestion(questionIndex, { enonce: event.target.value })} className={inputClass} />
                  </label>
                  <label className={labelClass}>Type de réponse
                    <select value={question.type} onChange={(event) => updateQuestion(questionIndex, { type: event.target.value as QuizQuestion["type"], options: question.type === "unique" ? question.options : question.options.map((option, index) => ({ ...option, est_correcte: index === question.options.findIndex((item) => item.est_correcte) })) })} className={inputClass}>
                      <option value="unique">Choix unique</option>
                      <option value="multiple">Choix multiple</option>
                    </select>
                  </label>
                  <label className={labelClass}>Explication (facultative)
                    <input value={question.explication} onChange={(event) => updateQuestion(questionIndex, { explication: event.target.value })} className={inputClass} />
                  </label>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-olive-800">Réponses proposées</h3>
                    <button type="button" onClick={() => updateQuestion(questionIndex, { options: [...question.options, { texte: "", est_correcte: false }] })} className="text-xs font-semibold text-olive-700 hover:text-gold-600">+ Ajouter une réponse</button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {question.options.map((option, optionIndex) => (
                      <div key={option.id ?? `option-${questionIndex}-${optionIndex}`} className="flex flex-wrap items-center gap-3 border border-olive-100 bg-[#fffdf8] p-3">
                        <label className="flex shrink-0 items-center gap-2 text-xs text-olive-700">
                          <input type={question.type === "unique" ? "radio" : "checkbox"} name={`correct-${questionIndex}`} checked={option.est_correcte} onChange={() => toggleCorrect(questionIndex, optionIndex)} className="h-4 w-4 accent-[#536044]" />
                          Bonne réponse
                        </label>
                        <input aria-label={`Texte de la réponse ${optionIndex + 1}`} required value={option.texte} onChange={(event) => updateOption(questionIndex, optionIndex, { texte: event.target.value })} className="min-w-[180px] flex-1 border border-olive-200 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-gold-500" />
                        <button type="button" disabled={question.options.length <= 2} onClick={() => updateQuestion(questionIndex, { options: question.options.filter((_, index) => index !== optionIndex) })} aria-label={`Supprimer la réponse ${optionIndex + 1}`} className="px-2 text-sm text-red-700 disabled:opacity-40">Supprimer</button>
                      </div>
                    ))}
                  </div>
                </div>
              </fieldset>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-3 border-t border-olive-200 pt-5">
            <button type="submit" disabled={busy} className="bg-olive-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-gold-600 disabled:opacity-50">{busy ? "Enregistrement..." : "Enregistrer"}</button>
            {draft.id && <button type="button" disabled={busy} onClick={deleteQuiz} className="border border-red-200 px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-red-700 hover:bg-red-50 disabled:opacity-50">Supprimer le quiz</button>}
            <Link href={`/admin/formations/${formationId}`} className="border border-olive-300 px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-olive-700 hover:bg-olive-50">Annuler</Link>
          </div>
        </form>
      </div>
    </main>
  );
}