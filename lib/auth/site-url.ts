// URL publique FIXE du site (jamais déduite des en-têtes de la requête :
// un en-tête Host falsifié pourrait sinon détourner les liens d'email).
export function getSiteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  if (url) return url.replace(/\/+$/, "");
  if (process.env.NODE_ENV !== "production") return "http://localhost:3000";
  throw new Error("NEXT_PUBLIC_SITE_URL est obligatoire en production.");
}
