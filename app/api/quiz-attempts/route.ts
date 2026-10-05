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
    answers?: Record<string, string | string[]>;
  };
  const quizId = payload.quizId;
  const answers = payload.answers;

  if (!quizId || !answers || typeof answers !== "object") {
    return NextResponse.json({ error: "Réponses invalides." }, { status: 400 });
  }

  const { data: result, error } = await supabase.rpc("submit_module_quiz", {
    p_quiz_id: quizId,
    p_reponses: answers,
  });
  if (error || !result) {
    return NextResponse.json(
      { error: error?.message.includes("Every question") ? "Répondez à toutes les questions." : "Impossible de corriger ce quiz." },
      { status: error?.message.includes("access denied") ? 403 : 400 }
    );
  }

  return NextResponse.json(result);
}