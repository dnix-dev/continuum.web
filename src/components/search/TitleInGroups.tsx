"use client";

import { useEffect, useId, useState } from "react";
import { findGroupsWithTitle } from "@/app/app/actions";
import { MIN_LENGTH } from "@/components/search/useTitleSearch";
import {
  SharedGroupList,
  useSharedView,
} from "@/components/shared-groups/SharedGroupList";
import type { GroupAnswer } from "@/server/sharing/searchGroups";

/**
 * For a title the sources don't have (nothing they found looks like what was
 * typed): shared groups that hold one with those words, typed in by someone or
 * kept in the catalogue. Nothing shows when none does, or shared groups are
 * turned off.
 */
export function TitleInGroups({ term }: { term: string }) {
  const word = term.trim();
  const headingId = useId();
  const [view] = useSharedView();
  const [answer, setAnswer] = useState<{
    word: string;
    reply: GroupAnswer | null;
  }>();

  useEffect(() => {
    if (word.length < MIN_LENGTH) return;
    let current = true;
    findGroupsWithTitle(word)
      .catch(() => null)
      .then((reply) => {
        // A slower, older answer must not replace a newer one.
        if (current) setAnswer({ word, reply });
      });
    return () => {
      current = false;
    };
  }, [word]);

  const reply = answer?.word === word ? answer.reply : undefined;
  if (!reply || reply.status !== "ok" || reply.groups.length === 0) return null;
  return (
    <section aria-labelledby={headingId} className="mt-2">
      <h2
        id={headingId}
        className="mb-3 text-[15px] font-bold tracking-[-0.005em] text-primary"
      >
        Found in shared groups
      </h2>
      <SharedGroupList groups={reply.groups} view={view} />
    </section>
  );
}
