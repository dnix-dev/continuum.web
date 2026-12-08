"use client";

import { useEffect, useState } from "react";
import { loadSharedPresets } from "@/app/app/actions";
import {
  SharedGroupList,
  SharedGroupSkeletons,
  SharedViewToggle,
  useSharedView,
} from "@/components/shared-groups/SharedGroupList";
import type { GroupAnswer } from "@/server/sharing/searchGroups";

/**
 * On an empty dashboard and the Add page's Group tab: the groups other people
 * share most, so there is somewhere to start.
 */
export function SharedPresets() {
  // `undefined` while loading; `null` when it could not be loaded.
  const [reply, setReply] = useState<GroupAnswer | null | undefined>();
  const [view, setView] = useSharedView();

  useEffect(() => {
    let live = true;
    loadSharedPresets()
      .then((answer) => live && setReply(answer))
      .catch(() => live && setReply(null));
    return () => {
      live = false;
    };
  }, []);

  if (reply === null) return null;
  if (reply?.status === "off") {
    return (
      <p className="text-center text-[0.84375rem] text-secondary">
        Shared groups are turned off. Turn them on in Settings to see groups
        other people share.
      </p>
    );
  }
  if (reply && reply.groups.length === 0) return null;

  return (
    <section aria-labelledby="start-shared" className="w-full text-left">
      <div className="mb-3.5 flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <h2
            id="start-shared"
            className="text-body font-bold tracking-[-0.01em] lg:text-[1.125rem]"
          >
            Start with a shared group
          </h2>
          <p className="mt-0.5 text-[0.84375rem] text-muted">
            <span className="max-[720px]:hidden">
              Groups other people share, the most added first. Open one to add
              its titles.
            </span>
            <span className="min-[720px]:hidden">
              Most added first. Open one to add its titles.
            </span>
          </p>
        </div>
        <SharedViewToggle value={view} onChange={setView} />
      </div>
      {reply ? (
        <SharedGroupList groups={reply.groups} view={view} />
      ) : (
        <SharedGroupSkeletons view={view} />
      )}
    </section>
  );
}
