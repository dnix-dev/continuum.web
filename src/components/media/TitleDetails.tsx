"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchTitleInfo } from "@/app/app/actions";
import { savesSettled } from "@/context/saveQueue";
import type { TitleInfo } from "@/lib/titleInfo";
import { SourceLink } from "./SourceLink";
import { InfoBody } from "./TitleInfoDialog";

/** What "More info" says, shown on the page itself. */
export function TitleDetails({
  itemId,
  sourceId,
}: {
  itemId: string;
  sourceId: string;
}) {
  // `undefined` while loading, `null` if the source couldn't be asked.
  const [info, setInfo] = useState<TitleInfo | null>();

  const ask = useCallback(
    () =>
      // A title added a moment ago may still be on its way to the server.
      savesSettled()
        .then(() => fetchTitleInfo(itemId))
        .catch(() => null)
        .then(setInfo),
    [itemId],
  );
  useEffect(() => {
    void ask();
  }, [ask]);

  return (
    <div className="mt-3 flex w-full flex-1 flex-col justify-between gap-3 border-t border-border pt-3">
      <InfoBody
        compact
        info={info}
        onRetry={() => {
          setInfo(undefined);
          void ask();
        }}
      />
      {/* Last, so it sits level with the foot of the poster. */}
      <div className="-mb-3">
        <SourceLink sourceId={sourceId} />
      </div>
    </div>
  );
}
