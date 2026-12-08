"use client";

import Link from "next/link";
import { CoverStack } from "@/components/library/cover-stack";
import { kindsLine } from "@/lib/kindsLine";
import type { SharedGroupHit } from "@/server/sharing/searchGroups";

/** "Imported 1 time", "Imported 12 times". */
const importedWords = (times: number) =>
  `Imported ${times} ${times === 1 ? "time" : "times"}`;

/** One shared group as a tile, for the grid on an empty dashboard. */
export function GroupTile({ group }: { group: SharedGroupHit }) {
  const kinds = kindsLine(group.kinds);
  return (
    <Link
      href={`/share/${group.token}`}
      className="flex h-full flex-col gap-3 rounded-[14px] bg-tint p-3 transition-colors outline-none hover:bg-hover focus-visible:shadow-(--shadow-add-focus)"
    >
      <CoverStack
        items={group.covers}
        edgeClassName="pl-1"
        className="h-24 w-16 rounded-[10px] min-[720px]:h-28 min-[720px]:w-[4.5rem] [&:not(:first-child)]:-ml-[45px] min-[720px]:[&:not(:first-child)]:-ml-[48px]"
      />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold text-primary">
          {group.name}
        </p>
        <p className="text-[12.5px] leading-4 text-secondary">
          {kinds} · shared by {group.sharer.name}
        </p>
        <p className="text-[12.5px] leading-4 text-secondary">
          {importedWords(group.imports)}
        </p>
      </div>
    </Link>
  );
}
