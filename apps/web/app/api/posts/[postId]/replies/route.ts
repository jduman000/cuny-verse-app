import { currentUserId } from "@project/auth";
import { CreateReply, createReply } from "@project/domain";
import { errorResponse, internalError, notFound, readJson } from "../../../../../lib/api-errors";

type Context = { params: Promise<{ postId: string }> };

export async function POST(req: Request, { params }: Context) {
  const userId = await currentUserId();
  if (!userId) return errorResponse("UNAUTHENTICATED", "Sign in required", 401);
  const { postId } = await params;

  const json = await readJson(req);
  if (!json.ok) return json.response;

  const parsed = CreateReply.safeParse(json.body);
  if (!parsed.success) {
    return errorResponse("VALIDATION", parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  try {
    const reply = await createReply(userId, postId, parsed.data);
    if (!reply) return notFound("Post not found");
    return Response.json({ reply }, { status: 201 });
  } catch (error) {
    return internalError(error);
  }
}
