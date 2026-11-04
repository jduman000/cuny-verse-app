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

## Constraints & decisions
- Post lists are scoped by author, not by client-supplied user IDs.
- Pagination, filtering, and individual post routes are deferred.
- Real authentication is owned by the authentication spec; development uses
  the header-based identity stub.

## Out of scope
The Week 5 stateful create form and its UI state diagram, which will consume
this POST endpoint after the API contract is stable.