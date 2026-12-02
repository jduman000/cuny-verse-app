---
type: feature
---
# Students sign in or sign up with a code sent to their CUNY Login email

## Why
CUNYVerse is only for CUNY students. A code sent to a `@login.cuny.edu`
address proves the person controls a CUNY inbox, without passwords and
without a separate sign-up form.

## Where it lives
- `apps/web/app/login/page.tsx`, `login-form.tsx`, `auth-messages.ts`: the two-step sign-in page.
- `apps/web/app/welcome/page.tsx`, `welcome-form.tsx`, `actions.ts`: the name form shown after first sign-up.
- `apps/web/app/components/sign-out-button.tsx`: sign-out in the homepage header.
- `apps/web/lib/auth-client.ts`: the browser client for `/api/auth/*`.
- `apps/web/middleware.ts`, `apps/web/lib/public-paths.ts`: signed-out redirect and 401.
- `packages/auth/`: Better Auth configuration and identity helpers (contract: [auth.md](../auth.md)).
- `packages/domain/src/schemas/profile.ts`, `packages/domain/src/queries/students.ts`: name validation and the scoped update.
- `packages/services/src/email.ts`: code delivery.
- `packages/db/prisma/migrations/0002_auth.sql`: auth tables and `Student.emailVerified`/`image`.

## Behavior

### Signed-out access
- Every page except `/login` redirects to `/login` when there is no session.
  API routes other than `/api/auth/*` and `/api/health` return 401
  `{ error: { code: "UNAUTHENTICATED", message: "Sign in required" } }`.
- A signed-in student who opens `/login` is sent to `/`, or to `/welcome` if
  they have no name yet.
- When the app is accessed through a reverse proxy such as a Codespaces port
  URL, `BETTER_AUTH_URL` is set to that exact public origin. Next.js allows
  server actions from that configured host to account for the proxy while
  retaining origin validation. In development, it also allows the exact
  `localhost:3000` origin used by some proxies; this exception is not enabled
  in production.

### Step 1: email
- `/login` shows the CUNYVerse introduction and a form headed "Sign in or sign up" with a labeled "CUNY Login email" field and a "Send code" button. A hint says only @login.cuny.edu addresses can sign in.
- The email is trimmed and lowercased. If its domain is not exactly `login.cuny.edu`, the form shows "Use your @login.cuny.edu email address." and no code is sent. The server applies the same rule independently.
- Otherwise a 6-digit code is sent and the form moves to step 2. While sending, the button reads "Sending code…" and the field is disabled.

### Step 2: code
- The form says which address the code went to and that it expires in 10 minutes. It has a labeled "Code" field (digits only, 6 long, one-time-code autofill) and a "Verify and continue" button, enabled once 6 digits are entered.
- A correct code signs the student in and loads `/`. If this is the address's first sign-in, the student is created at this moment, with the email marked verified and an empty name.
- Error messages (raw server messages are never shown):

  | Situation | Message |
  |---|---|
  | Wrong code | That code is incorrect. Check the email and try again. |
  | Code older than 10 minutes | That code has expired. Send a new code. |
  | 3 wrong tries on one code | Too many incorrect tries. Send a new code. |
  | Rate limit (production) | Too many requests. Wait a minute, then try again. |
  | Anything else | Something went wrong. Try again. |

- "Send a new code" sends a fresh code and shows "We sent a new code. Earlier codes no longer work." The earlier code is rejected from then on.
- "Use a different email" returns to step 1 and clears the code.

### Welcome (first sign-up)
- A signed-in student with an empty name is redirected to `/welcome` from every page. `/welcome` shows their verified email and a labeled "Your name" field with a "Continue" button.
- The name is trimmed, must be 1–80 characters, and is saved to the signed-in student's own row. Then the student lands on `/`. An empty name shows "Name is required"; a save failure shows "We couldn’t save your name. Try again."
- A student who already has a name and opens `/welcome` is sent to `/`.

### Signed in
- The homepage header shows "Signed in as <name>" and a "Sign out" button. Signing out ends the session and loads `/login`. If sign-out fails, "Sign-out failed. Try again." appears.
- The footer's "Development details" shows the signed-in email and the health-check link.
- A session lasts 30 days from the verified code; using the app does not extend it. After it expires, the next page load goes to `/login`.

### Email delivery
- Local development prints the code in the `pnpm dev` terminal (`sign-in code (dev: logged, not emailed)`) and sends no email.
- Production emails the code through Resend when `RESEND_API_KEY` and `EMAIL_FROM` are set. Without them, sending fails and the form shows the generic error. The code is never logged in production.

## Examples

| State / input | Behavior |
|---|---|
| Signed out, open `/` | Redirected to `/login`. |
| Signed out, `curl /api/posts` | 401 `UNAUTHENTICATED`. |
| `jane.doe12@login.cuny.edu` | Code sent; step 2 shown. |
| `  Jane.Doe12@LOGIN.CUNY.EDU ` | Treated as `jane.doe12@login.cuny.edu`; code sent. |
| `jane@gmail.com`, `jane@qc.cuny.edu`, `jane@evillogin.cuny.edu` | "Use your @login.cuny.edu email address."; no code created. |
| Correct code, new address | Student created; lands on `/welcome`. |
| Correct code, returning student with a name | Lands on `/`; no second student created. |
| `000000` (wrong) | "That code is incorrect…" |
| Correct code entered 11 minutes later | "That code has expired…" |
| Correct code after 3 wrong tries | "Too many incorrect tries…" |
| First code after "Send a new code" | Rejected. |
| `/welcome` with blank name | "Name is required"; stays on `/welcome`. |
| `/welcome` with `  Jane  ` | Name saved as `Jane`; lands on `/`. |
| Request with `x-user-id: <real student id>` and no session | 401; the header is ignored. |
| Day 5 of a session | Still signed in; expiry unchanged. |
| Day 31 | Redirected to `/login`. |
| Sign out | Session ended; `/login` shown; `/` redirects to `/login`. |

## Verify
- `pnpm test`, `pnpm typecheck`, and `pnpm build` pass. Tests cover the domain rule, code expiry, attempts, resend, sign-up, the fixed 30-day session, the middleware gate, `/api/posts` scoping, the email seam, and name validation.
- Drill with `pnpm dev` running:
  1. Open `http://localhost:3000/` signed out and confirm the redirect to `/login`. Confirm `curl -i localhost:3000/api/posts` returns 401.
  2. Enter `jane@gmail.com` and confirm the domain message with nothing logged in the terminal.
  3. Enter a `@login.cuny.edu` address; copy the code from the terminal; enter a wrong code, then the right one. Confirm you land on `/welcome`.
  4. Submit a blank name, then a real one; confirm the homepage shows "Signed in as <name>".
  5. Sign out and confirm `/` redirects to `/login`. Sign in again with the same address and confirm you skip `/welcome`.
  6. Complete steps 1–5 with the keyboard only, with visible focus, at 390 px and 1280 px widths.

## Constraints & decisions
- Sign-in method, code rules, and session length are the [auth contract](../auth.md); the decision is [ADR-0012](../../adr/0012-email-otp-better-auth.md).
- An empty `Student.name` means "profile incomplete"; there is no separate flag.
- The login form checks the domain for quick feedback only; the server check is the one that counts.
- After a successful sign-in or sign-out the page does a full load, so server components see the new session cookie.
- Only the name is asked for at sign-up. Major and bio stay empty.

## Out of scope
- Editing the name or other profile fields after `/welcome`: no spec yet.
- Changing a student's email, deleting an account, admin roles: see [auth.md](../auth.md) Constraints.
- A production sending domain: set up later; this spec only requires the env vars.
- Enrollment or college verification beyond the email domain: no spec yet.
