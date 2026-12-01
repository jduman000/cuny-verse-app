// Better Auth's HTTP endpoints (send code, sign in, session, sign out).
// Configuration lives in packages/auth; see docs/specs/auth.md.
import { getAuth } from "@project/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const GET = (request: Request) => toNextJsHandler(getAuth()).GET(request);
export const POST = (request: Request) => toNextJsHandler(getAuth()).POST(request);
