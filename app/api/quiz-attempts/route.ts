import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const payload = (await request.json()) as {
    quizId?: string;
    answers?: Record<string, string>;
  };
  const quizId = payload.quizId;
  const answers = payload.answers;

  if (!quizId || !answers || typeof answers !== "object") {
    return NextResponse.json({ error: "Réponses invalides." }, { status: 400 });
  }

  const { data: quiz } = await supabase
    .from("module_quizzes")
    .select("id, score_passage")
    .eq("id", quizId)
    .single();

  if (!quiz) {
    return NextResponse.json({ error: "Quiz introuvable." }, { status: 404 });
  }

  const { data: questions, error: questionsError } = await supabase
    .from("quiz_questions")
    .select("id, quiz_options(id, est_correcte)")
    .eq("quiz_id", quizId);

  if (questionsError || !questions?.length) {
    return NextResponse.json({ error: "Impossible de corriger le quiz." }, { status: 500 });
  }

  const allAnswered = questions.every((question) => answers[question.id]);
  if (!allAnswered) {
    return NextResponse.json({ error: "Répondez à toutes les questions." }, { status: 400 });
  }

  const correct = questions.reduce((total, question) => {
    const selected = question.quiz_options.find((option) => option.id === answers[question.id]);
    return total + (selected?.est_correcte ? 1 : 0);
  }, 0);
  const score = Math.round((correct / questions.length) * 100);

  const { error: insertError } = await supabase.from("quiz_attempts").insert({
    eleve_id: user.id,
    quiz_id: quizId,
    score,
  });

  if (insertError) {
    return NextResponse.json({ error: "Impossible d'enregistrer votre résultat." }, { status: 500 });
  }

  return NextResponse.json({
    score,
    correct,
    total: questions.length,
    scorePassage: quiz.score_passage,
  });
}