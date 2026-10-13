import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../../../../../lib/supabase/server";
import QuizEditor from "./QuizEditor";

type QuizDraft = {
  id: string;
  titre: string;
  score_passage: number;
  exercice_image_url: string | null;
  exercice_champs: import("./QuizEditor").DiagramField[];
  exercice_type: "schema" | "affirmations" | "ordre" | "association" | "redaction" | "choix_multiple";
  exercice_consigne: string;
  exercice_items: import("./QuizEditor").ExerciseStatement[];
  questions: {
    id: string;
    enonce: string;
    type: "unique" | "multiple";
    explication: string | null;
    options: { id: string; texte: string; est_correcte: boolean }[];
  }[];
};

export default async function AdminQuizPage({
  params,
}: {
  params: { coursId: string; moduleId: string };
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/admin/cours/${params.coursId}/modules/${params.moduleId}/quiz`);

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin" && profile?.role !== "formateur") redirect("/admin");

  const { data: module } = await supabase
    .from("formation_modules")
    .select("id, titre, cours_id")
    .eq("id", params.moduleId)
    .eq("cours_id", params.coursId)
    .maybeSingle();
  if (!module) notFound();

  const { data: cours } = await supabase
    .from("cours")
    .select("id, titre, formation_id")
    .eq("id", params.coursId)
    .maybeSingle();
  if (!cours) notFound();

  const { data: quizData, error } = await supabase.rpc("admin_get_module_quiz", {
    p_cours_id: params.coursId,
    p_module_id: params.moduleId,
  });
  if (error) notFound();

  const { data: exerciseData } = await supabase
    .from("module_quizzes")
    .select("exercice_image_url, exercice_champs, exercice_type, exercice_consigne, exercice_items")
    .eq("module_id", module.id)
    .maybeSingle();

  const initialQuiz = quizData as QuizDraft | null;
  if (initialQuiz && exerciseData) {
    initialQuiz.exercice_image_url = exerciseData.exercice_image_url;
    initialQuiz.exercice_champs = (exerciseData.exercice_champs ?? []) as QuizDraft["exercice_champs"];
    initialQuiz.exercice_type = exerciseData.exercice_type ?? "schema";
    initialQuiz.exercice_consigne = exerciseData.exercice_consigne ?? "";
    initialQuiz.exercice_items = (exerciseData.exercice_items ?? []) as QuizDraft["exercice_items"];
  }

  return (
    <QuizEditor
      coursId={cours.id}
      moduleId={module.id}
      formationId={cours.formation_id}
      coursTitre={cours.titre}
      moduleTitre={module.titre}
      initialQuiz={initialQuiz}
    />
  );
}