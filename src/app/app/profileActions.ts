"use server";

import { headers } from "next/headers";
import { MAX_AVATAR_BYTES } from "@/lib/avatars";
import { ACCENTS, MODES } from "@/lib/theme";
import { isDemoEmail } from "@/lib/demo";
import { auth } from "@/server/auth";
import { readLook, renameUser, saveLook } from "@/server/account";
import { choosePreset, uploadAvatar } from "@/server/avatars";
import {
  readShowSharedGroups,
  setShowSharedGroups,
} from "@/server/sharing/searchGroups";

// These can be called by anyone with any data, so each checks both.
async function attempt(
  work: (userId: string) => Promise<unknown>,
  { forDemo = true } = {},
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || (!forDemo && isDemoEmail(session.user.email))) return false;
  try {
    await work(session.user.id);
    return true;
  } catch (error) {
    console.error("Profile change rejected:", (error as Error).message);
    return false;
  }
}

export async function saveAvatarChoice(preset: unknown) {
  if (preset !== null && typeof preset !== "string") return false;
  return attempt((userId) => choosePreset(userId, preset));
}

export async function saveAvatarUpload(form: FormData) {
  const file = form.get("file");
  if (!(file instanceof Blob) || file.size > MAX_AVATAR_BYTES) return false;
  const data = new Uint8Array(await file.arrayBuffer());
  return attempt((userId) => uploadAvatar(userId, data), { forDemo: false });
}

/** Whether shared groups show when adding titles. */
export async function loadShowSharedGroups() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return readShowSharedGroups(session.user.id);
}

export async function saveShowSharedGroups(on: unknown) {
  if (typeof on !== "boolean") return false;
  return attempt((userId) => setShowSharedGroups(userId, on));
}

export async function saveDisplayName(name: unknown) {
  if (typeof name !== "string") return false;
  return attempt((userId) => renameUser(userId, name));
}

/** The signed-in user's saved theme, so it follows them to any browser. */
export async function loadLook() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { mode, accent } = await readLook(session.user.id);
  return {
    mode: MODES.find((one) => one === mode) ?? null,
    accent: ACCENTS.find((one) => one === accent) ?? null,
  };
}

export async function saveLookChoice(mode: unknown, accent: unknown) {
  const validMode = MODES.find((one) => one === mode);
  const validAccent = ACCENTS.find((one) => one === accent);
  if (!validMode || !validAccent) return false;
  return attempt((userId) => saveLook(userId, validMode, validAccent));
}
