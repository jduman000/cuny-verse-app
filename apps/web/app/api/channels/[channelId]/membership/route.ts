import { currentUserId } from "@project/auth";
import { joinChannel } from "@project/domain";
import { errorResponse, internalError, notFound } from "../../../../../lib/api-errors";

type Context = { params: Promise<{ channelId: string }> };

export async function POST(_req: Request, { params }: Context) {
  const userId = await currentUserId();
  if (!userId) return errorResponse("UNAUTHENTICATED", "Sign in required", 401);
  const { channelId } = await params;

  try {
    const membership = await joinChannel(userId, channelId);
    if (!membership) return notFound("Channel not found");
    return Response.json({ membership });
  } catch (error) {
    return internalError(error);
  }
}
