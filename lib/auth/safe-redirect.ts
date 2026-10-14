// Empêche les "open redirects" : on n'accepte que des chemins internes.
// "/eleve" OK — "//evil.com", "https://evil.com", "/\evil.com" refusés.
export function safeNext(raw: unknown, fallback = ""): string {
  if (typeof raw !== "string") return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return fallback;
  try {
    const url = new URL(raw, "http://internal.invalid");
    if (url.origin !== "http://internal.invalid") return fallback;
    return url.pathname + url.search;
  } catch {
    return fallback;
  }
}
