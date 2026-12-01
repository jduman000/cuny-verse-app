# @project/auth — identity / auth

Who is signed in, and how they got there. Students sign in (or sign up) with
a 6-digit code emailed to their `@login.cuny.edu` address, using Better Auth's
email-code plugin. The contract is [docs/specs/auth.md](../../docs/specs/auth.md);
the decision is [ADR-0012](../../docs/adr/0012-email-otp-better-auth.md).

## Public API

From `@project/auth` (server only):

| Export | What it does |
|---|---|
| `getAuth()` | The Better Auth instance, created on first use. `/api/auth/*` serves it. |
| `createAuth({ sendCode })` | Builds an instance with a custom code sender (tests). |
| `currentUserId()` | Signed-in student's id, or `null`. For route handlers and Server Actions; `null` means 401. |
| `currentStudent()` | `{ id, email, name }` or `null`. |
| `requireStudent()` | For pages: redirects to `/login` when signed out, to `/welcome` when the name is empty. |
| `studentFromHeaders(headers)` | Same as `currentStudent()`, given request headers. |

From `@project/auth/email-domain` (safe in the browser):

| Export | What it does |
|---|---|
| `isCunyEmail(email)` | `true` only when the domain is exactly `login.cuny.edu`. |
| `normalizeEmail(email)` | Trim and lowercase. |

## Configuration

| Env var | Local dev / tests | Production |
|---|---|---|
| `BETTER_AUTH_SECRET` | not needed (dev secret built in) | required |
| `BETTER_AUTH_URL` | defaults to `http://localhost:3000` | the public URL |
| `RESEND_API_KEY`, `EMAIL_FROM` | not needed; the code is printed in the dev terminal | required to send codes (see `@project/services`) |

## Dependencies

- `better-auth`: sessions, email codes, rate limiting.
- `@project/db`: the Prisma client (`Student` is Better Auth's user table).
- `@project/services`: `sendSignInCode`.
- `next`: `next/headers` and `next/navigation` for the server helpers.

## Consumers

- `apps/web`. The worker has no user context and does not use this package.

## Tests

`pnpm --filter @project/auth test` runs against in-memory PGlite: the domain
rule, code expiry/attempts/resend, sign-up on first sign-in, and the fixed
30-day session.
