"use client";

import { useEffect, useState } from "react";
import { loadSharedPresets } from "@/app/app/actions";
import { GroupTile } from "@/components/search/SharedGroupSearch";
import type { GroupAnswer } from "@/server/sharing/searchGroups";

/**
 * On an empty dashboard: the groups other people share most, so there is
 * somewhere to start. Shows whether shared groups are on at all.
 */
export function SharedPresets() {
  // `undefined` while loading; `null` when it could not be loaded.
  const [reply, setReply] = useState<GroupAnswer | null | undefined>();

  useEffect(() => {
    let live = true;
    loadSharedPresets()
      .then((answer) => live && setReply(answer))
      .catch(() => live && setReply(null));
    return () => {
      live = false;
    };
  }, []);

  if (!reply) return null;
  if (reply.status === "off") {
    return (
      <p className="text-center text-[0.84375rem] text-secondary">
        Shared groups are turned off. Turn them on in Settings to see groups
        other people share.
      </p>
    );
  }
  if (reply.groups.length === 0) return null;

  return (
    <section aria-labelledby="start-shared" className="w-full">
      <h2 id="start-shared" className="text-[1.0625rem] font-bold">
        Start with a shared group
      </h2>
      <p className="mt-1 text-[0.84375rem] text-secondary">
        Groups other people share, the most added first. Open one to add its
        titles.
      </p>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 min-[720px]:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
        {reply.groups.map((group) => (
          <li key={group.token} className="min-w-0">
            <GroupTile group={group} />
          </li>
        ))}
      </ul>
    </section>
  );
}
