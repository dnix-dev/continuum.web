"use client";

import { useEffect, useState } from "react";
import { searchSharedGroups } from "@/app/app/actions";
import { MIN_LENGTH } from "@/components/search/useTitleSearch";
import { GroupTile } from "@/components/search/GroupTile";
import { SharedPresets } from "@/components/home/SharedPresets";
import type { GroupAnswer } from "@/server/sharing/searchGroups";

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

  // Nothing typed: the same list as on an empty dashboard.
  if (!trimmed) return <SharedPresets />;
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
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 min-[720px]:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
      {reply.groups.map((group) => (
        <li key={group.token} className="min-w-0">
          <GroupTile group={group} />
        </li>
      ))}
    </ul>
  );
}
