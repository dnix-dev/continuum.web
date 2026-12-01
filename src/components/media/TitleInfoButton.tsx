"use client";

import { useState } from "react";
import { fetchTitleInfo } from "@/app/app/actions";
import { InfoIcon } from "@/components/ui/icons";
import type { TitleInfo } from "@/lib/titleInfo";
import { TitleInfoDialog } from "./TitleInfoDialog";

/** "More info" on a searched title. */
export function TitleInfoButton({
  itemId,
  title,
  sourceId,
}: {
  itemId: string;
  title: string;
  sourceId: string;
}) {
  const [open, setOpen] = useState(false);
  // `undefined` while loading, `null` if the source couldn't be asked.
  const [info, setInfo] = useState<TitleInfo | null>();

  const load = async () => {
    setInfo(undefined);
    setInfo(await fetchTitleInfo(itemId).catch(() => null));
  };
  const show = () => {
    setOpen(true);
    // Asked once; a failure is tried again.
    if (!info) void load();
  };

  return (
    <>
      <button
        type="button"
        aria-label={`More info about ${title}`}
        className="mt-1 -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-caption font-medium text-accent transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover"
        onClick={show}
      >
        <InfoIcon />
        More info
      </button>
      <TitleInfoDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        sourceId={sourceId}
        info={info}
        onRetry={() => void load()}
      />
    </>
  );
}
