"use client";

import { useRef, useState } from "react";
import { unlinkCreator, applyCreatorOrder } from "@/app/app/actions";
import { BoldNames } from "@/components/ui/BoldNames";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { InfoIcon, RankedIcon, UnlinkIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";

const BUTTON =
  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] bg-hover px-2.5 text-[13px] font-semibold text-accent outline-none transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-4";

/**
 * Where Reorder would be, on a copy of a ranked list that still follows its
 * creator: the order is theirs while it is linked. When the copy's order is
 * not theirs, it is put in theirs, or kept by unlinking.
 */
export function RankedLock({
  id,
  creator,
  differs,
}: {
  id: string;
  creator: string;
  differs: boolean;
}) {
  const { reload } = useLibrary();
  const { show } = useToast();
  const [asking, setAsking] = useState<"unlink" | "follow" | null>(null);
  const unlinkButton = useRef<HTMLButtonElement>(null);
  const followButton = useRef<HTMLButtonElement>(null);

  const unlink = async () => {
    setAsking(null);
    try {
      await unlinkCreator(id);
    } finally {
      await reload();
    }
  };

  const follow = async () => {
    setAsking(null);
    try {
      const done = await applyCreatorOrder(id);
      if (!done.ok) throw new Error("not done");
      show({
        variant: "success",
        title: "In their order",
        description: (
          <>
            Now in <BoldNames names={[creator]} />
            ’s ranking.
          </>
        ),
      });
    } catch {
      show({
        variant: "error",
        title: "That didn’t work",
        description: "Please try again.",
      });
    } finally {
      await reload();
    }
  };

  return (
    <div className="mr-auto flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] leading-5 text-muted">
      <span className="inline-flex min-w-0 items-start gap-1.5">
        <span
          aria-hidden="true"
          className="mt-0.5 flex shrink-0 [&_svg]:size-3.5"
        >
          <InfoIcon />
        </span>
        <span>
          {differs ? (
            <>
              Ranked by <b className="font-semibold text-primary">{creator}</b>.
              Your order is different from theirs.
            </>
          ) : (
            "Creator's order"
          )}
        </span>
      </span>
      <span className="flex flex-wrap gap-2">
        {differs && (
          <button
            ref={followButton}
            type="button"
            onClick={() => setAsking("follow")}
            className={BUTTON}
          >
            <RankedIcon />
            Use their ranking
          </button>
        )}
        <button
          ref={unlinkButton}
          type="button"
          onClick={() => setAsking("unlink")}
          className={BUTTON}
        >
          <UnlinkIcon />
          {differs ? "Keep mine, unlink" : "Unlink to reorder"}
        </button>
      </span>
      {asking === "follow" && (
        <ConfirmDialog
          title="Use their ranking?"
          message={
            <>
              Your order will be replaced by <BoldNames names={[creator]} />
              ’s ranking. Titles you added yourself stay after theirs.
            </>
          }
          confirmLabel="Use their ranking"
          confirmClassName="bg-pick text-on-pick"
          destructive={false}
          onConfirm={follow}
          onCancel={() => setAsking(null)}
          returnFocus={followButton}
        />
      )}
      {asking === "unlink" && (
        <ConfirmDialog
          title="Unlink from creator?"
          message={
            <>
              You’ll stop getting new titles from{" "}
              <BoldNames names={[creator]} />
              {differs
                ? ", and your own order stays as it is."
                : ", and you can then put the titles in your own order."}{" "}
              Your titles and progress stay.
            </>
          }
          confirmLabel="Unlink"
          confirmClassName="bg-pick text-on-pick"
          destructive={false}
          onConfirm={unlink}
          onCancel={() => setAsking(null)}
          returnFocus={unlinkButton}
        />
      )}
    </div>
  );
}
