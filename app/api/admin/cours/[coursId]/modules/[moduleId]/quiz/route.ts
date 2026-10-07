import { NextResponse } from "next/server";
import { createClient } from "../../../../../../../../lib/supabase/server";

type RouteContext = { params: { coursId: string; moduleId: string } };

export async function POST(request: Request, { params }: RouteContext) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Session expirée. Reconnectez-vous." }, { status: 401 });

  let quiz: unknown;
  try {
    quiz = await request.json();
  } catch {
    return NextResponse.json({ error: "Données du quiz invalides." }, { status: 400 });
  }

  if (!quiz || typeof quiz !== "object" || Array.isArray(quiz)) {
    return NextResponse.json({ error: "Données du quiz invalides." }, { status: 400 });
  }

  const quizPayload = quiz as Record<string, unknown>;
  const imageUrl = typeof quizPayload.exercice_image_url === "string" ? quizPayload.exercice_image_url.trim() : "";
  const fields = Array.isArray(quizPayload.exercice_champs) ? quizPayload.exercice_champs : [];
  const exerciseType = quizPayload.exercice_type === "association" || quizPayload.exercice_type === "ordre" || quizPayload.exercice_type === "affirmations"
    ? quizPayload.exercice_type
    : "schema";
  const instruction = typeof quizPayload.exercice_consigne === "string" ? quizPayload.exercice_consigne.trim() : "";
  const statements = Array.isArray(quizPayload.exercice_items) ? quizPayload.exercice_items : [];
  const invalidFields = fields.some((field) => {
    if (!field || typeof field !== "object") return true;
    const item = field as Record<string, unknown>;
    return typeof item.libelle !== "string" || !item.libelle.trim()
      || typeof item.reponse !== "string" || !item.reponse.trim()
      || typeof item.x !== "number" || item.x < 0 || item.x > 100
      || typeof item.y !== "number" || item.y < 0 || item.y > 100;
  });
  const invalidStatements = statements.some((statement) => {
    if (!statement || typeof statement !== "object") return true;
    const item = statement as Record<string, unknown>;
    return typeof item.id !== "string" || !item.id.trim()
      || typeof item.texte !== "string" || !item.texte.trim();
  });
  const invalidOrder = statements.some((statement) => {
    if (!statement || typeof statement !== "object") return true;
    const answer = (statement as Record<string, unknown>).reponse;
    return typeof answer !== "number" || !Number.isInteger(answer) || answer < 1 || answer > statements.length;
  }) || new Set(statements.map((statement) => (statement as Record<string, unknown>)?.reponse)).size !== statements.length;
  const associationTypes = ["aqueuse", "adipeuse", "fibreuse", "mixte"];
  const invalidAssociation = statements.length !== associationTypes.length || statements.some((statement) => {
    if (!statement || typeof statement !== "object") return true;
    return !associationTypes.includes(String((statement as Record<string, unknown>).reponse));
  }) || new Set(statements.map((statement) => (statement as Record<string, unknown>)?.reponse)).size !== associationTypes.length;
  if (exerciseType === "schema" && (invalidFields || (fields.length > 0 && !imageUrl))) {
    return NextResponse.json({ error: "Les champs du schéma sont invalides." }, { status: 400 });
  }
  if (exerciseType === "affirmations" && (!instruction || statements.length === 0 || invalidStatements
    || statements.some((statement) => !["correct", "a_corriger"].includes(String((statement as Record<string, unknown>).reponse))))) {
    return NextResponse.json({ error: "La consigne et les affirmations avec leur réponse attendue sont obligatoires." }, { status: 400 });
  }
  if (exerciseType === "ordre" && (!instruction || statements.length < 2 || invalidStatements || invalidOrder)) {
    return NextResponse.json({ error: "La consigne et les étapes numérotées dans un ordre unique sont obligatoires." }, { status: 400 });
  }
  if (exerciseType === "association" && (!instruction || invalidStatements || invalidAssociation)) {
    return NextResponse.json({ error: "L’exercice doit contenir les quatre profils associés chacun à un type de cellulite différent." }, { status: 400 });
  }

  const { error } = await supabase.rpc("admin_save_module_quiz", {
    p_cours_id: params.coursId,
    p_module_id: params.moduleId,
    p_quiz: quiz,
  });
  if (error) {
    const forbidden = error.message.toLowerCase().includes("permission") || error.message.toLowerCase().includes("autoris");
    return NextResponse.json(
      { error: forbidden ? "Vous n’êtes pas autorisé à gérer ce quiz." : "Impossible d’enregistrer le quiz. Vérifiez les champs et réessayez." },
      { status: forbidden ? 403 : 400 }
    );
  }

  const { error: exerciseError } = await supabase
    .from("module_quizzes")
    .update({
      exercice_image_url: imageUrl || null,
      exercice_champs: fields,
      exercice_type: exerciseType,
      exercice_consigne: instruction,
      exercice_items: statements,
    })
    .eq("module_id", params.moduleId);
  if (exerciseError) {
    return NextResponse.json({ error: "Le quiz est enregistré, mais l’exercice n’a pas pu être sauvegardé. Vérifiez que les migrations de l’exercice ont été appliquées." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Session expirée. Reconnectez-vous." }, { status: 401 });

  const { error } = await supabase.rpc("admin_delete_module_quiz", {
    p_cours_id: params.coursId,
    p_module_id: params.moduleId,
  });
  if (error) {
    const forbidden = error.message.toLowerCase().includes("permission") || error.message.toLowerCase().includes("autoris");
    return NextResponse.json(
      { error: forbidden ? "Vous n’êtes pas autorisé à supprimer ce quiz." : "Impossible de supprimer le quiz." },
      { status: forbidden ? 403 : 400 }
    );
  }

  return NextResponse.json({ success: true });
}