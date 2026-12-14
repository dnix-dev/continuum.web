import { finishTours, restartTours } from "@/app/app/tourActions";
import { legacyKey, TOURS, type TourId } from "@/lib/tours";

// What this account has finished, and what an admin has switched off. Held in
// memory for the page; the account is the record, so every device agrees.
const done = new Set<string>();
let off = new Set<string>();
// Flags a device kept before accounts did, not yet carried to the account.
let carried: TourId[] = [];

/**
 * Loads what the server says. It only adds to what is finished, so a tour
 * closed a moment ago stays closed while its save is still on the way. Flags
 * from before accounts are read here too, so no tour repeats for anyone.
 */
export function initTours(state: { done: string[]; off: string[] }) {
  // The server draws pages too; it must keep nothing about anyone.
  if (typeof window === "undefined") return;
  for (const id of state.done) done.add(id);
  off = new Set(state.off);
  try {
    for (const { id } of TOURS) {
      if (localStorage.getItem(legacyKey(id)) === null) continue;
      if (!done.has(id) && !carried.includes(id)) carried.push(id);
      done.add(id);
    }
  } catch {}
}

/** Saves flags from before accounts to the account, then drops them here. */
export async function carryOverTours() {
  const ids = carried;
  carried = [];
  try {
    if (ids.length && (await finishTours(ids)) === false) {
      carried = ids;
      return;
    }
    for (const { id } of TOURS) localStorage.removeItem(legacyKey(id));
  } catch {
    carried = ids;
  }
}

/** Not finished, and not switched off by an admin. */
export const tourPending = (id: TourId) => !done.has(id) && !off.has(id);

/** The welcome tour is over (or off), so others may show. */
export const welcomeSettled = () => done.has("welcome") || off.has("welcome");

/** Marks a tour finished, or closed early, on the account. */
export function finishTour(id: TourId) {
  done.add(id);
  void finishTours([id]).catch(() => {});
}

/** Every tour is over: none starts again, on any page or device. */
export function finishAllTours() {
  const ids = TOURS.map((tour) => tour.id);
  for (const id of ids) done.add(id);
  carried = [];
  void finishTours(ids).catch(() => {});
}

/** Every tour may show again. */
export async function restartAllTours() {
  done.clear();
  carried = [];
  await restartTours().catch(() => {});
}
