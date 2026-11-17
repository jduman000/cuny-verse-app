// Shared error helpers for route handlers: one error shape, raw errors never
// reach the client (see docs/specs/web.md).

export function errorResponse(code: string, message: string, status: number): Response {
  return Response.json({ error: { code, message } }, { status });
}

export function notFound(message = "Not found"): Response {
  return errorResponse("NOT_FOUND", message, 404);
}

export async function readJson(req: Request): Promise<{ ok: true; body: unknown } | { ok: false; response: Response }> {
  try {
    return { ok: true, body: await req.json() };
  } catch {
    return {
      ok: false,
      response: errorResponse("INVALID_JSON", "Request body must be valid JSON", 400),
    };
  }
}

export function internalError(error: unknown): Response {
  // A row removed between the membership check and the write (P2003/P2025)
  // is still "not found" to the caller.
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error.code === "P2003" || error.code === "P2025")
  ) {
    return notFound();
  }
  console.error(error);
  return errorResponse("INTERNAL", "Something went wrong", 500);
}
