// The one rule for who may sign in: a CUNY Login address. Pure so it can be
// tested without a database and reused by the login form for early feedback.
// The server-side check in auth.ts is the one that counts.

export const CUNY_EMAIL_DOMAIN = "login.cuny.edu";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// Exact domain match after normalizing. A substring check would admit
// "x@evillogin.cuny.edu" or "x@login.cuny.edu.evil.com".
export function isCunyEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  const at = normalized.indexOf("@");
  if (at <= 0 || at !== normalized.lastIndexOf("@")) return false;
  return normalized.slice(at + 1) === CUNY_EMAIL_DOMAIN;
}
