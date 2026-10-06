"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type LessonProgressButtonProps = {
  formationId: string;
  lessonId: string;
  completed: boolean;
  onCompletionChange?: (completed: boolean) => void;
};

export default function LessonProgressButton({
  formationId,
  lessonId,
  completed: initialCompleted,
  onCompletionChange,
}: LessonProgressButtonProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCompleted(initialCompleted);
    setError(null);
  }, [lessonId, initialCompleted]);

  async function toggleCompletion() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/lesson-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formationId, lessonId, completed: !completed }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error || "Impossible d'enregistrer votre progression.");
        return;
      }

      setCompleted(!completed);
      onCompletionChange?.(!completed);
      router.refresh();
    } catch {
      setError("Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        aria-pressed={completed}
        disabled={loading}
        onClick={toggleCompletion}
        className={`inline-flex items-center gap-2 border-2 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors disabled:opacity-50 ${completed ? "border-olive-700 bg-olive-700 text-white hover:border-gold-600 hover:bg-gold-600" : "border-gold-600 bg-gold-50 text-olive-900 hover:bg-gold-200"}`}
      >
        <span aria-hidden="true">{completed ? "✓" : "○"}</span>
        {loading ? "Enregistrement..." : completed ? "Leçon terminée" : "Marquer comme terminée"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}