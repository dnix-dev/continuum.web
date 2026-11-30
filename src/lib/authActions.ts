import { authClient } from "@/lib/authClient";

interface AuthFailure {
  code?: string;
  status?: number;
}

const MISMATCH = [
  "INVALID_EMAIL_OR_PASSWORD",
  "INVALID_USERNAME_OR_PASSWORD",
  "INVALID_USERNAME",
  "USERNAME_TOO_SHORT",
  "USERNAME_TOO_LONG",
];

/** Plain-language text for what the server reported. */
function messageFor({ code, status }: AuthFailure) {
  if (status === 429) return "Too many attempts. Wait a moment and try again.";
  // A name too short or oddly spelt to exist is simply a mismatch too.
  if (code && MISMATCH.includes(code)) {
    return "Those sign-in details don't match.";
  }
  if (code === "USERNAME_IS_ALREADY_TAKEN") {
    return "That username is taken. Try another.";
  }
  if (code?.startsWith("USER_ALREADY_EXISTS")) {
    return "An account with that email already exists. Sign in instead.";
  }
  return "Something went wrong. Try again.";
}

type Result = Promise<{ error: AuthFailure | null }>;

async function run(request: () => Result, fallback?: string) {
  let error: AuthFailure | null;
  try {
    ({ error } = await request());
  } catch {
    throw new Error("Couldn't reach the server. Check your connection.");
  }
  if (error) throw new Error(fallback ?? messageFor(error));
}

/** Usernames can't hold an "@", so that tells the two apart. */
export const signIn = (identifier: string, password: string) =>
  identifier.includes("@")
    ? run(() => authClient.signIn.email({ email: identifier, password }))
    : run(() => authClient.signIn.username({ username: identifier, password }));

export const signUpWithEmail = (
  name: string,
  email: string,
  password: string,
  username?: string,
) => run(() => authClient.signUp.email({ name, email, password, username }));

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
