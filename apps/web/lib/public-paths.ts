// Paths reachable without signing in. Everything else requires a session.
export const PUBLIC_PATHS = ["/login", "/api/auth", "/api/health"];

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
