# ADR-0012: Email-code sign-in restricted to @login.cuny.edu, with Better Auth

## Status

Accepted. Supersedes [ADR-0003](0003-dev-identity-stub.md).

## Context

CUNYVerse is a community for CUNY students, so identity has to prove one
thing: the person controls a CUNY address. The starter's target in
`docs/specs/auth.md` was Auth.js with GitHub OAuth. A GitHub account proves
nothing about enrollment, and requiring a verified CUNY address on the GitHub
account would make every student create a GitHub account first, which most
non-CS students do not have.

Every CUNY student has a CUNY Login address (`…@login.cuny.edu`). Sending a
one-time code to that address and requiring it back proves control of the
inbox at sign-in time.

Candidates considered:

- **Supabase Auth.** Has email OTP built in, but stores users in Supabase's
  own database, separate from our Prisma/Postgres. Local development would
  need a hosted project and keys for every contributor (local Supabase
  requires Docker, which this repo avoids). Its built-in mailer is for
  testing only, so a custom email provider is needed anyway.
- **Auth.js email provider.** Fits Prisma, but sends magic links by default.
  One-time codes need custom token generation and verification.
- **Better Auth with the `emailOTP` plugin.** Email codes, sign-up on first
  verified code, attempt limits, expiry, database-backed rate limiting, and a
  Prisma adapter.

## Decision

Use **Better Auth** (`better-auth`, pinned) with the **`emailOTP` plugin**,
configured in `packages/auth`:

- Only addresses whose domain is exactly `login.cuny.edu` (after trimming and
  lowercasing) may request or use a code. The check runs on the server before
  any code is created, with a database hook as a backstop.
- Sign-in is also sign-up: the first verified code creates the student.
- Better Auth's user model is mapped onto the existing `Student` table, so
  existing foreign keys (`Post.authorId`, …) keep pointing at the signed-in
  user.
- Codes: 6 digits, expire after 10 minutes, 3 attempts, stored hashed.
- Sessions last a fixed 30 days from the code. Use does not extend them.
- Email delivery is a seam: local dev logs the code; production sends through
  Resend's HTTP API when `RESEND_API_KEY` and `EMAIL_FROM` are set, and
  refuses to send otherwise.

The dev identity stub (`x-user-id` header, `DEV_USER_ID`, `demo-user`,
`ALLOW_DEV_IDENTITY`) is removed. Dev signs in the same way as production.

## Consequences

- **Easier**: identity is proven, not asserted. No contributor needs a cloud
  account to develop. The code appears in the `pnpm dev` terminal. Existing
  route handlers keep calling `currentUserId()` unchanged.
- **Harder**: curl and Postman need a real session cookie, obtained by
  signing in, instead of a header. Production sign-in requires a sending
  domain verified with Resend; until one exists, the deployed app cannot
  send codes. Better Auth's tables (`Session`, `Account`, `Verification`,
  `RateLimit`) are part of the schema and follow its field names.
- **Accepted tradeoff**: Better Auth's `name` is required, so a new student
  has an empty name until they finish `/welcome`. The app treats an empty
  name as "profile incomplete" rather than adding a separate flag.
- **Accepted tradeoff**: a fixed 30-day session means an active student is
  asked for a new code every 30 days. This was chosen over a sliding window
  so a lost or shared device stops working on a known date.

## See also

- [docs/specs/auth.md](../specs/auth.md): the identity contract.
- [docs/specs/auth/email-sign-in.md](../specs/auth/email-sign-in.md): the
  sign-in, sign-up, and welcome flow.
- [docs/specs/seams.md](../specs/seams.md): the email seam.
