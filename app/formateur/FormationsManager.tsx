"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";
import AssetUploadField from "./AssetUploadField";

type Formation = {
  id: string;
  titre: string;
  slug: string;
  description: string | null;
  programme: string | null;
  prix: number;
  image_url: string | null;
  mode: string;
  score_passage: number;
  is_published: boolean;
};

type Draft = {
  titre: string;
  slug: string;
  description: string;
  programme: string;
  prix: string;
  image_url: string;
  mode: "en_ligne" | "hybride";
  score_passage: string;
  is_published: boolean;
};

const EMPTY_DRAFT: Draft = {
  titre: "",
  slug: "",
  description: "",
  programme: "",
  prix: "0",
  image_url: "",
  mode: "en_ligne",
  score_passage: "80",
  is_published: false,
};

function toDraft(formation: Formation): Draft {
  return {
    titre: formation.titre,
    slug: formation.slug,
    description: formation.description ?? "",
    programme: formation.programme ?? "",
    prix: String(formation.prix),
    image_url: formation.image_url ?? "",
    mode: formation.mode === "hybride" ? "hybride" : "en_ligne",
    score_passage: String(formation.score_passage),
    is_published: formation.is_published,
  };
}

function PlusIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path d="m12.8 4.2 3 3M4 16l3.2-.7L16 6.5 13.5 4 4.7 12.8 4 16Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path d="M4.5 6h11m-9.5 0 .6 10h7.8L15 6M8 6V4h4v2m-3 3v4m2-4v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path d="M3.5 4.5h5a2 2 0 0 1 2 2v9a2 2 0 0 0-2-2h-5v-9Zm13 0h-5a2 2 0 0 0-2 2v9a2 2 0 0 1 2-2h5v-9Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export default function FormationsManager({
  formations,
  title = "Mes formations",
  eyebrow = "Catalogue propriétaire",
}: {
  formations: Formation[];
  title?: string;
  eyebrow?: string;
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [editorOpen, setEditorOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const editorRef = useRef<HTMLFormElement>(null);
  const supabase = createClient();

  useEffect(() => {
    if (editorOpen) {
      editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [editorOpen]);

  function openNewFormation() {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setError(null);
    setEditorOpen(true);
  }

  function openEditFormation(formation: Formation) {
    setEditingId(formation.id);
    setDraft(toDraft(formation));
    setError(null);
    setEditorOpen(true);
  }

  async function saveFormation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const price = Number(draft.prix);
    const passingScore = Number(draft.score_passage);
    if (!draft.titre.trim() || !draft.slug.trim() || !Number.isFinite(price) || price < 0) {
      setError("Renseignez le titre, le slug et un prix valide.");
      return;
    }
    if (!Number.isInteger(passingScore) || passingScore < 0 || passingScore > 100) {
      setError("Le score de réussite doit être compris entre 0 et 100.");
      return;
    }

    setBusy(true);
    const values = {
      titre: draft.titre.trim(),
      slug: draft.slug.trim(),
      description: draft.description.trim() || null,
      programme: draft.programme.trim() || null,
      prix: price,
      image_url: draft.image_url.trim() || null,
      mode: draft.mode,
      score_passage: passingScore,
      is_published: draft.is_published,
    };

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Votre session a expiré. Reconnectez-vous.");
      setBusy(false);
      return;
    }

    const result = editingId
      ? await supabase.from("formations").update(values).eq("id", editingId)
      : await supabase.from("formations").insert({ ...values, formateur_id: user.id });

    if (result.error) {
      setError(result.error.message.includes("formations_slug_key")
        ? "Ce slug est déjà utilisé. Choisissez-en un autre."
        : "La formation n’a pas pu être enregistrée. Vérifiez le slug et réessayez.");
      setBusy(false);
      return;
    }

    setBusy(false);
    setEditorOpen(false);
    router.refresh();
  }

  async function togglePublished(formation: Formation) {
    setError(null);
    setBusy(true);
    const { error: updateError } = await supabase
      .from("formations")
      .update({ is_published: !formation.is_published })
      .eq("id", formation.id);

    if (updateError) {
      setError("Impossible de modifier la publication de cette formation.");
      setBusy(false);
      return;
    }

    setBusy(false);
    router.refresh();
  }

  async function deleteFormation(formation: Formation) {
    if (!window.confirm(`Supprimer « ${formation.titre} » ? Cette action est définitive.`)) return;

    setError(null);
    setBusy(true);
    const { error: deleteError } = await supabase
      .from("formations")
      .delete()
      .eq("id", formation.id);

    if (deleteError) {
      setError("Suppression impossible: cette formation a peut-être déjà des inscriptions.");
      setBusy(false);
      return;
    }

    setBusy(false);
    router.refresh();
  }

  function updateDraft<Key extends keyof Draft>(key: Key, value: Draft[Key]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  const inputClass = "mt-1 w-full border border-olive-200 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-gold-500";
  const labelClass = "block text-xs font-semibold uppercase tracking-[0.12em] text-olive-700";
  const publishedCount = formations.filter((formation) => formation.is_published).length;

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-t-2xl border border-olive-200 bg-white/80 px-5 py-5 sm:px-7">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">{eyebrow}</p>
          <h2 className="mt-1 text-3xl text-olive-800">{title}</h2>
          <p className="mt-1 text-xs text-ink/55">
            {formations.length} formation{formations.length === 1 ? "" : "s"} · {publishedCount} publiée{publishedCount === 1 ? "" : "s"}
          </p>
        </div>
        <button
          type="button"
          onClick={openNewFormation}
          className="inline-flex items-center gap-2 rounded-lg bg-olive-700 px-4 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-white shadow-sm transition hover:bg-olive-800 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
        >
          <PlusIcon />
          Créer une formation
        </button>
      </div>

      <div className="rounded-b-2xl border-x border-b border-olive-200 bg-olive-50/40 p-4 sm:p-6">
      {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {editorOpen && (
        <form ref={editorRef} onSubmit={saveFormation} className="mb-6 scroll-mt-6 rounded-xl border border-olive-200 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-olive-100 pb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Édition du catalogue</p>
              <h3 className="mt-1 text-2xl text-olive-800">{editingId ? "Modifier la formation" : "Nouvelle formation"}</h3>
            </div>
            <button type="button" onClick={() => setEditorOpen(false)} aria-label="Fermer le formulaire" className="px-2 text-xl text-olive-700 hover:text-gold-600">×</button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className={labelClass}>
              Titre
              <input required value={draft.titre} onChange={(event) => updateDraft("titre", event.target.value)} className={inputClass} />
            </label>
            <label className={labelClass}>
              Slug URL
              <input required value={draft.slug} onChange={(event) => updateDraft("slug", event.target.value)} placeholder="nutrition-professionnelle" className={inputClass} />
            </label>
            <label className={`${labelClass} md:col-span-2`}>
              Description
              <textarea rows={3} value={draft.description} onChange={(event) => updateDraft("description", event.target.value)} className={inputClass} />
            </label>
            <label className={`${labelClass} md:col-span-2`}>
              Programme
              <textarea rows={4} value={draft.programme} onChange={(event) => updateDraft("programme", event.target.value)} className={inputClass} />
            </label>
            <label className={labelClass}>
              Prix (DT)
              <input type="number" min="0" step="0.01" required value={draft.prix} onChange={(event) => updateDraft("prix", event.target.value)} className={inputClass} />
            </label>
            <label className={labelClass}>
              Mode
              <select value={draft.mode} onChange={(event) => updateDraft("mode", event.target.value as Draft["mode"])} className={inputClass}>
                <option value="en_ligne">En ligne</option>
                <option value="hybride">Hybride</option>
              </select>
            </label>
            <label className={labelClass}>
              Score requis au quiz (%)
              <input type="number" min="0" max="100" step="1" required value={draft.score_passage} onChange={(event) => updateDraft("score_passage", event.target.value)} className={inputClass} />
            </label>

            <div className="md:col-span-2">
              <AssetUploadField
                label="Image de couverture"
                kind="image"
                folder="formations/covers"
                accept="image/*"
                value={draft.image_url}
                onChange={(url) => updateDraft("image_url", url)}
              />
            </div>
git push origin main
            <label className="flex items-center gap-3 self-end border border-olive-100 px-3 py-3 text-sm text-olive-800 md:col-span-2">
              <input type="checkbox" checked={draft.is_published} onChange={(event) => updateDraft("is_published", event.target.checked)} className="h-4 w-4 accent-[#536044]" />
              Publier cette formation dans le catalogue
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="bg-olive-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-gold-600 disabled:opacity-50">
              {busy ? "Enregistrement..." : editingId ? "Enregistrer les modifications" : "Créer la formation"}
            </button>
            <button type="button" onClick={() => setEditorOpen(false)} className="border border-olive-300 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-olive-700 hover:bg-olive-50">
              Annuler
            </button>
          </div>
        </form>
      )}

      {formations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-olive-300 bg-white/75 px-5 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-olive-100 text-olive-700">
            <PlusIcon />
          </span>
          <h3 className="mt-4 text-xl text-olive-800">Votre catalogue commence ici</h3>
          <p className="mt-1 text-sm text-ink/55">Créez une formation pour commencer à partager votre contenu.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {formations.map((formation) => (
            <article key={formation.id} className="flex min-h-full flex-col rounded-xl border border-olive-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  {formation.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={formation.image_url}
                      alt=""
                      aria-hidden="true"
                      className="h-11 w-11 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-olive-100 to-beige-100 text-olive-700">
                      <BookIcon />
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-xl text-olive-800">{formation.titre}</h3>
                    <p className="mt-1 truncate text-xs text-ink/50">/{formation.slug}</p>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${formation.is_published ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200" : "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200"}`}>
                  <span aria-hidden="true" className={`mr-1 inline-block h-1.5 w-1.5 rounded-full ${formation.is_published ? "bg-emerald-500" : "bg-amber-500"}`} />
                  {formation.is_published ? "Publiée" : "Brouillon"}
                </span>
              </div>

              {formation.description ? (
                <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-ink/65">{formation.description}</p>
              ) : (
                <p className="mt-4 min-h-10 text-sm text-ink/40">Aucune description</p>
              )}

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-olive-100 pt-3 text-xs text-ink/55">
                <span className="font-semibold text-olive-800">{formation.prix} DT</span>
                <span>{formation.mode === "hybride" ? "Hybride" : "En ligne"}</span>
                <span>Réussite quiz : {formation.score_passage}%</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link
                  href={`/admin/formations/${formation.id}`}
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-olive-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-olive-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-700"
                >
                  <BookIcon />
                  Gérer le contenu
                </Link>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => openEditFormation(formation)}
                  aria-label={`Modifier ${formation.titre}`}
                  title="Modifier"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-olive-200 bg-white text-olive-700 transition hover:border-olive-400 hover:bg-olive-50 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-700"
                >
                  <PencilIcon />
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => togglePublished(formation)}
                  aria-label={`${formation.is_published ? "Dépublier" : "Publier"} ${formation.titre}`}
                  title={formation.is_published ? "Dépublier" : "Publier"}
                  className="rounded-lg border border-olive-200 px-3 py-2 text-xs font-semibold text-olive-700 transition hover:bg-olive-50 disabled:opacity-50"
                >
                  {formation.is_published ? "Dépublier" : "Publier"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deleteFormation(formation)}
                  aria-label={`Supprimer ${formation.titre}`}
                  title="Supprimer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                >
                  <TrashIcon />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      </div>
    </section>
  );
}