// "Try the demo": each visitor gets their own filled library, removed after a
// day, so nobody can spoil it for the next one.
import { randomBytes, randomUUID } from "node:crypto";
import { DEMO_DOMAIN, DEMO_HOURS } from "@/lib/demo";
import { TOURS } from "@/lib/tours";
import { auth } from "./auth";
import { db } from "./db";
import { utcDay } from "./utcDay";
import { applyOp } from "./library/apply";
import { catalogForResult } from "./search/catalog";
import { parseResultId } from "./search";

const MAX_DEMOS = 150;
const PER_ADDRESS = 5; // an hour
const HOUR_MS = 3_600_000;

// What a demo library holds, with how far its visitor has got.
const TITLES = [
  { resultId: "tmdb:tv:1396", watched: 14 }, // Breaking Bad
  { resultId: "tmdb:tv:209867", watched: 9 }, // Frieren
  { resultId: "mangaupdates:series:15180124327", watched: 141 }, // Solo Leveling
  { resultId: "tmdb:collection:119", watched: 2 }, // The Lord of the Rings
  { resultId: "tmdb:movie:27205", watched: 1 }, // Inception
  // Omniscient Reader's Viewpoint, the web novel
  { resultId: "mangaupdates:series:25659407449", watched: 41 },
];

const made = new Map<string, number[]>();

/** Counts this one, unless the address has made enough this hour. */
export function allowDemo(address: string | null, now = Date.now()) {
  if (!address) return true; // The total below still applies.
  const recent = (made.get(address) ?? []).filter((at) => now - at < HOUR_MS);
  if (recent.length >= PER_ADDRESS) return false;
  made.set(address, [...recent, now]);
  if (made.size > 5000) made.clear();
  return true;
}

export class DemoFull extends Error {}

export async function removeExpiredDemos(now = Date.now()) {
  const { count } = await db.user.deleteMany({
    where: {
      email: { endsWith: `@${DEMO_DOMAIN}` },
      createdAt: { lt: new Date(now - DEMO_HOURS * HOUR_MS) },
    },
  });
  return count;
}

/** The stored copy however old, so starting a demo rarely waits on a source. */
async function ensureStored(resultId: string) {
  const { source, externalId } = parseResultId(resultId);
  const stored = await db.catalogTitle.findFirst({
    where: { source, externalId },
  });
  if (!stored) await catalogForResult(resultId);
}

/** Fills a new account. A title that can't be fetched is simply left out. */
export async function fillDemo(userId: string, now = Date.now()) {
  const ready = await Promise.allSettled(
    TITLES.map(({ resultId }) => ensureStored(resultId)),
  );
  // In reverse, so the first listed is the most recently used.
  for (const [index, { resultId, watched }] of [
    ...TITLES.entries(),
  ].reverse()) {
    if (ready[index].status === "rejected") continue;
    try {
      const item = await applyOp(userId, {
        type: "addFromSearch",
        itemId: randomUUID(),
        resultId,
      });
      if (!item) continue;
      const at = now - index * HOUR_MS;
      await applyOp(userId, {
        type: "setWatched",
        itemId: item.id,
        // A minute apart, so the furthest one is the latest.
        entries: item.entries.slice(0, watched).map((entry, i, done) => ({
          id: entry.id,
          watched: true,
          watchedAt: new Date(
            at - (done.length - 1 - i) * 60_000,
          ).toISOString(),
        })),
        progressAt: at,
      });
    } catch (error) {
      console.error("Demo title failed:", (error as Error).message);
    }
  }
  // Something to look at even if no source can be reached.
  if (await db.libraryItem.count({ where: { userId } })) return;
  await applyOp(userId, {
    type: "addCustom",
    itemId: randomUUID(),
    input: {
      title: "A web novel I'm reading",
      type: "novel",
      count: 120,
      done: 41,
      notes: "Titles you can't search for are added by hand, like this one.",
    },
  });
}

/** Adds one to the day's total. A demo that works isn't lost over this. */
export async function countDemo(now = Date.now()) {
  const day = utcDay(now);
  try {
    await db.demoCount.upsert({
      where: { day },
      create: { day, count: 1 },
      update: { count: { increment: 1 } },
    });
  } catch (error) {
    console.error("Demo count failed:", (error as Error).message);
  }
}

/** Makes the account, signs the visitor in to it and fills it. */
export async function createDemo(requestHeaders: Headers) {
  await removeExpiredDemos();
  const open = await db.user.count({
    where: { email: { endsWith: `@${DEMO_DOMAIN}` } },
  });
  if (open >= MAX_DEMOS) throw new DemoFull();

  const email = `${randomBytes(12).toString("hex")}@${DEMO_DOMAIN}`;
  // Never shown or needed again, beyond signing in just below.
  const password = randomBytes(24).toString("base64url");
  const { user } = await auth.api.signUpEmail({
    body: { name: "Demo visitor", email, password },
    headers: requestHeaders,
  });
  // A sign-up that has to be confirmed starts no session, so sign in. Demo
  // addresses are made confirmed.
  await auth.api.signInEmail({
    body: { email, password },
    headers: requestHeaders,
  });
  await fillDemo(user.id);
  // A demo visitor has the whole app to look at and a new account each time,
  // so the walkthroughs would start again on every visit: they stay off.
  await db.user.update({
    where: { id: user.id },
    data: { toursDone: TOURS.map((tour) => tour.id) },
  });
  await countDemo();
  return user.id;
}
