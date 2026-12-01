// The auth/identity layer: Better Auth email-code sign-in for @login.cuny.edu
// addresses, and the helpers server code uses to learn who is signed in.
export { getAuth, createAuth, SESSION_DAYS, CODE_LENGTH, NOT_CUNY_EMAIL, type Auth } from "./auth";
export {
  currentUserId,
  currentStudent,
  studentFromHeaders,
  requireStudent,
  type CurrentStudent,
} from "./current-user";
export { isCunyEmail, normalizeEmail, CUNY_EMAIL_DOMAIN } from "./email-domain";
