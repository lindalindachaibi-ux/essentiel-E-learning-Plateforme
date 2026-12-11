"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../../lib/supabase/client";
import AssetUploadField from "../../AssetUploadField";
import LessonContentEditor from "../../../../components/LessonContentEditor";
import { parseLessonContent, serializeLessonContent, type LessonTable } from "../../../../lib/lesson-content";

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

type QuizModule = {
  id: string;
  titre: string;
  position: number;
  quiz: { id: string; titre: string; score_passage: number; questionCount: number } | null;
};

type LessonDraft = {
  titre: string;
  description: string;
  contenu: string;
  tableau: LessonTable | null;
  image_url: string;
  video_url: string;
  audio_url: string;
  pdf_url: string;
  duree_minutes: string;
  position: string;
  is_published: boolean;
};

const EMPTY_LESSON: LessonDraft = {
  titre: "",
  description: "",
  contenu: "",
  tableau: null,
  image_url: "",
  video_url: "",
  audio_url: "",
  pdf_url: "",
  duree_minutes: "",
  position: "1",
  is_published: true,
};

export default function ContentManager({
  formationId,
  formationTitre,
  courseModules,
  coursId,
  quizModules,
}: {
  formationId: string;
  formationTitre: string;
  courseModules: CourseModule[];
  coursId: string | null;
  quizModules: QuizModule[];
}) {
  const router = useRouter();
  const supabase = createClient();
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(courseModules[0]?.id ?? null);
  const [moduleTitle, setModuleTitle] = useState(courseModules[0]?.titre ?? formationTitre);
  const [moduleDescription, setModuleDescription] = useState(courseModules[0]?.description ?? "");
  const [moduleImageUrl, setModuleImageUrl] = useState(courseModules[0]?.image_url ?? "");
  const [moduleVideoUrl, setModuleVideoUrl] = useState(courseModules[0]?.video_url ?? "");
  const [moduleAudioUrl, setModuleAudioUrl] = useState(courseModules[0]?.audio_url ?? "");
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(courseModules[0]?.id ?? null);
  const [chapterEditor, setChapterEditor] = useState<{ id: string | null; titre: string; description: string; image_url: string; video_url: string; audio_url: string; position: string } | null>(null);
  const [lessonEditor, setLessonEditor] = useState<{ chapterId: string; lessonId: string | null; draft: LessonDraft } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const courseModule = courseModules.find((module) => module.id === selectedModuleId) ?? null;

  function selectModule(module: CourseModule) {
    setSelectedModuleId(module.id);
    setExpandedModuleId(module.id);
    setModuleTitle(module.titre);
    setModuleDescription(module.description ?? "");
    setModuleImageUrl(module.image_url ?? "");
    setModuleVideoUrl(module.video_url ?? "");
    setModuleAudioUrl(module.audio_url ?? "");
    setChapterEditor(null);
    setLessonEditor(null);
    setError(null);
  }

  function startNewModule() {
    setSelectedModuleId(null);
    setExpandedModuleId(null);
    setModuleTitle("");
    setModuleDescription("");
    setModuleImageUrl("");
    setModuleVideoUrl("");
    setModuleAudioUrl("");
    setChapterEditor(null);
    setLessonEditor(null);
    setError(null);
  }

  async function saveModule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    const result = courseModule
      ? await supabase.from("modules").update({ titre: moduleTitle.trim(), description: moduleDescription.trim() || null, image_url: moduleImageUrl || null, video_url: moduleVideoUrl || null, audio_url: moduleAudioUrl || null }).eq("id", courseModule.id)
      : await supabase.from("modules").insert({ formation_id: formationId, titre: moduleTitle.trim(), description: moduleDescription.trim() || null, image_url: moduleImageUrl || null, video_url: moduleVideoUrl || null, audio_url: moduleAudioUrl || null, position: courseModules.length + 1 }).select("id").single();

    if (result.error) {
      setError("Impossible d’enregistrer le module. Vérifiez que la migration formateur a été appliquée.");
      setBusy(false);
      return;
    }

    if (!courseModule && result.data) {
      setSelectedModuleId(result.data.id);
      setExpandedModuleId(result.data.id);
    }
    setBusy(false);
    router.refresh();
  }

  function openChapter(chapter?: Chapter) {
    setChapterEditor(chapter
      ? { id: chapter.id, titre: chapter.titre, description: chapter.description ?? "", image_url: chapter.image_url ?? "", video_url: chapter.video_url ?? "", audio_url: chapter.audio_url ?? "", position: String(chapter.position) }
      : { id: null, titre: "", description: "", image_url: "", video_url: "", audio_url: "", position: String((courseModule?.chapitres.length ?? 0) + 1) });
    setLessonEditor(null);
    setError(null);
  }

  async function saveChapter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!courseModule || !chapterEditor) return;

    setBusy(true);
    setError(null);
    const values = {
      titre: chapterEditor.titre.trim(),
      description: chapterEditor.description.trim() || null,
      image_url: chapterEditor.image_url || null,
      video_url: chapterEditor.video_url || null,
      audio_url: chapterEditor.audio_url || null,
      position: Number(chapterEditor.position),
    };
    const result = chapterEditor.id
      ? await supabase.from("chapitres").update(values).eq("id", chapterEditor.id)
      : await supabase.from("chapitres").insert({ ...values, module_id: courseModule.id });

    if (result.error) {
      setError("Impossible d’enregistrer le chapitre. Vérifiez que son numéro n’est pas déjà utilisé.");
      setBusy(false);
      return;
    }

    setChapterEditor(null);
    setBusy(false);
    router.refresh();
  }

  async function deleteChapter(chapter: Chapter) {
    if (!window.confirm(`Supprimer « ${chapter.titre} » et toutes ses leçons ?`)) return;
    setBusy(true);
    setError(null);
    const { error: deleteError } = await supabase.from("chapitres").delete().eq("id", chapter.id);
    if (deleteError) {
      setError("Impossible de supprimer ce chapitre.");
      setBusy(false);
      return;
    }
    setBusy(false);
    router.refresh();
  }

  function openLesson(chapter: Chapter, lesson?: Lesson) {
    const lessonContent = parseLessonContent(lesson?.contenu ?? "");
    setLessonEditor({
      chapterId: chapter.id,
      lessonId: lesson?.id ?? null,
      draft: lesson
        ? {
            titre: lesson.titre,
            description: lesson.description ?? "",
            contenu: lessonContent.text,
            tableau: lessonContent.table,
            image_url: lesson.image_url ?? "",
            video_url: lesson.video_url ?? "",
            audio_url: lesson.audio_url ?? "",
            pdf_url: lesson.pdf_url ?? "",
            duree_minutes: lesson.duree_minutes === null ? "" : String(lesson.duree_minutes),
            position: String(lesson.position),
            is_published: lesson.is_published,
          }
        : { ...EMPTY_LESSON, position: String(chapter.lecons.length + 1) },
    });
    setChapterEditor(null);
    setError(null);
  }

  async function saveLesson(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lessonEditor) return;

    const duration = lessonEditor.draft.duree_minutes === "" ? null : Number(lessonEditor.draft.duree_minutes);
    const position = Number(lessonEditor.draft.position);
    if (!lessonEditor.draft.titre.trim() || !Number.isInteger(position) || position < 1) {
      setError("Renseignez le titre et un numéro de leçon valide.");
      return;
    }
    if (duration !== null && (!Number.isInteger(duration) || duration < 1)) {
      setError("La durée doit être un nombre de minutes positif.");
      return;
    }

    setBusy(true);
    setError(null);
    const values = {
      titre: lessonEditor.draft.titre.trim(),
      description: lessonEditor.draft.description.trim() || null,
      contenu: serializeLessonContent(lessonEditor.draft.contenu, lessonEditor.draft.tableau) || null,
      image_url: lessonEditor.draft.image_url || null,
      video_url: lessonEditor.draft.video_url.trim() || null,
      audio_url: lessonEditor.draft.audio_url.trim() || null,
      pdf_url: lessonEditor.draft.pdf_url.trim() || null,
      duree_minutes: duration,
      position,
      is_published: lessonEditor.draft.is_published,
    };
    const result = lessonEditor.lessonId
      ? await supabase.from("lecons").update(values).eq("id", lessonEditor.lessonId)
      : await supabase.from("lecons").insert({ ...values, chapitre_id: lessonEditor.chapterId });

    if (result.error) {
      setError("Impossible d’enregistrer la leçon. Vérifiez que ce numéro n’est pas déjà utilisé dans le chapitre.");
      setBusy(false);
      return;
    }

    setLessonEditor(null);
    setBusy(false);
    router.refresh();
  }

  async function deleteLesson(lesson: Lesson) {
    if (!window.confirm(`Supprimer la leçon « ${lesson.titre} » ?`)) return;
    setBusy(true);
    setError(null);
    const { error: deleteError } = await supabase.from("lecons").delete().eq("id", lesson.id);
    if (deleteError) {
      setError("Impossible de supprimer cette leçon.");
      setBusy(false);
      return;
    }
    setBusy(false);
    router.refresh();
  }

  const inputClass = "mt-1 w-full border border-olive-200 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-gold-500";
  const labelClass = "block text-xs font-semibold uppercase tracking-[0.12em] text-olive-700";

  return (
    <main className="min-h-screen bg-beige-100 px-5 py-8 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/admin" className="text-xs font-semibold uppercase tracking-[0.14em] text-olive-700 hover:text-gold-600">← Retour au tableau de bord</Link>
        <header className="mt-6 border-b border-olive-200 pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">Contenu pédagogique</p>
          <h1 className="mt-2 text-4xl text-olive-800">{formationTitre}</h1>
          <p className="mt-2 text-sm text-ink/60">Organisez le module, les chapitres et les leçons de cette formation.</p>
        </header>

        {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <section className="mt-8 border border-olive-200 bg-white/70 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Modules de la formation</p>
              <h2 className="mt-1 text-2xl text-olive-800">{courseModules.length} module{courseModules.length > 1 ? "s" : ""}</h2>
            </div>
            <button type="button" disabled={busy} onClick={startNewModule} className="bg-olive-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-gold-600 disabled:opacity-50">+ Ajouter un module</button>
          </div>
          {courseModules.length > 0 && (
            <div className="mt-5 space-y-2">
              {[...courseModules].sort((a, b) => a.position - b.position).map((module) => {
                const isExpanded = expandedModuleId === module.id;
                const quizModule = quizModules.find((item) => item.position === module.position);
                return (
                  <div key={module.id} className="space-y-2">
                    <div className="flex items-center justify-between gap-3 border border-olive-200 bg-[#fffdf8] px-4 py-3">
                      <button type="button" onClick={() => selectModule(module)} className="min-w-0 flex-1 text-left">
                        <span className="mr-3 text-xs font-semibold text-gold-600">Module {module.position}</span>
                        <span className="text-sm font-semibold text-olive-800">{module.titre}</span>
                      </button>
                      <button type="button" aria-label={isExpanded ? `Fermer ${module.titre}` : `Ouvrir ${module.titre}`} onClick={() => { selectModule(module); setExpandedModuleId(isExpanded ? null : module.id); }} className="px-2 text-xl leading-none text-olive-700 hover:text-gold-600">
                        {isExpanded ? "⌃" : "⌄"}
                      </button>
                    </div>
                    {coursId && quizModule && (
                      <div className="ml-4 flex flex-col gap-3 border-l-2 border-gold-500 bg-white/70 px-4 py-3 sm:ml-8 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-600">Quiz du module {module.position}</p>
                          <p className="mt-1 text-sm text-olive-800">
                            {quizModule.quiz
                              ? `${quizModule.quiz.titre} · ${quizModule.quiz.questionCount} question${quizModule.quiz.questionCount > 1 ? "s" : ""} · Réussite à ${quizModule.quiz.score_passage} %`
                              : "Aucun quiz créé pour ce module"}
                          </p>
                        </div>
                        <Link href={`/admin/cours/${coursId}/modules/${quizModule.id}/quiz`} className="inline-flex justify-center border border-olive-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-olive-700 hover:bg-olive-50">
                          {quizModule.quiz ? "Modifier le quiz" : "Créer le quiz de ce module"}
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <form onSubmit={saveModule} className="mt-8 border border-olive-200 bg-white/70 p-5 md:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">{courseModule ? `Module ${courseModule.position}` : "Nouveau module"}</p>
              <h2 className="mt-1 text-2xl text-olive-800">{courseModule ? "Modifier le module" : "Créer le module"}</h2>
            </div>
            <button type="submit" disabled={busy || !moduleTitle.trim()} className="bg-olive-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-gold-600 disabled:opacity-50">{busy ? "Enregistrement..." : courseModule ? "Enregistrer" : "Créer le module"}</button>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className={labelClass}>Titre du module<input required value={moduleTitle} onChange={(event) => setModuleTitle(event.target.value)} className={inputClass} /></label>
            <label className={labelClass}>Description<textarea rows={2} value={moduleDescription} onChange={(event) => setModuleDescription(event.target.value)} className={inputClass} /></label>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <AssetUploadField label="Image du module" kind="image" folder={`formations/${formationId}/module`} accept="image/jpeg,image/png,image/webp,image/gif" value={moduleImageUrl} onChange={setModuleImageUrl} />
            <AssetUploadField label="Vidéo du module" kind="video" folder={`formations/${formationId}/module`} accept="video/mp4,video/webm" value={moduleVideoUrl} onChange={setModuleVideoUrl} />
            <AssetUploadField label="Audio du module" kind="audio" folder={`formations/${formationId}/module`} accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg" value={moduleAudioUrl} onChange={setModuleAudioUrl} />
          </div>
        </form>

        {courseModule && expandedModuleId === courseModule.id && (
          <section className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-olive-200 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-600">Structure du parcours</p>
                <h2 className="mt-1 text-3xl text-olive-800">Chapitres et leçons</h2>
              </div>
              <button type="button" disabled={busy} onClick={() => openChapter()} className="border border-olive-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-olive-700 hover:bg-olive-50 disabled:opacity-50">+ Ajouter un chapitre</button>
            </div>

            {chapterEditor?.id === null && (
              <form onSubmit={saveChapter} className="mt-5 grid gap-3 border border-olive-200 bg-white/70 p-4 md:grid-cols-[1fr_1.5fr_100px_auto] md:items-end">
                <label className={labelClass}>Titre<input required value={chapterEditor.titre} onChange={(event) => setChapterEditor({ ...chapterEditor, titre: event.target.value })} className={inputClass} /></label>
                <label className={labelClass}>Description<input value={chapterEditor.description} onChange={(event) => setChapterEditor({ ...chapterEditor, description: event.target.value })} className={inputClass} /></label>
                <label className={labelClass}>Position<input type="number" min="1" required value={chapterEditor.position} onChange={(event) => setChapterEditor({ ...chapterEditor, position: event.target.value })} className={inputClass} /></label>
                <div className="flex gap-2"><button type="submit" disabled={busy} className="bg-olive-700 px-3 py-2.5 text-xs font-semibold text-white disabled:opacity-50">Enregistrer</button><button type="button" onClick={() => setChapterEditor(null)} className="px-2 text-xs text-ink/60">Annuler</button></div>
                <div className="grid gap-4 md:col-span-4 md:grid-cols-3">
                  <AssetUploadField label="Image du chapitre" kind="image" folder={`formations/${formationId}/chapters/new`} accept="image/jpeg,image/png,image/webp,image/gif" value={chapterEditor.image_url} onChange={(url) => setChapterEditor((current) => current ? { ...current, image_url: url } : current)} />
                  <AssetUploadField label="Vidéo du chapitre" kind="video" folder={`formations/${formationId}/chapters/new`} accept="video/mp4,video/webm" value={chapterEditor.video_url} onChange={(url) => setChapterEditor((current) => current ? { ...current, video_url: url } : current)} />
                  <AssetUploadField label="Audio du chapitre" kind="audio" folder={`formations/${formationId}/chapters/new`} accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg" value={chapterEditor.audio_url} onChange={(url) => setChapterEditor((current) => current ? { ...current, audio_url: url } : current)} />
                </div>
              </form>
            )}

            {courseModule.chapitres.length === 0 && !chapterEditor && <p className="mt-5 text-sm text-ink/60">Aucun chapitre pour le moment.</p>}
            <div className="mt-5 space-y-5">
              {[...courseModule.chapitres].sort((a, b) => a.position - b.position).map((chapter) => (
                <article key={chapter.id} className="border border-olive-200 bg-white/70 p-5 md:p-6">
                  {chapterEditor?.id === chapter.id ? (
                    <form onSubmit={saveChapter} className="grid gap-3 md:grid-cols-[1fr_1.5fr_100px_auto] md:items-end">
                      <label className={labelClass}>Titre<input required value={chapterEditor.titre} onChange={(event) => setChapterEditor({ ...chapterEditor, titre: event.target.value })} className={inputClass} /></label>
                      <label className={labelClass}>Description<input value={chapterEditor.description} onChange={(event) => setChapterEditor({ ...chapterEditor, description: event.target.value })} className={inputClass} /></label>
                      <label className={labelClass}>Position<input type="number" min="1" required value={chapterEditor.position} onChange={(event) => setChapterEditor({ ...chapterEditor, position: event.target.value })} className={inputClass} /></label>
                      <div className="flex gap-2"><button type="submit" disabled={busy} className="bg-olive-700 px-3 py-2.5 text-xs font-semibold text-white disabled:opacity-50">Enregistrer</button><button type="button" onClick={() => setChapterEditor(null)} className="px-2 text-xs text-ink/60">Annuler</button></div>
                      <div className="grid gap-4 md:col-span-4 md:grid-cols-3">
                        <AssetUploadField label="Image du chapitre" kind="image" folder={`formations/${formationId}/chapters/${chapterEditor.id}`} accept="image/jpeg,image/png,image/webp,image/gif" value={chapterEditor.image_url} onChange={(url) => setChapterEditor((current) => current ? { ...current, image_url: url } : current)} />
                        <AssetUploadField label="Vidéo du chapitre" kind="video" folder={`formations/${formationId}/chapters/${chapterEditor.id}`} accept="video/mp4,video/webm" value={chapterEditor.video_url} onChange={(url) => setChapterEditor((current) => current ? { ...current, video_url: url } : current)} />
                        <AssetUploadField label="Audio du chapitre" kind="audio" folder={`formations/${formationId}/chapters/${chapterEditor.id}`} accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg" value={chapterEditor.audio_url} onChange={(url) => setChapterEditor((current) => current ? { ...current, audio_url: url } : current)} />
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-olive-100 pb-4">
                      <div className="flex gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#ead6a6] text-sm font-semibold text-olive-900">{chapter.position}</span>
                        <div><h3 className="text-xl text-olive-800">{chapter.titre}</h3>{chapter.description && <p className="mt-1 text-sm text-ink/60">{chapter.description}</p>}</div>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" disabled={busy} onClick={() => openChapter(chapter)} className="border border-olive-200 px-3 py-2 text-xs text-olive-700 hover:bg-olive-50 disabled:opacity-50">Modifier</button>
                        <button type="button" disabled={busy} onClick={() => deleteChapter(chapter)} className="border border-red-200 px-3 py-2 text-xs text-red-700 hover:bg-red-50 disabled:opacity-50">Supprimer</button>
                      </div>
                    </div>
                  )}

                  {lessonEditor?.chapterId === chapter.id && (
                    <form onSubmit={saveLesson} className="mt-5 border border-gold-500/50 bg-[#fffdf8] p-4">
                      <h4 className="text-lg text-olive-800">{lessonEditor.lessonId ? "Modifier la leçon" : "Nouvelle leçon"}</h4>
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <label className={labelClass}>Titre<input required value={lessonEditor.draft.titre} onChange={(event) => setLessonEditor({ ...lessonEditor, draft: { ...lessonEditor.draft, titre: event.target.value } })} className={inputClass} /></label>
                        <label className={labelClass}>Description<input value={lessonEditor.draft.description} onChange={(event) => setLessonEditor({ ...lessonEditor, draft: { ...lessonEditor.draft, description: event.target.value } })} className={inputClass} /></label>
                        <LessonContentEditor
                          value={lessonEditor.draft.contenu}
                          onChange={(contenu) => setLessonEditor((current) => current ? { ...current, draft: { ...current.draft, contenu } } : current)}
                          table={lessonEditor.draft.tableau}
                          onTableChange={(tableau) => setLessonEditor((current) => current ? { ...current, draft: { ...current.draft, tableau } } : current)}
                        />

                        <div className="md:col-span-2">
                          <AssetUploadField
                            label="Image de la leçon"
                            kind="image"
                            folder={`formations/${formationId}/lessons/${lessonEditor.chapterId}`}
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            value={lessonEditor.draft.image_url}
                            onChange={(url) => setLessonEditor((current) => current ? { ...current, draft: { ...current.draft, image_url: url } } : current)}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <AssetUploadField
                            label="Vidéo"
                            kind="video"
                            folder={`formations/${formationId}/lessons/${lessonEditor.chapterId}`}
                            accept="video/mp4,video/webm"
                            value={lessonEditor.draft.video_url}
                            onChange={(url) => setLessonEditor((current) => current ? { ...current, draft: { ...current.draft, video_url: url } } : current)}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <AssetUploadField
                            label="Audio"
                            kind="audio"
                            folder={`formations/${formationId}/lessons/${lessonEditor.chapterId}`}
                            accept="audio/*"
                            value={lessonEditor.draft.audio_url}
                            onChange={(url) => setLessonEditor((current) => current ? { ...current, draft: { ...current.draft, audio_url: url } } : current)}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <AssetUploadField
                            label="PDF"
                            kind="pdf"
                            folder={`formations/${formationId}/lessons/${lessonEditor.chapterId}`}
                            accept="application/pdf,.pdf"
                            value={lessonEditor.draft.pdf_url}
                            onChange={(url) => setLessonEditor((current) => current ? { ...current, draft: { ...current.draft, pdf_url: url } } : current)}
                          />
                        </div>

                        <label className={labelClass}>Durée (minutes)<input type="number" min="1" value={lessonEditor.draft.duree_minutes} onChange={(event) => setLessonEditor({ ...lessonEditor, draft: { ...lessonEditor.draft, duree_minutes: event.target.value } })} className={inputClass} /></label>
                        <label className={labelClass}>Position<input type="number" min="1" required value={lessonEditor.draft.position} onChange={(event) => setLessonEditor({ ...lessonEditor, draft: { ...lessonEditor.draft, position: event.target.value } })} className={inputClass} /></label>
                        <label className="flex items-center gap-3 border border-olive-100 px-3 py-3 text-sm text-olive-800 md:col-span-2"><input type="checkbox" checked={lessonEditor.draft.is_published} onChange={(event) => setLessonEditor({ ...lessonEditor, draft: { ...lessonEditor.draft, is_published: event.target.checked } })} className="h-4 w-4 accent-[#536044]" />Leçon visible aux élèves</label>
                      </div>
                      <div className="mt-4 flex gap-3"><button type="submit" disabled={busy} className="bg-olive-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-gold-600 disabled:opacity-50">{busy ? "Enregistrement..." : "Enregistrer la leçon"}</button><button type="button" onClick={() => setLessonEditor(null)} className="px-3 py-2 text-xs text-ink/60">Annuler</button></div>
                    </form>
                  )}

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <h4 className="text-sm font-semibold text-olive-800">Leçons <span className="font-normal text-ink/50">{chapter.lecons.length}</span></h4>
                    <button type="button" disabled={busy} onClick={() => openLesson(chapter)} className="text-xs font-semibold text-olive-700 hover:text-gold-600 disabled:opacity-50">+ Ajouter une leçon</button>
                  </div>
                  {chapter.lecons.length > 0 && (
                    <ol className="mt-3 divide-y divide-olive-100">
                      {[...chapter.lecons].sort((a, b) => a.position - b.position).map((lesson) => (
                        <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                          <div><p className="text-sm text-olive-800">{lesson.position}. {lesson.titre}</p><p className="mt-1 text-xs text-ink/50">{lesson.duree_minutes ? `${lesson.duree_minutes} min · ` : ""}{lesson.is_published ? "Publiée" : "Brouillon"}</p></div>
                          <div className="flex gap-2"><button type="button" disabled={busy} onClick={() => openLesson(chapter, lesson)} className="border border-olive-200 px-3 py-2 text-xs text-olive-700 hover:bg-olive-50 disabled:opacity-50">Modifier</button><button type="button" disabled={busy} onClick={() => deleteLesson(lesson)} className="border border-red-200 px-3 py-2 text-xs text-red-700 hover:bg-red-50 disabled:opacity-50">Supprimer</button></div>
                        </li>
                      ))}
                    </ol>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}