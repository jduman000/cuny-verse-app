// Identity for server code: derived from the Better Auth session cookie only.
// The client never supplies a user id. See docs/specs/auth.md.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";

export type CurrentStudent = { id: string; email: string; name: string };

// Takes request headers so it can be tested without a Next.js request.
export async function studentFromHeaders(h: Headers): Promise<CurrentStudent | null> {
  const session = await getAuth().api.getSession({ headers: h });
  if (!session) return null;
  const { id, email, name } = session.user;
  return { id, email, name };
}

export async function currentStudent(): Promise<CurrentStudent | null> {
  return studentFromHeaders(await headers());
}

// For route handlers: null means respond 401.
export async function currentUserId(): Promise<string | null> {
  return (await currentStudent())?.id ?? null;
}

// For pages: signed out → /login; no name yet → /welcome.
export async function requireStudent(): Promise<CurrentStudent> {
  const student = await currentStudent();
  if (!student) redirect("/login");
  if (!student.name.trim()) redirect("/welcome");
  return student;
}
