"use client";

import { useState } from "react";
import { uploadFormationAsset } from "../../lib/supabase/upload";

type AssetUploadFieldProps = {
  label: string;
  folder: string;
  accept: string;
  onUploaded: (url: string) => void;
};

export default function AssetUploadField({
  label,
  folder,
  accept,
  onUploaded,
}: AssetUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const url = await uploadFormationAsset(file, folder);
      onUploaded(url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Envoi du fichier impossible.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">
        {label} depuis l&apos;ordinateur
        <input
          type="file"
          accept={accept}
          disabled={uploading}
          onChange={handleFileChange}
          className="mt-1 block w-full border border-olive-200 bg-white px-3 py-2 text-xs text-ink file:mr-3 file:border-0 file:bg-olive-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-olive-800 disabled:opacity-60"
        />
      </label>
      {uploading && <p className="mt-1 text-xs text-ink/55">Téléversement en cours...</p>}
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
