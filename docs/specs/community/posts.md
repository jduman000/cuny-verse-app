---
type: feature
---
# Students can list and create their posts

## Why
CUNYVerse needs a small, user-owned discussion surface so a student can see
their posts and add a new post to a campus space.

## Where it lives
- `packages/domain/src/schemas/post.ts` — request validation
- `packages/domain/src/queries/posts.ts` — user-scoped database queries
- `apps/web/app/api/posts/route.ts` — HTTP entry point
- `apps/migrate/src/seed.ts` — local demo student, space, and post
- `apps/web/app/components/my-posts.tsx` — client-side read-only post list
- `apps/web/app/page.tsx` — homepage placement and section-level Suspense boundary

## Behavior
- `GET /api/posts` returns only posts whose `authorId` is the current user,
  newest first.
- `POST /api/posts` accepts a title, optional content, and space ID. The
  server supplies `authorId` from the current identity.
- Invalid JSON or input returns status 400 with
  `{ error: { code, message } }`.
- A missing or foreign space returns status 404. Foreign posts never appear
  in a user's list.
- An unexpected server failure returns status 500 with a generic message.
- The request never controls post ID, author ID, or timestamps.

### Homepage post list
- “My posts” appears below the sample class channels and before the footer.
- On mounting, the client component requests `GET /api/posts` without a user ID or identity override. The existing server identity determines the author scope.
- A request displays a loading label and placeholder cards within this section; the rest of the homepage stays usable.
- A successful response displays post titles and nonempty content in the API's newest-first order. Null or empty content leaves a title-only card. Text is rendered as text, never injected HTML.
- An empty list displays “You haven’t posted yet.” with a Refresh button.
- Network errors, non-success HTTP responses (including 401), invalid JSON, and malformed response shapes display “We couldn’t load your posts.” with a Retry button. Raw errors are not shown.
- Refresh and Retry start another request and return the section to its loading state. No action button is available while a request is loading.
- The request is not satisfied from the browser HTTP cache. Pending requests are aborted and late responses ignored when the component unmounts or a new attempt replaces the old one.
- The component accepts a response object with a `posts` array; every item must contain string `id` and `title` fields and a `content` field that is either a string or null. Additional API fields are allowed.

## Endpoint table

| Path | Method | Input schema | Error codes | Scope |
|---|---|---|---|---|
| `/api/posts` | GET | None | `UNAUTHENTICATED`, `INTERNAL` | `Post.authorId = currentUserId` |
| `/api/posts` | POST | `CreatePost` | `INVALID_JSON`, `VALIDATION`, `NOT_FOUND`, `CONFLICT`, `INTERNAL` | `Post.authorId = currentUserId` |

## Examples

| State / input | Behavior |
|---|---|
| `x-user-id: demo-user` → `GET /api/posts` | Returns the demo user's posts. |
| `x-user-id: someone-else` → `GET /api/posts` | Returns an empty list. |
| Valid post body | Returns status 201 with `{ post }`. |
| `{}` | Returns status 400 with `VALIDATION`; no row is written. |
| Invalid JSON | Returns status 400 with `INVALID_JSON`. |
| Homepage request pending | Placeholder cards and “Loading your posts…” appear. |
| Homepage receives the seeded post | “Welcome to CUNYVerse” and its content appear below the sample channels. |
| Homepage receives a post with null content | Its title appears without an empty body. |
| Homepage receives `{ "posts": [] }` | Empty message and Refresh button appear. |
| Homepage request fails or receives malformed data | Error message and Retry button appear. |
| Retry after a failed request, followed by valid data | Loading appears, then the returned posts replace the error. |

## Verify
Run `pnpm db:seed` with the development database running, then:

```bash
curl -s localhost:3000/api/posts
curl -s -X POST localhost:3000/api/posts -H 'content-type: application/json' \
  -d '{"title":"Study group","content":"Library after class","spaceId":"space-queens-college"}'
curl -s -X POST localhost:3000/api/posts -H 'content-type: application/json' -d '{}'
curl -s -X POST localhost:3000/api/posts -d 'not json'
curl -s localhost:3000/api/posts -H 'x-user-id: someone-else'
```

Also run `pnpm test`, `pnpm typecheck`, and `pnpm build`.

For the homepage:
1. With the local database running and seeded, open `/` and confirm the seeded post appears in “My posts” below the sample channels.
2. Use browser request interception or a temporary browser response override for `/api/posts`: delay a valid response to inspect the loading skeleton, return `{ "posts": [] }` to inspect the empty state, and return a post with null content to check the title-only case. These fixtures do not modify database rows.
3. Return HTTP 500, reject the request, return invalid JSON, or return `{ "posts": [{}] }`; each produces the error state. Remove the override and use Retry to confirm loading followed by success.
4. In the empty state, activate Refresh with the keyboard and confirm another request is made. Confirm visible focus and no horizontal scrolling at phone widths.
5. Confirm the component issues only GET requests and sends no author or user ID. Existing channel search remains usable.
6. Check loading, success, empty, failure, and retry with a mocked browser/component test harness when available. Manual verification remains required against the actual local backend.

## Constraints & decisions
- Post lists are scoped by author, not by client-supplied user IDs.
- Pagination, filtering, and individual post routes are deferred.
- The homepage list reads from the existing API using React state and effects, with no added project dependencies. It introduces no database queries, schema changes, or writes.
- Real authentication is owned by the authentication spec; development uses
  the header-based identity stub.

## Out of scope
The stateful create form and its UI state diagram, editing, deleting, replies,
and a shared class-channel feed are deferred. The homepage list displays only
the current author’s posts; it does not implement these adjacent features.
