// The one way a library is changed. `userId` comes from the session, never
// from the browser's data.
import type { LibraryOp } from "@/lib/libraryOps";
import { db } from "@/server/db";
import { applyEntryOp } from "./entryOps";
import { applyTitleOp } from "./titleOps";

export function applyOp(userId: string, op: LibraryOp) {
  return db.$transaction(
    async (tx) => {
      switch (op.type) {
        case "setWatched":
        case "addEntry":
        case "addMovie":
        case "moveEntry":
        case "renameEntry":
        case "removeEntry":
        case "restoreEntry":
          await applyEntryOp(tx, userId, op);
          return undefined;
        default:
          return applyTitleOp(tx, userId, op);
      }
    },
    { timeout: 30_000 },
  );
}
