---
type: feature
---
# Channel members post, reply, and read their channel's conversation

## Why
A class channel is only useful if classmates can talk in it: ask a question,
answer one, and see the conversation so far.

## Where it lives
- `packages/db/prisma/schema.prisma`, `packages/db/prisma/migrations/0002_replies.sql` — `Reply` model and indexes
- `packages/domain/src/schemas/discussion.ts` — `CreateChannelPost`, `CreateReply` validation
- `packages/domain/src/queries/discussions.ts` — membership-scoped queries
- `apps/web/app/api/channels/[channelId]/posts/route.ts` — list and create channel posts
- `apps/web/app/api/posts/[postId]/replies/route.ts` — create a reply
- `apps/web/lib/api-errors.ts` — shared error responses for these routes
- `apps/web/app/components/channel-discussion.tsx` — conversation UI
- `apps/web/app/channels/[channelId]/page.tsx` — places the conversation on the channel page
- `apps/migrate/src/seed.ts` — a classmate, a discussion post, and a reply in the starter space

## Behavior
- A channel is a `Space`; `channelId` in the URL is the space ID.
- Only members (`SpaceMember`) of a channel can read its posts, post in it, or
  reply to its posts. A missing channel and a channel the user has not joined
  both return 404 — existence is never confirmed to non-members.
- `GET /api/channels/:channelId/posts` returns `{ channel, posts }`. Posts
  are newest first; each includes its author (`id`, `name`) and its replies,
  oldest first, each with its author.
- `POST /api/channels/:channelId/posts` accepts `title` (1–200 chars) and
  optional `content` (≤10000 chars, null when absent). It returns 201 with
  `{ post }` in the same shape as the list.
- `POST /api/posts/:postId/replies` accepts `content` (1–5000 chars). It
  returns 201 with `{ reply }`. Replying to a post in a channel the user has
  not joined, or to an unknown post, returns 404 and writes nothing.
- The server supplies author, channel, IDs, and timestamps; the request body
  never controls them. Text is trimmed.
- Invalid JSON returns 400 `INVALID_JSON`; invalid input returns 400
  `VALIDATION` with the first field message. Unexpected failures return 500
  `INTERNAL` with a generic message. All errors use `{ error: { code, message } }`.

### Channel page
- The Discussion section loads the conversation on mount (no HTTP cache) and
  shows a loading skeleton, then: the new-post form followed by the posts; an
  empty message with Refresh when there are no posts; a "join the channel"
  message on 404; or an error card with Retry on any other failure or a
  malformed response.
- Each post shows author, time, title, optional content, reply count, its
  replies, and a reply form. New posts appear at the top and new replies at
  the bottom of their post without reloading.
- Form validation messages from a 400 are shown; other failures show a
  generic retry message. Submit buttons are disabled while sending. All user
  text renders as text, never HTML.

## Examples

| State / input | Behavior |
|---|---|
| Member → `GET /api/channels/space-queens-college/posts` (seeded) | 200; seeded post by Alex Rivera with the demo reply. |
| Member → POST `{ "title": "Study group?" }` | 201; post with `content: null`, `replies: []`. |
| Member → POST `{}` | 400 `VALIDATION` "Title is required"; no row written. |
| `x-user-id: someone-else` → GET the same channel | 404 `NOT_FOUND`. |
| Non-member → POST a reply to a post in that channel | 404; no reply written. |
| Reply body `not json` | 400 `INVALID_JSON`. |
| Unknown channel ID | 404 `NOT_FOUND`. |

## Verify
`pnpm test`, `pnpm test:integration` (`tests/integration/discussions.test.ts`
covers ordering and non-member rejection), `pnpm typecheck`, `pnpm build`.

With `pnpm dev` running and `pnpm db:seed` applied:

```bash
curl -s localhost:3000/api/channels/space-queens-college/posts
curl -s -X POST localhost:3000/api/channels/space-queens-college/posts \
  -H 'content-type: application/json' -d '{"title":"Study group Thursday?"}'
curl -s -X POST localhost:3000/api/posts/starter-discussion-post/replies \
  -H 'content-type: application/json' -d '{"content":"Count me in"}'
curl -s localhost:3000/api/channels/space-queens-college/posts -H 'x-user-id: someone-else'
```

Channel pages show a conversation once their `channelId` is a space the
user belongs to; until then they show the "join the channel" message.

## Constraints & decisions
- Membership is the read and write boundary for a channel; joining and
  leaving belong to the channels/memberships work, not this spec.
- Replies are one level deep (no nested threads) and are returned with their
  posts in one request — fine at class-channel scale; pagination is deferred.
- Channels and memberships (creating spaces, joining) are owned by the
  backend/channels work; this feature only reads membership.

## Out of scope
Editing and deleting posts or replies, reactions, nested replies,
pagination, live updates, and joining a channel. Authentication is owned by
[auth](../auth.md). The homepage "My posts" list is owned by
[posts](posts.md).
