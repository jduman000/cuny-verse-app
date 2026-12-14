---
type: feature
---
# Students join channels and post, reply, and read their conversation

## Why
A class channel is only useful if classmates can talk in it: ask a question,
answer one, and see the conversation so far.

## Where it lives
- `packages/db/prisma/schema.prisma`, `packages/db/prisma/migrations/0002_replies.sql`, `packages/db/prisma/migrations/0003_anonymous_channel_posts.sql` — reply and post attribution schema
- `packages/domain/src/schemas/discussion.ts` — `CreateChannelPost`, `CreateReply` validation
- `packages/domain/src/queries/discussions.ts` — membership-scoped queries
- `apps/web/app/api/channels/[channelId]/posts/route.ts` — list and create channel posts
- `apps/web/app/api/channels/[channelId]/membership/route.ts` — join a channel
- `apps/web/app/api/posts/[postId]/replies/route.ts` — create a reply
- `apps/web/lib/api-errors.ts` — shared error responses for these routes
- `apps/web/app/components/channel-discussion.tsx` — conversation UI
- `apps/web/app/channels/[channelId]/page.tsx` — places the conversation on the channel page
- `apps/migrate/src/seed.ts` — sample channels, a classmate, and a discussion post with a reply

## Behavior
- A channel is a `Space`; `channelId` in the URL is the space ID.
- The three Queens College sample channels map to seeded `Space` rows whose IDs
  match their sample-channel URLs. Other college choices remain samples without
  discussion spaces.
- Only members (`SpaceMember`) of a channel can read its posts, post in it, or
  reply to its posts. A missing channel and a channel the user has not joined
  both return 404 — existence is never confirmed to non-members.
- A signed-in student can join an existing channel with
  `POST /api/channels/:channelId/membership`. Joining is idempotent and creates
  a membership for the current user only. Unknown channels return 404.
- `GET /api/channels/:channelId/posts` returns `{ channel, posts }`. Posts
  are newest first; each includes a display author (`name`) and its replies,
  oldest first, each with its display author. Author IDs are not returned.
- `POST /api/channels/:channelId/posts` accepts `title` (1–200 chars) and
  optional `content` (≤10000 chars, null when absent) and optional
  `anonymous` (boolean, defaults to false). It returns 201 with `{ post }` in
  the same shape as the list.
- Anonymous posts are stored with their real `authorId` for ownership and
  moderation, but the response and discussion show only “Anonymous” and omit
  the author's ID. Named posts show the student's name.
- `POST /api/posts/:postId/replies` accepts `content` (1–5000 chars). It
  returns 201 with `{ reply }`. Replying to a post in a channel the user has
  not joined, or to an unknown post, returns 404 and writes nothing.
- The server supplies author, channel, IDs, and timestamps; the request body
  never controls them. Text is trimmed.
- Invalid JSON returns 400 `INVALID_JSON`; invalid input returns 400
  `VALIDATION` with the first field message. Unexpected failures return 500
  `INTERNAL` with a generic message. All errors use `{ error: { code, message } }`.

## Endpoint table

| Path | Method | Input schema | Error codes | Scope |
|---|---|---|---|---|
| `/api/channels/:channelId/membership` | POST | None | `UNAUTHENTICATED`, `NOT_FOUND`, `INTERNAL` | Membership belongs to current user and existing channel |
| `/api/channels/:channelId/posts` | GET | None | `UNAUTHENTICATED`, `NOT_FOUND`, `INTERNAL` | Current user is a channel member |
| `/api/channels/:channelId/posts` | POST | `CreateChannelPost` | `UNAUTHENTICATED`, `INVALID_JSON`, `VALIDATION`, `NOT_FOUND`, `INTERNAL` | Post author is current user; current user is a channel member |
| `/api/posts/:postId/replies` | POST | `CreateReply` | `UNAUTHENTICATED`, `INVALID_JSON`, `VALIDATION`, `NOT_FOUND`, `INTERNAL` | Reply author is current user; current user is a member of the post's channel |

### Channel page
- The Discussion section loads the conversation on mount (no HTTP cache) and
  shows a loading skeleton, then: the new-post form followed by the posts; an
  empty message with Refresh when there are no posts; a join prompt and
  “Join channel” action on 404; or an error card with Retry on any other
  failure or a malformed response. A successful join reloads the discussion.
- Each post shows author, time, title, optional content, reply count, its
  replies, and a reply form. The create form has a “Post as” radio group with
  the signed-in student's name and “Anonymous”; named attribution is the
  default. New posts appear at the top and new replies at the bottom of their
  post without reloading.
- Form validation messages from a 400 are shown; other failures show a
  generic retry message. Submit buttons are disabled while sending. All user
  text renders as text, never HTML.
- The join and attribution controls use native buttons and radio inputs with
  visible keyboard focus.

## UI states

```mermaid
stateDiagram-v2
  [*] --> loading
  loading --> joined: GET 200
  loading --> join_needed: GET 404
  loading --> read_error: other failure or malformed response
  join_needed --> joining: activate Join channel
  joining --> loading: POST 200
  joining --> join_needed: request fails; show error
  joined --> posting: submit valid post
  posting --> joined: POST 201; clear form and prepend post
  posting --> post_error: 400 or request fails; keep form values
  post_error --> posting: submit again
```

In the join prompt, Enter or Space activates “Join channel”. In the post
form, Tab moves through the title, details, attribution radio group, and Post
button; arrow keys choose a radio option. Submission disables the button
until the request finishes.

## Examples

| State / input | Behavior |
|---|---|
| Member → `GET /api/channels/queens-college-cs-111/posts` (seeded) | 200; seeded post by Alex Rivera with the demo reply. |
| Signed-in non-member → POST channel membership | 200; membership is created for that student. |
| Repeat membership POST | 200; no duplicate membership is created. |
| Unknown channel → POST membership | 404; no membership is written. |
| Member → POST `{ "title": "Study group?" }` | 201; named post with `content: null`, `replies: []`. |
| Member → POST `{ "title": "Question", "anonymous": true }` | 201; real author is stored, response author is “Anonymous”, and no author ID is returned. |
| Member → POST `{}` | 400 `VALIDATION` "Title is required"; no row written. |
| Signed-in non-member → GET the same channel | 404 `NOT_FOUND`. |
| Non-member → POST a reply to a post in that channel | 404; no reply written. |
| Reply body `not json` | 400 `INVALID_JSON`. |
| Unknown channel ID | 404 `NOT_FOUND`. |

## Verify
`pnpm test`, `pnpm test:integration` (`tests/integration/discussions.test.ts`
covers joining, attribution, ordering, and non-member rejection),
`pnpm typecheck`, `pnpm build`.

With `pnpm dev` running and `pnpm db:seed` applied, sign in and use the session
cookie for the protected requests:

```bash
C='better-auth.session_token=<paste>'
curl -s localhost:3000/api/channels/queens-college-cs-111/posts -H "cookie: $C"
curl -s -X POST localhost:3000/api/channels/queens-college-cs-111/membership -H "cookie: $C"
curl -s -X POST localhost:3000/api/channels/queens-college-cs-111/posts -H "cookie: $C" \
  -H 'content-type: application/json' -d '{"title":"Study group Thursday?","anonymous":true}'
curl -s -X POST localhost:3000/api/posts/starter-discussion-post/replies -H "cookie: $C" \
  -H 'content-type: application/json' -d '{"content":"Count me in"}'
curl -s -i localhost:3000/api/channels/queens-college-cs-111/posts
```

After signing in, open a Queens College sample channel and choose “Join
channel” when prompted. Confirm the composer appears, create one named post
and one anonymous post, and verify that the latter displays “Anonymous” while
its real `authorId` is retained in the database. Use the keyboard to operate
the join action and both “Post as” radio choices; confirm visible focus.

## Constraints & decisions
- Membership is the read and write boundary for a channel; joining is
  included here, while leaving is deferred.
- A channel's generated sample ID is also its seeded database Space ID, so
  the browser can link to the discussion API without a second ID mapping.
- Anonymous attribution hides the author name and ID in channel responses;
  the true author foreign key remains on the post.
- Replies are one level deep (no nested threads) and are returned with their
  posts in one request — fine at class-channel scale; pagination is deferred.
- Only the three seeded Queens College examples have database-backed
  discussion channels in this demo. Other campuses remain browser samples.

## Out of scope
Editing and deleting posts or replies, reactions, nested replies,
pagination, live updates, leaving a channel, and student-created channels.
Authentication is owned by
[auth](../auth.md). The homepage "My posts" list is owned by
[posts](posts.md).

## Presentation
The conversation uses purple accents and white composer and post surfaces on a light background. The composer displays the current student’s initials; post and reply avatars use initials derived only from their API display name. Anonymous post avatars show a question mark, never the stored author’s initials. These avatars are decorative; visible author names remain the accessible identity. Styling preserves all existing API calls, membership checks, error states, attribution controls and form submission behavior.
