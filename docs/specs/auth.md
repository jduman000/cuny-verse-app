---
type: infrastructure
---
# Identity — the auth subsystem

Who the current user is, and how every server entry learns it.

## Purpose

Every page and server entry needs to know which student is making the
request, and that the student has proven control of a CUNY address. This
spec pins how identity is established and derived, so features never decide
it for themselves.

## The contract

- **Who may sign in:** only email addresses whose domain is exactly
  `login.cuny.edu`, compared after trimming and lowercasing. The server
  enforces this before a code is created or a student is written.
- **How:** a 6-digit code emailed to that address. Codes expire after 10
  minutes, allow 3 attempts, and are stored hashed. Requesting a new code
  invalidates the previous one.
- **Sign-in is sign-up:** the first verified code creates the `Student`
  (email verified, empty name). A student with an empty name is sent to
  `/welcome` before any other page.
- **Sessions** last 30 days from the verified code. Using the app does not
  extend a session. Signing out ends it immediately. Each device has its own
  session.
- **Identity comes from the session only.** The client never supplies a user
  id: no header, no parameter, no dev-only bypass. Dev signs in the same way
  as production. The string `x-user-id` appears in `apps/` and `packages/`
  only in the test proving the header is ignored.
- **Public surface:** `/login`, `/api/auth/*`, `/api/health`. Everything else
  requires a session: signed-out page requests redirect to `/login`, and
  signed-out API requests get 401 `UNAUTHENTICATED` in the
  [standard error shape](web.md).

## Where it lives

| Piece | Path |
|---|---|
| Better Auth config, domain rule, session length | `packages/auth/src/auth.ts` |
| The `@login.cuny.edu` rule (pure) | `packages/auth/src/email-domain.ts` |
| Server helpers | `packages/auth/src/current-user.ts` |
| HTTP endpoints | `apps/web/app/api/auth/[...all]/route.ts` |
| Default-deny gate | `apps/web/middleware.ts`, `apps/web/lib/public-paths.ts` |
| Code delivery (email seam) | `packages/services/src/email.ts` |
| Tables | `Student`, `Session`, `Account`, `Verification`, `RateLimit` in `packages/db/prisma/schema.prisma` |

## How server code derives identity

| Caller | Helper | Signed out |
|---|---|---|
| Route handler / Server Action | `currentUserId()` | returns `null` → respond 401 |
| Page server component | `requireStudent()` | redirects to `/login` (or `/welcome` if the name is empty) |
| Code holding request headers | `studentFromHeaders(headers)` | returns `null` |

The middleware only checks that a session cookie is present, so it can
redirect early. The helpers above check that the session is real and
unexpired, and they are the authority. Every page calls `requireStudent()`;
every route handler calls `currentUserId()`.

## Boundaries

| | Local dev / tests | Production |
|---|---|---|
| Signing secret | built-in dev secret | `BETTER_AUTH_SECRET` (required; Better Auth refuses to start without it) |
| Base URL | `http://localhost:3000` unless `BETTER_AUTH_URL` configures a proxy | `BETTER_AUTH_URL` |
| Trusted origin | configured base URL and `http://localhost:3000` | configured base URL only |
| Code delivery | logged to the `pnpm dev` terminal | Resend via `RESEND_API_KEY` + `EMAIL_FROM`; throws if unset, so codes never reach logs |
| Rate limiting | off | on, stored in the database (shared across instances) |

## Constraints & decisions

- One sign-in method (email code). Passwords, social providers, magic links,
  and changing a student's email are disabled.
- The worker has no user context and does not use these helpers.
- Roles/admin, account deletion and export: future work with a privacy doc.

## Verify

- `pnpm test` covers the domain rule, code expiry and attempts, sign-up on
  first sign-in, the fixed 30-day session, the middleware gate, and 401s
  from `/api/posts` (including a forged `x-user-id` header).
- `grep -rn "x-user-id" apps packages --include='*.ts' --include='*.tsx'`
  matches only the test that proves the header is ignored.
- The drill in [auth/email-sign-in.md](auth/email-sign-in.md).

## Key ADRs

- [ADR-0012](../adr/0012-email-otp-better-auth.md): email codes restricted to
  `@login.cuny.edu`, with Better Auth. Supersedes ADR-0003.
