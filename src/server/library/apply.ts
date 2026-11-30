// The one way a library is changed. `userId` comes from the session, never
// from the browser's data.
import type { LibraryOp } from "@/lib/libraryOps";
import { db } from "@/server/db";
import { catalogForResult } from "@/server/search/catalog";
import { applyEntryOp } from "./entryOps";
import { applyTitleOp } from "./titleOps";

export async function applyOp(userId: string, op: LibraryOp) {
  // Asking a source can take seconds, so it happens outside the transaction.
  const catalogTitleId =
    op.type === "addFromSearch"
      ? (await catalogForResult(op.resultId)).id
      : undefined;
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
          return applyTitleOp(tx, userId, op, catalogTitleId);
      }
    },
    { timeout: 30_000 },
  );
}
