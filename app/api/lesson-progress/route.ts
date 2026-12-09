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

  let payload: { formationId?: string; lessonId?: string; completed?: boolean };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (
    !payload.formationId ||
    !payload.lessonId ||
    typeof payload.completed !== "boolean"
  ) {
    return NextResponse.json({ error: "Progression invalide." }, { status: 400 });
  }

  const { data: progression, error } = await supabase.rpc("set_lesson_progress", {
    p_formation_id: payload.formationId,
    p_lecon_id: payload.lessonId,
    p_completed: payload.completed,
  });

  if (error) {
    return NextResponse.json({ error: "Impossible d'enregistrer la progression." }, { status: 400 });
  }

  return NextResponse.json({ progression });
}
