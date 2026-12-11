import Link from "next/link";
import type { LibraryData } from "@/lib/libraryOps";

/** Why a group isn't in other people's Group tab: one like it is listed. */
export function UnlistedNote({
  other,
}: {
  other?: LibraryData["unlisted"][string];
}) {
  if (!other) return null;
  return (
    <p className="mt-3 rounded-[12px] bg-hover px-3 py-2.5 text-[12.5px] leading-normal text-secondary">
      <b className="block font-semibold text-primary">
        Not listed in Add → Group
      </b>
      {other.mine ? (
        "Another of your groups has the same titles."
      ) : (
        <>
          <b className="font-semibold text-primary">{other.creator}</b> already
          shares a group with the same titles.
        </>
      )}{" "}
      Your link still works. Add or remove a title to be listed.{" "}
      {!other.mine && (
        <Link
          href={`/share/${other.token}`}
          className="font-semibold text-accent-hover underline underline-offset-2"
        >
          View their group
        </Link>
      )}
    </p>
  );
}
