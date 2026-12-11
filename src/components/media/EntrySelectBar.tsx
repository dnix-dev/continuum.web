"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useEntryEditing } from "./EntryEditing";

/**
 * The bar above a title's entries while they are picked for deleting: how many
 * are picked, select all, cancel, and delete the picked ones after a confirm.
 * At least one entry always stays, so delete is off when every one is picked.
 */
export function EntrySelectBar({
  count,
  total,
  noun,
  onSelectAll,
  onCancel,
  onDelete,
}: {
  count: number;
  total: number;
  /** The plural noun for these entries, such as "episodes". */
  noun: string;
  onSelectAll: () => void;
  onCancel: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const everyone = count === total;
  const canDelete = count > 0 && !everyone;

  return (
    <div
      role="region"
      aria-label="Selected entries"
      className="flex flex-wrap items-center justify-between gap-3 pt-3 pb-6"
    >
      <p className="pl-1 text-sm font-semibold text-primary">
        {count} selected
        {everyone && (
          <span className="font-medium text-secondary">
            {" "}
            · keep at least one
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
    />
  );
}
