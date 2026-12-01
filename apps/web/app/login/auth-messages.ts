// Maps Better Auth client errors to the messages the login form shows.
// Raw server messages are never shown.

export const CODE_LENGTH_CLIENT = 6;

type AuthError = { code?: string; status?: number };

export function messageForAuthError(error: AuthError): string {
  if (error.status === 429) return "Too many requests. Wait a minute, then try again.";
  switch (error.code) {
    case "EMAIL_NOT_CUNY":
      return "Use your @login.cuny.edu email address.";
    case "INVALID_OTP":
      return "That code is incorrect. Check the email and try again.";
    case "OTP_EXPIRED":
      return "That code has expired. Send a new code.";
    case "TOO_MANY_ATTEMPTS":
      return "Too many incorrect tries. Send a new code.";
    default:
      return "Something went wrong. Try again.";
  }
}
