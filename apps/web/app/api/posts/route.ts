import { currentUserId } from "@project/auth";
import { CreatePost, createPost, listPosts } from "@project/domain";

type ErrorBody = { error: { code: string; message: string } };

function errorResponse(
  code: string,
  message: string,
  status: number,
): Response {
  const body: ErrorBody = { error: { code, message } };
  return Response.json(body, { status });
}

function databaseErrorResponse(error: unknown): Response {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error.code === "P2003" || error.code === "P2025")
  ) {
    return errorResponse("NOT_FOUND", "Space not found", 404);
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  ) {
    return errorResponse("CONFLICT", "Post already exists", 409);
  }

  console.error(error);
  return errorResponse("INTERNAL", "Something went wrong", 500);
}

export async function GET() {
  const userId = await currentUserId();
  if (!userId) return errorResponse("UNAUTHENTICATED", "Sign in required", 401);

  try {
    const posts = await listPosts(userId);
    return Response.json({ posts });
  } catch (error) {
    return databaseErrorResponse(error);
  }
}

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return errorResponse("UNAUTHENTICATED", "Sign in required", 401);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorResponse("INVALID_JSON", "Request body must be valid JSON", 400);
  }

  const parsed = CreatePost.safeParse(body);
  if (!parsed.success) {
    return errorResponse("VALIDATION", parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  try {
    const post = await createPost(userId, parsed.data);
    return Response.json({ post }, { status: 201 });
  } catch (error) {
    return databaseErrorResponse(error);
  }
}