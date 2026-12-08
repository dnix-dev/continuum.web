"use client";

import { useRef, type RefObject } from "react";
import { ImportList } from "@/components/share/ImportList";
import { Button } from "@/components/ui/Button";
import { CheckIcon, LayersIcon, PlusIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal/Modal";
import type { ImportPreview } from "@/server/sharing/importGroup";

const count = (n: number, word = "title") =>
  `${n} ${n === 1 ? word : `${word}s`}`;

/** What happens to the titles, by how many the viewer already has. */
function summary(total: number, owned: number) {
  const fresh = total - owned;
  const added = `${count(fresh, "new title")} ${fresh === 1 ? "is" : "are"} added as Not started.`;
  if (!fresh) {
    return total === 1
      ? "It is already in your library. It keeps its progress and notes."
      : `All ${total} are already in your library. They keep their progress and notes.`;
  }
  if (!owned) return added;
  return `${owned} already in your library ${owned === 1 ? "keeps its" : "keep their"} progress and notes. ${added}`;
}

const button =
  "min-h-10 rounded-[12px] font-semibold outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/** The confirm before a shared group is added: what comes, and what stays. */
export function ImportConfirm({
  preview,
  sharer,
  busy,
  error,
  onConfirm,
  onCancel,
  returnFocus,
}: {
  preview: Extract<ImportPreview, { ok: true }>;
  sharer: string;
  busy: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const primary = useRef<HTMLButtonElement>(null);
  const { name, titles, mergeInto } = preview;
  const owned = titles.filter((title) => title.owned).length;
  const fresh = titles.length - owned;

  return (
    <Modal
      title="Add to your library"
      description={
        <span className="text-muted">
          Shared by <b className="font-semibold text-primary">{sharer}</b> ·{" "}
          {count(titles.length)}
        </span>
      }
      onClose={onCancel}
      dismissible={!busy}
      initialFocus={primary}
      finalFocus={returnFocus}
      footerStart={
        owned > 0 && fresh > 0 ? (
          <span className="text-[13px] font-medium text-muted max-sm:hidden">
            {count(owned)} already yours
          </span>
        ) : undefined
      }
      footer={
        <>
          <Button
            variant="soft"
            className={`${button} px-[18px] max-sm:min-h-11! max-sm:bg-transparent max-sm:text-secondary`}
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            ref={primary}
            className={`${button} px-5 max-sm:min-h-12! max-sm:text-[15px] disabled:opacity-85! [&_svg]:size-4`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? (
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-current/40 border-t-current motion-reduce:animate-none"
              />
            ) : (
              <PlusIcon />
            )}
            {busy
              ? "Adding…"
              : fresh
                ? `Add ${count(fresh, "new title")}`
                : "Add to library"}
          </Button>
        </>
      }
    >
      <div className="flex gap-3 rounded-[16px] bg-(--cover-wash) px-3 py-[11px] shadow-[inset_0_0_0_1px_var(--accent-line)] sm:px-3.5 sm:py-3">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-surface text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)] [&_svg]:size-[19px]"
        >
          <LayersIcon />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[14px] leading-5 font-bold text-primary">
            {mergeInto
              ? `Joins your group “${mergeInto}”`
              : `New group “${name}”`}
          </p>
          <p className="mt-0.5 text-[13px] leading-normal text-secondary">
            {summary(titles.length, owned)}
          </p>
        </div>
      </div>
      <div className="mx-0.5 mt-4 mb-1.5 flex items-center justify-between gap-3">
        <h3 className="text-[12px] font-bold tracking-[0.05em] text-muted uppercase">
          {count(titles.length)}
        </h3>
        {owned > 0 && (
          <span
            aria-hidden="true"
            className="flex items-center gap-1.5 text-[12px] font-medium text-muted"
          >
            <span className="flex size-3.5 items-center justify-center rounded-full bg-accent text-on-accent [&_svg]:size-2">
              <CheckIcon />
            </span>
            In your library
          </span>
        )}
      </div>
      <ImportList titles={titles} />
      {error && (
        <p role="alert" className="mt-3 text-[13px] text-danger">
          {error}
        </p>
      )}
      <span role="status" className="sr-only">
        {busy ? "Adding to your library" : ""}
      </span>
    </Modal>
  );
}
