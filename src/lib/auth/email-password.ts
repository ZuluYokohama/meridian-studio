/**
 * Local email/password sign-in (this app's Better Auth DB — not the broker).
 *
 * Enabled for Meridian's existing sign-up and sign-in forms. Set
 * `emailAndPasswordEnabled` to `false` below to disable local credentials.
 * The forms use `authClient.signUp.email` /
 * `authClient.signIn.email` from `@/lib/auth/client` (see the auth skill).
 *
 * Do NOT edit `server.ts` for this — that file is frozen pre-wired config.
 */
export const emailAndPasswordEnabled = true;
