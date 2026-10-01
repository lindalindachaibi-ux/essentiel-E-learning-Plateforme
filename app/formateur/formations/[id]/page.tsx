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
  params: { id: string };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=/admin/formations/${params.id}`);

  const { data: formation } = await supabase
    .from("formations")
    .select("id, titre")
    .eq("id", params.id)
    .eq("formateur_id", user.id)
    .single();

  if (!formation) notFound();

  const { data: modulesData } = await supabase
    .from("modules")
    .select("id, titre, description, image_url, video_url, audio_url, position, chapitres(id, titre, description, image_url, video_url, audio_url, position, lecons(id, titre, description, contenu, image_url, video_url, audio_url, pdf_url, duree_minutes, position, is_published))")
    .eq("formation_id", formation.id)
    .order("position");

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
    />
  );
}
