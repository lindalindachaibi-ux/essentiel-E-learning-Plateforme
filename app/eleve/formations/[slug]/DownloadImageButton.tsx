"use client";

import { useState } from "react";

export default function DownloadImageButton({ src }: { src: string }) {
  const [error, setError] = useState<string | null>(null);

  async function downloadImage() {
    setError(null);

    try {
      const response = await fetch(src);
      if (!response.ok) throw new Error("Image indisponible");

      const image = await response.blob();
      const objectUrl = URL.createObjectURL(image);
      const link = document.createElement("a");
      const fileName = new URL(src, window.location.href).pathname.split("/").pop();
      link.href = objectUrl;
      link.download = fileName ? decodeURIComponent(fileName) : "image-formation";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      setError("Téléchargement impossible. Vérifiez votre connexion et réessayez.");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={downloadImage}
        className="inline-flex items-center gap-2 border border-olive-300 bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-olive-800 transition-colors hover:border-gold-600 hover:text-gold-700"
      >
        <span aria-hidden="true">↓</span>
        Télécharger l’image
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}