"use client";

import { useEffect, useState } from "react";
import { searchSharedGroups } from "@/app/app/actions";
import { MIN_LENGTH } from "@/components/search/useTitleSearch";
import { SharedPresets } from "@/components/home/SharedPresets";
import {
  SharedGroupList,
  SharedGroupSkeletons,
  SharedViewToggle,
  useSharedView,
} from "@/components/shared-groups/SharedGroupList";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LayersIcon } from "@/components/ui/icons";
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
  onClear,
}: {
  term: string;
  /** The words Enter was last pressed on; searched at once. */
  entered: string;
  onClear: () => void;
}) {
  const [view, setView] = useSharedView();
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
  if (!trimmed) {
    return <SharedPresets emptyNote="No shared groups to suggest yet." />;
  }
  if (!wanted) {
    return (
      <p className="text-secondary">
        Type at least {MIN_LENGTH} letters, or press Enter.
      </p>
    );
  }
  if (answer?.word !== trimmed) {
    return <SharedGroupSkeletons view={view} />;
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
    // A long query is cut short; the whole of it is in the tooltip.
    const shown =
      trimmed.length > 40 ? `${trimmed.slice(0, 40).trimEnd()}…` : trimmed;
    return (
      <div role="status">
        <EmptyState
          icon={<LayersIcon />}
          title="No shared groups found"
          description={
            <>
              Nothing matches{" "}
              <b title={trimmed} className="font-semibold text-primary">
                “{shown}”
              </b>
              . Check the spelling or try another group name.
            </>
          }
          action={
            <Button
              variant="soft"
              className="h-10 min-h-0 w-full rounded-[12px] px-[18px] text-[14.5px] font-semibold focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:w-auto"
              onClick={onClear}
            >
              Clear search
            </Button>
          }
        />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex justify-end">
        <SharedViewToggle value={view} onChange={setView} />
      </div>
      <SharedGroupList groups={reply.groups} view={view} />
    </div>
  );
}
