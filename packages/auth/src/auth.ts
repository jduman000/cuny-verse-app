// Better Auth configured for email-code sign-in restricted to @login.cuny.edu.
// Sign-in doubles as sign-up: the first verified code creates the Student.
// Contract: docs/specs/auth.md. Decision: docs/adr/0012-email-otp-better-auth.md.
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { emailOTP } from "better-auth/plugins";
import { prisma } from "@project/db";
import { sendSignInCode } from "@project/services";
import { isCunyEmail } from "./email-domain";

export const SESSION_DAYS = 30;
export const CODE_LENGTH = 6;
export const CODE_TTL_SECONDS = 10 * 60;
export const CODE_ATTEMPTS = 3;

export const NOT_CUNY_EMAIL = "Use your @login.cuny.edu email address.";

// Local dev and tests run without configuration; production must set
// BETTER_AUTH_SECRET (Better Auth refuses to start in production without it).
const DEV_SECRET = "cunyverse-local-dev-secret-not-for-production-use";

// Endpoints the email-otp plugin ships that this app does not use. There are
// no passwords, and changing email is out of scope.
const UNUSED_PATHS = [
  "/email-otp/request-password-reset",
  "/forget-password/email-otp",
  "/email-otp/reset-password",
  "/email-otp/request-email-change",
  "/email-otp/change-email",
  "/email-otp/verify-email",
  "/update-user",
  "/change-email",
];

type SendCode = (email: string, code: string) => Promise<void>;

export function createAuth({ sendCode }: { sendCode: SendCode }) {
  const trustedOrigins = [
    ...(process.env.BETTER_AUTH_URL ? [new URL(process.env.BETTER_AUTH_URL).origin] : []),
    ...(process.env.NODE_ENV === "production" ? [] : ["http://localhost:3000"]),
  ];

  return betterAuth({
    secret:
      process.env.BETTER_AUTH_SECRET ??
      (process.env.NODE_ENV === "production" ? undefined : DEV_SECRET),
    baseURL:
      process.env.BETTER_AUTH_URL ??
      (process.env.NODE_ENV === "production" ? undefined : "http://localhost:3000"),
    trustedOrigins,
    database: prismaAdapter(prisma, { provider: "postgresql" }),
    user: { modelName: "student" },
    session: {
      expiresIn: SESSION_DAYS * 24 * 60 * 60,
      // 30 days from the code, not from last use: using the app never extends it.
      disableSessionRefresh: true,
    },
    rateLimit: { storage: "database" },
    disabledPaths: UNUSED_PATHS,
    hooks: {
      // Every endpoint that takes an email gets the CUNY check before any
      // code is created or sent.
      before: createAuthMiddleware(async (ctx) => {
        const email = (ctx.body as { email?: unknown } | undefined)?.email;
        if (email !== undefined && (typeof email !== "string" || !isCunyEmail(email))) {
          throw new APIError("BAD_REQUEST", { code: "EMAIL_NOT_CUNY", message: NOT_CUNY_EMAIL });
        }
      }),
    },
    databaseHooks: {
      user: {
        create: {
          // Backstop: no code path creates a non-CUNY student.
          before: async (user) => (isCunyEmail(user.email) ? undefined : false),
        },
      },
    },
    plugins: [
      emailOTP({
        otpLength: CODE_LENGTH,
        expiresIn: CODE_TTL_SECONDS,
        allowedAttempts: CODE_ATTEMPTS,
        storeOTP: "hashed",
        sendVerificationOTP: async ({ email, otp, type }) => {
          if (type !== "sign-in") return;
          await sendCode(email, otp);
        },
      }),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;

// Created on first use, not at import: `next build` imports every route, and
// building must not require production secrets.
let instance: Auth | undefined;
export function getAuth(): Auth {
  return (instance ??= createAuth({ sendCode: sendSignInCode }));
}
