export const PASSWORD_MIN = 10;

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function cleanName(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, 80) : "";
}

// Retourne un message d'erreur, ou null si le mot de passe est accepté.
// 72 octets = limite de bcrypt (au-delà, le reste du mot de passe serait ignoré).
export function validatePassword(value: unknown): string | null {
  if (typeof value !== "string") return "Mot de passe invalide.";
  if (value.length < PASSWORD_MIN) return `Le mot de passe doit contenir au moins ${PASSWORD_MIN} caractères.`;
  if (new TextEncoder().encode(value).length > 72) return "Le mot de passe est trop long (72 octets maximum).";
  if (!/\d/.test(value) || !/\D/.test(value)) return "Utilisez au moins un chiffre et un caractère qui n'est pas un chiffre.";
  return null;
}
