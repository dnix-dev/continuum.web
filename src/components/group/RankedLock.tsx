"use client";

import { useRef, useState } from "react";
import { unlinkCreator } from "@/app/app/actions";
import { BoldNames } from "@/components/ui/BoldNames";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { InfoIcon, UnlinkIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";

/**
 * Where Reorder would be, on a copy of a ranked list that still follows its
 * creator: the order is theirs while it is linked, and unlinking hands it over.
 */
export function RankedLock({ id, creator }: { id: string; creator: string }) {
  const { reload } = useLibrary();
  const [asking, setAsking] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  const unlink = async () => {
    setAsking(false);
    try {
      await unlinkCreator(id);
    } finally {
      await reload();
    }
  };

  return (
    <div className="mr-auto flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] leading-5 text-muted">
      <span className="inline-flex min-w-0 items-start gap-1.5">
        <span
          aria-hidden="true"
          className="mt-0.5 flex shrink-0 [&_svg]:size-3.5"
        >
          <InfoIcon />
        </span>
        <span>
          Ranked by <b className="font-semibold text-primary">{creator}</b>. The
          order stays theirs while linked.
        </span>
      </span>
      <button
        ref={button}
        type="button"
        onClick={() => setAsking(true)}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] bg-hover px-2.5 text-[13px] font-semibold text-accent transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-4"
      >
        <UnlinkIcon />
        Unlink to reorder
      </button>
      {asking && (
        <ConfirmDialog
          title="Unlink from creator?"
          message={
            <>
              You’ll stop getting new titles from{" "}
              <BoldNames names={[creator]} />, and you can then put the titles
              in your own order. Your titles and progress stay.
            </>
          }
          confirmLabel="Unlink"
          confirmClassName="bg-pick text-on-pick"
          destructive={false}
          onConfirm={unlink}
          onCancel={() => setAsking(false)}
          returnFocus={button}
        />
      )}
    </div>
  );
}
