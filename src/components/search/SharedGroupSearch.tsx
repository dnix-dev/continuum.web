"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { searchSharedGroups } from "@/app/app/actions";
import { MIN_LENGTH } from "@/components/search/useTitleSearch";
import { CoverStack } from "@/components/library/cover-stack";
import { kindsLine } from "@/lib/kindsLine";
import type {
  GroupAnswer,
  SharedGroupHit,
} from "@/server/sharing/searchGroups";

// Waits a moment after typing, as the title search does.
const DELAY_MS = 500;

/**
 * The Group tab: shared groups by name. Each one opens its shared page, where
 * the viewer confirms adding it.
 */
export function SharedGroupSearch({
  term,
  entered,
}: {
  term: string;
  /** The words Enter was last pressed on; searched at once. */
  entered: string;
}) {
  const trimmed = term.trim();
  const asked = trimmed === entered.trim();
  const wanted = Boolean(trimmed) && (asked || trimmed.length >= MIN_LENGTH);
  const [answer, setAnswer] = useState<{
    word: string;
    reply: GroupAnswer | null;
  }>();

  useEffect(() => {
    if (!wanted) return;
    let current = true;
    const timer = setTimeout(
      async () => {
        const reply = await searchSharedGroups(trimmed).catch(() => null);
        // A slower, older search must not replace a newer one.
        if (current) setAnswer({ word: trimmed, reply });
      },
      asked ? 0 : DELAY_MS,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [trimmed, wanted, asked]);

  if (!trimmed) {
    return (
      <p className="text-secondary">
        Type part of a group&apos;s name to find groups other people have
        shared.
      </p>
    );
  }
  if (!wanted) {
    return (
      <p className="text-secondary">
        Type at least {MIN_LENGTH} letters, or press Enter.
      </p>
    );
  }
  if (answer?.word !== trimmed) {
    return <p className="text-secondary">Searching…</p>;
  }
  const { reply } = answer;
  if (!reply) {
    return (
      <p className="text-secondary">
        Couldn&apos;t search right now. Try again.
      </p>
    );
  }
  if (reply.status === "off") {
    return (
      <p className="text-secondary">
        Shared groups are turned off. You can turn them on in Settings.
      </p>
    );
  }
  if (reply.groups.length === 0) {
    return (
      <p className="text-secondary">No shared groups match “{trimmed}”.</p>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {reply.groups.map((group) => (
        <GroupRow key={group.token} group={group} />
      ))}
    </ul>
  );
}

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
        className="h-24 w-16 rounded-[10px] min-[720px]:h-28 min-[720px]:w-[4.5rem] [&:not(:first-child)]:-ml-[26px] min-[720px]:[&:not(:first-child)]:-ml-[24px]"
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

/** One shared group: opens its page, where adding is confirmed. */
function GroupRow({ group }: { group: SharedGroupHit }) {
  const kinds = kindsLine(group.kinds);
  return (
    <li>
      <Link
        href={`/share/${group.token}`}
        className="flex items-center gap-3 rounded-[14px] bg-tint p-3 transition-colors outline-none hover:bg-hover focus-visible:shadow-(--shadow-add-focus)"
      >
        {group.covers.length > 0 && (
          <CoverStack
            items={group.covers}
            edgeClassName="pl-1"
            className="h-12 w-8 rounded-[8px] [&:not(:first-child)]:-ml-[16px] min-[720px]:[&:not(:first-child)]:-ml-[14px]"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-primary">
            {group.name}
          </p>
          <p className="truncate text-[12.5px] text-secondary">
            {kinds} · shared by {group.sharer.name}
          </p>
          <p className="truncate text-[12.5px] text-secondary">
            {importedWords(group.imports)}
          </p>
        </div>
      </Link>
    </li>
  );
}
