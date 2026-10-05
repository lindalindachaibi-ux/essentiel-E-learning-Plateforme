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