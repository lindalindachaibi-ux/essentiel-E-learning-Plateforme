"use client";

import { useState } from "react";
import { uploadFormationAsset } from "../../lib/supabase/upload";

type AssetUploadFieldProps = {
  label: string;
  folder: string;
  accept: string;
  kind: "video" | "audio" | "pdf" | "image";
  value: string;
  onChange: (url: string) => void;
};

const isInternalUrl = (url: string) => url.includes("/storage/v1/object/public/");

const fileNameFromUrl = (url: string) => {
  const last = decodeURIComponent(url.split("?")[0].split("/").pop() || "");
  return last.replace(/^(\d{10,}|[0-9a-f-]{36})[-_]/, "");
};

export default function AssetUploadField({
  label,
  folder,
  accept,
  kind,
  value,
  onChange,
}: AssetUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [externalMode, setExternalMode] = useState(false);

  const internal = isInternalUrl(value);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const url = await uploadFormationAsset(file, folder);
      onChange(url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Envoi du fichier impossible.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div>
      <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">
        {label}
      </span>

      {value ? (
        <div className="mt-1 space-y-2 border border-olive-200 bg-white p-3">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate text-xs text-ink">
              {internal ? `📎 ${fileNameFromUrl(value)}` : `🔗 ${value}`}
            </span>
            <button
              type="button"
              onClick={() => onChange("")}
              className="shrink-0 text-xs font-semibold text-red-700 hover:underline"
            >
              Supprimer / Remplacer
            </button>
          </div>

          {kind === "video" && internal && <video src={value} controls className="max-h-56 w-full" />}
          {kind === "audio" && internal && <audio src={value} controls className="w-full" />}
          {kind === "image" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="max-h-40 w-auto" />
          )}
          {kind === "pdf" && (
            <a href={value} target="_blank" rel="noreferrer" className="text-xs underline text-olive-800">
              Ouvrir le PDF
            </a>
          )}
        </div>
      ) : externalMode ? (
        <input
          type="url"
          placeholder="Coller un lien puis cliquer en dehors du champ"
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v) onChange(v);
          }}
          className="mt-1 block w-full border border-olive-200 bg-white px-3 py-2 text-xs text-ink"
        />
      ) : (
        <input
          type="file"
          accept={accept}
          disabled={uploading}
          onChange={handleFileChange}
          className="mt-1 block w-full border border-olive-200 bg-white px-3 py-2 text-xs text-ink file:mr-3 file:border-0 file:bg-olive-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-olive-800 disabled:opacity-60"
        />
      )}

      {!value && (
        <button
          type="button"
          onClick={() => setExternalMode((v) => !v)}
          className="mt-1 text-xs underline text-olive-800"
        >
          {externalMode ? "← Envoyer un fichier" : "Ou utiliser un lien externe"}
        </button>
      )}

      {uploading && <p className="mt-1 text-xs text-ink/55">Téléversement en cours...</p>}
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}