"use client";

import { useState } from "react";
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

export default function FormationsManager({ formations }: { formations: Formation[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [editorOpen, setEditorOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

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

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-olive-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Catalogue propriétaire</p>
          <h2 className="mt-2 text-3xl text-olive-800">Mes formations</h2>
        </div>
        <button
          type="button"
          onClick={openNewFormation}
          className="bg-olive-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-gold-600"
        >
          + Créer une formation
        </button>
      </div>

      {error && <p role="alert" className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {editorOpen && (
        <form onSubmit={saveFormation} className="mt-6 border border-olive-300 bg-white/80 p-5 md:p-7">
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
            <label className={labelClass}>
              URL de l’image
              <input type="url" value={draft.image_url} onChange={(event) => updateDraft("image_url", event.target.value)} className={inputClass} />
            </label>
            <AssetUploadField
              label="Image de couverture"
              folder="formations/covers"
              accept="image/*"
              onUploaded={(url) => updateDraft("image_url", url)}
            />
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
        <p className="mt-6 border border-olive-200 bg-white/60 px-5 py-8 text-sm text-ink/60">Aucune formation pour le moment. Créez votre première formation.</p>
      ) : (
        <div className="mt-5 divide-y divide-olive-200 border-y border-olive-200">
          {formations.map((formation) => (
            <article key={formation.id} className="flex flex-col justify-between gap-5 py-5 md:flex-row md:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-xl text-olive-800">{formation.titre}</h3>
                  <span className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${formation.is_published ? "text-olive-700" : "text-ink/45"}`}>
                    {formation.is_published ? "Publiée" : "Brouillon"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink/55">/{formation.slug} · {formation.prix} DT · {formation.mode === "hybride" ? "Hybride" : "En ligne"}</p>
                {formation.description && <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65">{formation.description}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/formateur/formations/${formation.id}`} className="bg-olive-700 px-3 py-2 text-xs font-semibold text-white hover:bg-gold-600">Gérer le contenu</Link>
                <button type="button" disabled={busy} onClick={() => openEditFormation(formation)} className="border border-olive-300 px-3 py-2 text-xs font-semibold text-olive-700 hover:bg-olive-50 disabled:opacity-50">Modifier</button>
                <button type="button" disabled={busy} onClick={() => togglePublished(formation)} className="border border-olive-300 px-3 py-2 text-xs font-semibold text-olive-700 hover:bg-olive-50 disabled:opacity-50">{formation.is_published ? "Dépublier" : "Publier"}</button>
                <button type="button" disabled={busy} onClick={() => deleteFormation(formation)} className="border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">Supprimer</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
