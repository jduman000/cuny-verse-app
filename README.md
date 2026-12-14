# CUNYVerse

A community for CUNY students: find your class's channel, join it, and ask
and answer questions with your classmates.

**Live:** https://cuny-verse-app.vercel.app/

## What it does

- Sign in or sign up with a one-time code sent to your `@login.cuny.edu`
  email — no passwords, CUNY students only ([spec](docs/specs/auth/email-sign-in.md))
- Pick a college and search its class channels ([spec](docs/specs/channels/channel-browser.md))
- Join a channel, post questions, reply to classmates, and post anonymously
  when you'd rather not attach your name ([spec](docs/specs/community/discussions.md))
- See your own posts in one place ([spec](docs/specs/community/posts.md))

The college and course list is a prototype: Queens College channels have live
discussions; the other colleges are placeholders.

## Run it locally

No Docker, no cloud account — everything runs from npm.

```bash
pnpm install
pnpm prisma:generate     # typed DB client
pnpm dev                 # web + worker + your own Postgres + Azurite
pnpm db:seed             # demo data (with dev running)
```

Check it worked: `http://localhost:3000/api/health` → `{"status":"ok","db":"ok"}`.
In local dev, sign-in codes are printed to the `pnpm dev` terminal instead of
emailed. All commands: see `package.json` scripts, or `CONTRIBUTING.md` for the
pre-push set (`pnpm test && pnpm typecheck && pnpm build`).

## How it's built

A Next.js app serves both the pages and a small JSON API. Postgres, through
Prisma, stores students, colleges, channels, memberships, posts, and replies,
and every query is scoped to the signed-in student. Better Auth handles
email-code sign-in (Resend delivers the code in production), and a background
worker reads an Azure Storage queue, ready for future jobs.

The deeper story lives in the docs, organized by the question you're asking —
decisions in [`docs/adr/`](docs/adr/), behavior in [`docs/specs/`](docs/specs/),
history in [`docs/postmortems/`](docs/postmortems/), procedures in
[`docs/runbooks/`](docs/runbooks/). Start at [`docs/README.md`](docs/README.md).

## Team

- Mret Hein — [@mret-hein98](https://github.com/mret-hein98)
- Jonathan Duman — [@jduman000](https://github.com/jduman000)
- Baset Sowab — [@basetsowab](https://github.com/basetsowab)
- Mohammad Zaman — [@mohammadzaman1](https://github.com/mohammadzaman1)

## Contributing

Workflow, ground rules, and the documentation system: [`CONTRIBUTING.md`](CONTRIBUTING.md).
Agent conventions (any harness): [`AGENTS.md`](AGENTS.md).

---

<sub>Built on the CTP C12 full-stack starter — Next.js · Prisma · Postgres · Azure.</sub>
