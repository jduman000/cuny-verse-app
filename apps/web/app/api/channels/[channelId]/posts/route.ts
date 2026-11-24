import { currentUserId } from "@project/auth";
import { CreateChannelPost, createChannelPost, listChannelPosts } from "@project/domain";
import { errorResponse, internalError, notFound, readJson } from "../../../../../lib/api-errors";

type Context = { params: Promise<{ channelId: string }> };

export async function GET(_req: Request, { params }: Context) {
  const userId = await currentUserId();
  if (!userId) return errorResponse("UNAUTHENTICATED", "Sign in required", 401);
  const { channelId } = await params;

  try {
    const result = await listChannelPosts(userId, channelId);
    if (!result) return notFound("Channel not found");
    return Response.json(result);
  } catch (error) {
    return internalError(error);
  }
}

export async function POST(req: Request, { params }: Context) {
  const userId = await currentUserId();
  if (!userId) return errorResponse("UNAUTHENTICATED", "Sign in required", 401);
  const { channelId } = await params;

  const json = await readJson(req);
  if (!json.ok) return json.response;

  const parsed = CreateChannelPost.safeParse(json.body);
  if (!parsed.success) {
    return errorResponse("VALIDATION", parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  try {
    const post = await createChannelPost(userId, channelId, parsed.data);
    if (!post) return notFound("Channel not found");
    return Response.json({ post }, { status: 201 });
  } catch (error) {
    return internalError(error);
  }
}
