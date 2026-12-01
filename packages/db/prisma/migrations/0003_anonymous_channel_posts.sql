-- Add public attribution choice to channel posts. The real author remains
-- stored in authorId for ownership, moderation, and replies.
ALTER TABLE "Post" ADD COLUMN "isAnonymous" BOOLEAN NOT NULL DEFAULT false;
