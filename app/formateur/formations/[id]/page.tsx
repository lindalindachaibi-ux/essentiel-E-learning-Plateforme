import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../../lib/supabase/server";
import ContentManager from "./ContentManager";

type Lesson = {
  id: string;
  titre: string;
  description: string | null;
  contenu: string | null;
  image_url: string | null;
  video_url: string | null;
  audio_url: string | null;
  pdf_url: string | null;
  duree_minutes: number | null;
  position: number;
  is_published: boolean;
};

type Chapter = {
  id: string;
  titre: string;
  description: string | null;
  image_url: string | null;
  video_url: string | null;
  audio_url: string | null;
  position: number;
  lecons: Lesson[];
};

type CourseModule = {
  id: string;
  titre: string;
  description: string | null;
  image_url: string | null;
  video_url: string | null;
  audio_url: string | null;
  position: number;
  chapitres: Chapter[];
};

export default async function FormateurFormationContentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: formationId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=/admin/formations/${formationId}`);

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin" && profile?.role !== "formateur") redirect("/attente-acces");

  let formationQuery = supabase
    .from("formations")
    .select("id, titre")
    .eq("id", formationId);
  if (profile.role !== "admin") formationQuery = formationQuery.eq("formateur_id", user.id);
  const { data: formation } = await formationQuery.single();

  if (!formation) notFound();

  const { data: modulesData } = await supabase
    .from("modules")
    .select("id, titre, description, image_url, video_url, audio_url, position, chapitres(id, titre, description, image_url, video_url, audio_url, position, lecons(id, titre, description, contenu, image_url, video_url, audio_url, pdf_url, duree_minutes, position, is_published))")
    .eq("formation_id", formation.id)
    .order("position");

  const { data: coursData } = await supabase
    .from("cours")
    .select("id, formation_modules(id, titre, position, module_quizzes(id, titre, score_passage, quiz_questions(id)))")
    .eq("formation_id", formation.id)
    .maybeSingle();

  const quizModules = (coursData?.formation_modules ?? []).map((module) => {
    const quizValue = module.module_quizzes;
    const quiz = Array.isArray(quizValue) ? quizValue[0] ?? null : quizValue;
    return {
      id: module.id,
      titre: module.titre,
      position: module.position,
      quiz: quiz ? {
        id: quiz.id,
        titre: quiz.titre,
        score_passage: quiz.score_passage,
        questionCount: quiz.quiz_questions?.length ?? 0,
      } : null,
    };
  });

  const courseModules = ((modulesData ?? []) as unknown as CourseModule[]).map((courseModule) => ({
    ...courseModule,
    chapitres: ((courseModule.chapitres ?? []) as Chapter[]).map((chapter) => ({
          ...chapter,
          lecons: chapter.lecons ?? [],
        })),
  }));

  return (
    <ContentManager
      formationId={formation.id}
      formationTitre={formation.titre}
      courseModules={courseModules}
      coursId={coursData?.id ?? null}
      quizModules={quizModules}
    />
  );
}
