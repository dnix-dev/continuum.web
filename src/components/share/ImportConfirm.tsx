"use client";

import { useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { ImportList } from "@/components/share/ImportList";
import { ViewToggle, type View } from "@/components/ui/view-toggle";
import { Button } from "@/components/ui/Button";
import {
  CheckIcon,
  LayersIcon,
  PlusIcon,
  RefreshIcon,
} from "@/components/ui/icons";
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

/** A name in bold, wherever it is said in a sentence. */
const Name = ({ children }: { children: ReactNode }) => (
  <b className="font-semibold text-primary">{children}</b>
);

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
  /** `follow`: whether to look for the creator's new titles later. */
  onConfirm: (follow: boolean) => void;
  onCancel: () => void;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const primary = useRef<HTMLButtonElement>(null);
  const { name, titles, mergeInto, mergeFollowsThis, mergeFollowsOther } =
    preview;
  // Merging into a group you already keep is not following unless you say so;
  // a new group follows by default. A group that follows someone else can't.
  const [follow, setFollow] = useState(!mergeInto || Boolean(mergeFollowsThis));
  const followId = useId();
  const [view, setView] = useState<View>("grid");
  const blocked = Boolean(mergeFollowsOther);
  const owned = titles.filter((title) => title.owned).length;
  const fresh = titles.length - owned;

  return (
    <Modal
      size="wide"
      title="Import group to library"
      description={
        <span className="text-muted">
          Shared by <Name>{sharer}</Name> · {count(titles.length)}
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
            className={`${button} px-5 disabled:opacity-85! max-sm:min-h-12! max-sm:text-[15px] [&_svg]:size-4`}
            onClick={() => onConfirm(follow && !blocked)}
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
            {busy ? "Importing…" : "Import"}
          </Button>
        </>
      }
    >
      {/* Side by side when there is room: what it joins, and whether to follow. */}
      <div className="grid gap-3 min-[720px]:grid-cols-2">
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
        <div
          className={`flex items-start gap-3 rounded-[16px] px-3 py-[11px] transition-colors duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none sm:px-3.5 sm:py-3 ${
            follow && !blocked
              ? "bg-(--cover-wash) shadow-[inset_0_0_0_1.5px_var(--accent)]"
              : "bg-hover shadow-[inset_0_0_0_1.5px_var(--border)]"
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-surface transition-colors duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none [&_svg]:size-[19px] ${
              follow && !blocked
                ? "text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)]"
                : "text-muted shadow-[inset_0_0_0_1px_var(--border)]"
            }`}
          >
            <RefreshIcon />
          </span>
          <div className="min-w-0 flex-1">
            <p
              id={followId}
              className="text-[14.5px] leading-5 font-bold text-primary"
            >
              Get new titles from {sharer}
            </p>
            <p className="mt-0.5 text-[13px] leading-normal text-secondary">
              {blocked ? (
                <>
                  “<Name>{mergeInto}</Name>” already follows{" "}
                  <Name>{mergeFollowsOther}</Name>. Unlink it from them first to
                  follow <Name>{sharer}</Name> instead.
                </>
              ) : (
                <>
                  When <Name>{sharer}</Name> adds titles to this group, you can
                  add them to yours from the refresh button. You can unlink any
                  time.
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={follow && !blocked}
            aria-labelledby={followId}
            disabled={busy || blocked}
            onClick={() => setFollow(!follow)}
            className={`relative mt-1 inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-(--dur-fast) ease-(--ease) outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] disabled:opacity-50 motion-reduce:transition-none ${follow && !blocked ? "bg-accent" : "bg-selected"}`}
          >
            <span
              aria-hidden="true"
              className={`size-6 rounded-full bg-(--pill-bg-solid) shadow-sm transition-transform duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none ${follow && !blocked ? "translate-x-5" : "translate-x-0"}`}
            />
          </button>
        </div>
      </div>
      <div className="mx-0.5 mt-4 mb-1.5 flex items-center justify-between gap-3">
        <h3 className="text-[12px] font-bold tracking-[0.05em] text-muted uppercase">
          {count(titles.length)}
        </h3>
        <div className="flex items-center gap-3">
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
          {/* Its keys are for the page behind; here only a press or tap changes it. */}
          <ViewToggle
            value={view}
            onValueChange={setView}
            size="sm"
            shortcuts={false}
          />
        </div>
      </div>
      <ImportList titles={titles} view={view} />
      {error && (
        <p role="alert" className="mt-3 text-[13px] text-danger">
          {error}
        </p>
      )}
      <span role="status" className="sr-only">
        {busy ? "Importing the group to your library" : ""}
      </span>
    </Modal>
  );
}
