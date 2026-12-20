// The one way a library is changed. `userId` comes from the session, never
// from the browser's data.
import type { LibraryOp } from "@/lib/libraryOps";
import { db } from "@/server/db";
import { catalogForResult } from "@/server/search/catalog";
import { applyEntryOp } from "./entryOps";
import { applyTitleOp } from "./titleOps";
import { tagForResult } from "@/server/search/autoTag";

export async function applyOp(userId: string, op: LibraryOp) {
  // Asking a source can take seconds, so it happens outside the transaction.
  const found =
    op.type === "addFromSearch"
      ? {
          catalogTitleId: (await catalogForResult(op.resultId)).id,
          tag: await tagForResult(op.resultId),
        }
      : undefined;
  return db.$transaction(
    async (tx) => {
      switch (op.type) {
        case "setWatched":
        case "addEntry":
        case "addMovie":
        case "moveEntry":
        case "renameEntry":
        case "setShort":
        case "setPosition":
        case "setEntryNote":
        case "setEntryTag":
        case "setEntryLink":
        case "removeEntry":
        case "restoreEntry":
        case "restoreHidden":
        case "liftChapterLimit":
          await applyEntryOp(tx, userId, op);
          return undefined;
        default:
          return applyTitleOp(tx, userId, op, found);
      }
    },
    { timeout: 30_000 },
  );
}
