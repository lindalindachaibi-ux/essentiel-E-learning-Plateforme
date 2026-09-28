"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type LessonProgressButtonProps = {
  formationId: string;
  lessonId: string;
  completed: boolean;
};

export default function LessonProgressButton({
  formationId,
  lessonId,
  completed: initialCompleted,
}: LessonProgressButtonProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      router.refresh();
    } catch {
      setError("Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        aria-pressed={completed}
        disabled={loading}
        onClick={toggleCompletion}
        className="inline-flex items-center gap-2 border border-olive-200 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-olive-700 transition-colors hover:border-gold-500 disabled:opacity-50"
      >
        <span aria-hidden="true">{completed ? "✓" : "○"}</span>
        {loading ? "Enregistrement..." : completed ? "Leçon terminée" : "Marquer comme terminée"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}