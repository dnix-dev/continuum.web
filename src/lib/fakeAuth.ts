import { dummyUser } from "@/data/dummy";
import type { User } from "@/types/media";

// Stand-ins for real auth. Every trigger here goes away with the backend.
export const NEW_USER_ID = "new";
const WRONG_PASSWORD = "wrongpass";
const DELAY_MS = 900;

const wait = () => new Promise((resolve) => setTimeout(resolve, DELAY_MS));

export async function fakeSignIn(email: string, password: string) {
  await wait();
  if (password === WRONG_PASSWORD)
    throw new Error("That password doesn't match.");
  return { ...dummyUser, email };
}

/** A new account starts with an empty library. */
export async function fakeSignUp(name: string, email: string): Promise<User> {
  await wait();
  return { id: NEW_USER_ID, name, email, provider: "credentials" };
}

export async function fakeGoogleSignIn(): Promise<User> {
  await wait();
  if (new URLSearchParams(window.location.search).get("google") === "fail") {
    throw new Error("Couldn't connect to Google. Try again.");
  }
  return { ...dummyUser, provider: "google", image: "/avatar-google.svg" };
}
