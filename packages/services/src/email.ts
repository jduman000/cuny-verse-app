// Sends sign-in codes. The email seam (see docs/specs/seams.md):
//   local dev:  no RESEND_API_KEY → the code is logged to the dev terminal
//   production: RESEND_API_KEY + EMAIL_FROM → sent through Resend's HTTP API
// Production without a key throws rather than logging, so codes never land in
// production logs.
import { log } from "@project/log";

const RESEND_URL = "https://api.resend.com/emails";

export async function sendSignInCode(email: string, code: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email sending is not configured: set RESEND_API_KEY and EMAIL_FROM.");
    }
    log.info({ email, code }, "sign-in code (dev: logged, not emailed)");
    return;
  }

  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error("EMAIL_FROM must be set when RESEND_API_KEY is set.");

  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [email],
      subject: `Your CUNYVerse code: ${code}`,
      text: `Your CUNYVerse sign-in code is ${code}. It expires in 10 minutes.\n\nIf you didn't request this, you can ignore this email.`,
    }),
  });

  if (!res.ok) {
    // Resend's body can echo the recipient; log status only.
    log.error({ status: res.status }, "sign-in email failed to send");
    throw new Error(`Sign-in email failed with status ${res.status}`);
  }
}
