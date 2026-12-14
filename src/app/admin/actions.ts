"use server";

import { revalidatePath } from "next/cache";
import { setTourEnabled } from "@/server/tours";
import { adminId } from "@/server/admin/access";
import { dismissReports, endLink, setHidden } from "@/server/admin/groups";
import {
  banUser,
  blockEmail,
  setSharingBlocked,
  unbanUser,
  unblockEmail,
  type BlockResult,
} from "@/server/admin/users";

const GROUP_ACTIONS = {
  hide: (id: string) => setHidden(id, true),
  restore: (id: string) => setHidden(id, false),
  dismiss: dismissReports,
  end: endLink,
};

const USER_ACTIONS = {
  blockSharing: (id: string) => setSharingBlocked(id, true),
  allowSharing: (id: string) => setSharingBlocked(id, false),
  ban: banUser,
  unban: unbanUser,
};

export type GroupAction = keyof typeof GROUP_ACTIONS;
export type UserAction = keyof typeof USER_ACTIONS;

/** Anyone can call a server action, so each one asks who is calling. */
async function act<T extends Record<string, (id: string) => Promise<unknown>>>(
  actions: T,
  action: unknown,
  id: unknown,
): Promise<boolean> {
  if (!(await adminId())) return false;
  if (typeof id !== "string" || typeof action !== "string") return false;
  if (!Object.hasOwn(actions, action)) return false;
  const done = await actions[action](id);
  revalidatePath("/admin");
  return done !== false;
}

export async function moderateGroup(action: unknown, groupId: unknown) {
  return act(GROUP_ACTIONS, action, groupId);
}

export async function moderateUser(action: unknown, userId: unknown) {
  return act(USER_ACTIONS, action, userId);
}

export async function addBlockedEmail(
  email: unknown,
): Promise<BlockResult | "failed"> {
  if (!(await adminId()) || typeof email !== "string") return "failed";
  const result = await blockEmail(email);
  revalidatePath("/admin");
  return result;
}

export async function removeBlockedEmail(email: unknown): Promise<boolean> {
  if (!(await adminId()) || typeof email !== "string") return false;
  await unblockEmail(email);
  revalidatePath("/admin");
  return true;
}

export async function switchTour(id: unknown, on: unknown): Promise<boolean> {
  if (!(await adminId())) return false;
  const done = await setTourEnabled(id, on);
  revalidatePath("/admin");
  return done;
}
