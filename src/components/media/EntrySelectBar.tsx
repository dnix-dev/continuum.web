"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { STICKY_BAR } from "@/components/ui/stickyBar";
import { cn } from "@/lib/cn";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CountBadge } from "@/components/ui/CountBadge";
import { useEntryEditing, type EntryEditing } from "./EntryEditing";

/**
 * The bar above a title's entries while they are picked: how many, select all,
 * cancel, skip and delete the picked ones after a confirm.
 * At least one entry always stays, so delete is off when every one is picked.
 */
export function EntrySelectBar({
  count,
  total,
  noun,
  onSelectAll,
  onCancel,
  onDelete,
  skip,
}: {
  count: number;
  total: number;
  /** The plural noun for these entries, such as "episodes". */
  noun: string;
  onSelectAll: () => void;
  onCancel: () => void;
  onDelete: () => void;
  skip?: NonNullable<EntryEditing["selection"]>["skip"];
}) {
  const [confirming, setConfirming] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const everyone = count === total;
  const canDelete = count > 0 && !everyone;

  return (
    <div
      role="region"
      aria-label="Selected entries"
      // Margins, not padding, so the room around it does not stick with it.
      className={cn(
        STICKY_BAR,
        "mt-3 mb-6 flex flex-wrap items-center justify-between gap-3",
      )}
    >
      <p className="pl-1 text-sm font-semibold text-primary">
        {count} selected
        {everyone && (
          <span className="font-medium text-secondary">
            {" "}
            · deleting keeps at least one
          </span>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {!everyone && (
          <Button
            variant="soft"
            className="min-h-10 px-3.5 text-sm"
            onClick={onSelectAll}
          >
            Select all
          </Button>
        )}
        <Button
          variant="soft"
          className="min-h-10 px-3.5 text-sm"
          onClick={onCancel}
        >
          Cancel
        </Button>
        {skip && (
          <Button
            variant="soft"
            className="min-h-10 px-3.5 text-sm"
            disabled={!skip.toSkip}
            onClick={() =>
              skip.toSkip > 1 ? setSkipping(true) : skip.run(true)
            }
          >
            Skip
            {skip.toSkip > 0 && <CountBadge count={skip.toSkip} />}
          </Button>
        )}
        {skip && skip.toUnskip > 0 && (
          <Button
            variant="soft"
            className="min-h-10 px-3.5 text-sm"
            onClick={() => skip.run(false)}
          >
            Unskip
            <CountBadge count={skip.toUnskip} />
          </Button>
        )}
        <Button
          variant="danger"
          className="min-h-10 bg-pick px-3.5 text-sm text-on-pick"
          disabled={!canDelete}
          onClick={() => setConfirming(true)}
        >
          Delete
          {count > 0 && (
            <span
              aria-hidden="true"
              className="inline-flex min-w-5 items-center justify-center rounded-full bg-surface px-1.5 text-xs leading-5 font-bold text-pick"
            >
              {count}
            </span>
          )}
        </Button>
      </div>
      {skipping && skip && (
        <ConfirmDialog
          title={`Skip ${skip.toSkip} ${noun}?`}
          message={`${skip.summary} They count as finished, and you can unskip anytime.`}
          confirmLabel="Skip"
          destructive={false}
          onConfirm={() => {
            setSkipping(false);
            skip.run(true);
          }}
          onCancel={() => setSkipping(false)}
        />
      )}
      {confirming && (
        <ConfirmDialog
          title={`Delete ${count} ${count === 1 ? noun.replace(/s$/, "") : noun}?`}
          message="Their progress and notes will be lost. This can't be undone."
          confirmLabel="Delete"
          confirmClassName="bg-pick text-on-pick"
          onConfirm={() => {
            setConfirming(false);
            onDelete();
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}

/** The bar for a list's picked entries, when picking is on; nothing otherwise. */
export function SelectionBar() {
  const picking = useEntryEditing()?.selection;
  if (!picking) return null;
  return (
    <EntrySelectBar
      count={picking.picked.length}
      total={picking.total}
      noun={picking.noun}
      onSelectAll={picking.selectAll}
      onCancel={picking.cancel}
      onDelete={picking.remove}
      skip={picking.skip}
    />
  );
}
