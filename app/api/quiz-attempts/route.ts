import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";
import { sendCertificateByEmail } from "../../../lib/certificates/email";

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

  // ▼ BLOC MODIFIÉ : messages d'erreur clairs, dont "trop de tentatives"
  if (error || !result) {
    const msg = error?.message ?? "";
    let message = "Impossible de corriger ce quiz.";
    let status = 400;

    if (msg.includes("Every question")) {
      message = "Répondez à toutes les questions.";
    } else if (msg.includes("Too many attempts")) {
      message = "Trop de tentatives. Réessayez dans une heure.";
      status = 429;
    } else if (msg.includes("access denied")) {
      status = 403;
    }

    return NextResponse.json({ error: message }, { status });
  }
  // ▲ FIN DU BLOC MODIFIÉ

  if (typeof result.score === "number" && result.score === 100) {
    const { data: quiz } = await supabase
      .from("module_quizzes")
      .select("formation_modules(cours(formation_id))")
      .eq("id", quizId)
      .maybeSingle();

    const formationRelation = quiz?.formation_modules as
      | { cours: { formation_id: string }[] | null }[]
      | null;
    const formationId = formationRelation?.[0]?.cours?.[0]?.formation_id;

    if (formationId) {
      try {
        await sendCertificateByEmail(supabase, user, formationId);
      } catch (emailError) {
        console.error("[certificate-email] Envoi impossible:", emailError);
      }
    }
  }

  return NextResponse.json(result);
}