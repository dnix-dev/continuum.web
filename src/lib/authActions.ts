import { authClient } from "@/lib/authClient";
import { DRIVE_SCOPE } from "@/lib/drive";

interface AuthFailure {
  code?: string;
  status?: number;
}

/** Plain-language text for what the server reported. */
function messageFor({ code, status }: AuthFailure) {
  if (status === 429) return "Too many attempts. Wait a moment and try again.";
  if (code === "ACCOUNT_BANNED") return "This account has been blocked.";
  if (code === "EMAIL_NOT_VERIFIED") {
    return "Confirm your email first. We’ve sent you a new link.";
  }
  if (code === "EMAIL_BUSY") {
    return "Too many emails are going out right now. Try again later, or continue with Google.";
  }
  if (code === "EMAIL_BLOCKED") return "This email can’t be used.";
  if (code === "INVALID_TOKEN") {
    return "That link has expired or was already used. Ask for a new one.";
  }
  if (code === "INVALID_PASSWORD") return "Your current password is wrong.";
  if (code === "PASSWORD_REQUIRED") return "Enter your password.";
  if (code === "INVALID_EMAIL_OR_PASSWORD") {
    return "Those sign-in details don't match.";
  }
  if (code?.startsWith("USER_ALREADY_EXISTS")) {
    return "An account with that email already exists. Sign in instead.";
  }
  return "Something went wrong. Try again.";
}

type Result = Promise<{ error: AuthFailure | null }>;

/** The sign-in is too old for something this serious. */
export class SignInAgain extends Error {}

async function run(
  request: () => Result,
  fallback?: string,
  /** What to say when turned away for trying too often. */
  tooMany?: string,
) {
  let error: AuthFailure | null;
  try {
    ({ error } = await request());
  } catch {
    throw new Error("Couldn't reach the server. Check your connection.");
  }
  if (error?.code === "SESSION_EXPIRED") throw new SignInAgain();
  if (error?.status === 429 && tooMany) throw new Error(tooMany);
  if (error) throw new Error(fallback ?? messageFor(error));
}

export const signIn = (email: string, password: string) =>
  run(() => authClient.signIn.email({ email, password }));

/** `"confirm"` when a link was sent and nobody is signed in yet. */
export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
) {
  let token: string | null | undefined;
  await run(
    async () => {
      const { data, error } = await authClient.signUp.email({
        name,
        email,
        password,
      });
      token = data?.token;
      return { error };
    },
    undefined,
    "Too many sign-ups from your connection. Try again in an hour.",
  );
  return token ? undefined : ("confirm" as const);
}

/** A new link for an address that signed up but hasn't confirmed it. */
export const resendConfirmation = (email: string) =>
  run(
    () => authClient.sendVerificationEmail({ email, callbackURL: "/" }),
    undefined,
    "Too many tries. Wait a minute and try again.",
  );

/** Always succeeds in the same words: it doesn't say whether the address has an account. */
export const requestPasswordReset = (email: string) =>
  run(
    () =>
      authClient.requestPasswordReset({ email, redirectTo: "/reset-password" }),
    undefined,
    "Too many tries. Wait a while and try again.",
  );

/** With the token from the link in the email. */
export const resetPassword = (token: string, newPassword: string) =>
  run(() => authClient.resetPassword({ token, newPassword }));

/** Also signs out every other device. */
export const changePassword = (currentPassword: string, newPassword: string) =>
  run(() =>
    authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    }),
  );

/** For good. Without a password only for an account that has none. */
export const deleteAccount = (password?: string) =>
  run(() => authClient.deleteUser(password ? { password } : {}));

/** Leaves the page for Google; comes back to /app, or to / with `?error=`. */
export const signInWithGoogle = () =>
  run(
    () =>
      authClient.signIn.social({
        provider: "google",
        callbackURL: "/app",
        errorCallbackURL: "/",
      }),
    "Google sign-in isn't available right now.",
  );

/**
 * Asks Google for the app's own Drive folder, on top of the sign-in. Offline
 * access and a fresh consent give a refresh token, so the daily backup can run
 * without them. Leaves the page; comes back to Settings with `?drive=`.
 */
export const connectGoogleDrive = () =>
  run(
    () =>
      authClient.linkSocial({
        provider: "google",
        scopes: [DRIVE_SCOPE],
        callbackURL: "/app?drive=connected#/settings",
        errorCallbackURL: "/app?drive=failed#/settings",
        additionalParams: { access_type: "offline", prompt: "consent" },
      }),
    "Couldn't reach Google. Try again.",
  );
