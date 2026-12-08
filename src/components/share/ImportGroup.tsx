"use client";

import { useState, type ReactNode } from "react";
import { importShared, previewImport } from "@/app/share/[token]/actions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CheckIcon, ChevronLeftIcon, PlusIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { leaveImportNotice } from "@/lib/importNotice";
import { STATUS_LABEL } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { ImportPreview, KeptTitle } from "@/server/sharing/importGroup";

/** A group's name in the confirm: bold, in the accent colour. */
const Name = ({ children }: { children: ReactNode }) => (
  <span className="font-semibold text-accent-hover">{children}</span>
);

/** A kept title's progress: "3 of 12", a bar, and the percentage. */
function Progress({ watched, total }: KeptTitle) {
  const pct = Math.round((watched / total) * 100);
  return (
    <div className="flex h-4 items-center gap-2.5">
      <span className="text-[12px] font-semibold whitespace-nowrap text-primary">
        {watched} of {total}
      </span>
      <span
        role="progressbar"
        aria-label={`${watched} of ${total} watched`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={watched}
        className="block h-[5px] w-24 shrink-0 overflow-hidden rounded-[3px] bg-border"
      >
        <span
          className="block h-full rounded-[3px] bg-accent"
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className="text-[12px] font-semibold whitespace-nowrap text-primary">
        {pct}%
      </span>
    </div>
  );
}

/** What the confirm says about titles already in the library, as a list. */
function keptLine(titles: KeptTitle[], count: number): ReactNode {
  if (titles.length === 0) return "None of them are in your library yet.";
  const all = titles.length === count;
  const intro = all
    ? "All of them are already in your library. They keep their progress and notes:"
    : titles.length === 1
      ? "1 of them is already in your library. It keeps its progress and notes:"
      : `${titles.length} of them are already in your library. They keep their progress and notes:`;
  return (
    <>
      {intro}
      <ul className="mt-3 flex flex-col gap-4">
        {titles.map((title, index) => (
          <li key={index} className="flex items-center gap-3">
            {title.posterUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={title.posterUrl}
                alt=""
                loading="lazy"
                className="h-12 w-8 flex-none rounded-[6px] bg-hover object-cover"
              />
            ) : (
              <span
                className="h-12 w-8 flex-none rounded-[6px] bg-hover"
                aria-hidden
              />
            )}
            <div className="min-w-0">
              <p className="truncate text-[13px] leading-4 font-semibold text-primary">
                {title.name}
              </p>
              <p className="text-[12.5px] leading-4 text-secondary">
                {[title.type, title.year, STATUS_LABEL[title.status]]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {title.total > 0 && <Progress {...title} />}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The confirm's words: a merge into a group they have, or a new group. */
function messageOf(preview: Extract<ImportPreview, { ok: true }>): ReactNode {
  const { name, count, keptTitles, mergeInto } = preview;
  const titles = `${count} ${count === 1 ? "title" : "titles"}`;
  if (mergeInto) {
    return (
      <>
        You already have a group called <Name>{mergeInto}</Name>. {titles} from{" "}
        <Name>{name}</Name> will join it. {keptLine(keptTitles, count)}
      </>
    );
  }
  return (
    <>
      {titles} from <Name>{name}</Name> will go into a new group in your
      library. {keptLine(keptTitles, count)}
    </>
  );
}

/** Why a group cannot be added, in words for the viewer. */
function refusal(reason: "gone" | "own" | "empty" | "added" | "failed") {
  switch (reason) {
    case "gone":
      return "This group is no longer shared.";
    case "own":
      return "This is your own group, so it is already in your library.";
    case "added":
      return "You have already added this group.";
    case "empty":
      return "There is nothing in this group to add.";
    default:
      return "Couldn't add the group. Try again.";
  }
}

/** To the page they came from; opened straight from a link, to the Add page. */
function goBack() {
  if (window.history.length > 1) window.history.back();
  else window.location.assign(`/app${viewToHash({ name: "search" })}`);
}

/**
 * Adds a shared group to the viewer's library. They confirm first only when it
 * touches something they have: a title, or a group of the same name.
 */
export function ImportGroup({
  token,
  group,
  sharer,
  alreadyAdded,
}: {
  token: string;
  group: string;
  sharer: string;
  /** In their library already: the button says so and does nothing. */
  alreadyAdded: boolean;
}) {
  const [asking, setAsking] = useState(false);
  // Read from the server when the confirm opens; `null` while it is read.
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(alreadyAdded);
  const [error, setError] = useState<string | null>(null);

  const ask = async () => {
    setError(null);
    setPreview(null);
    setAsking(true);
    const answer = await previewImport(token).catch(() => null);
    if (!answer?.ok) {
      setAsking(false);
      setError(refusal(answer?.ok === false ? answer.reason : "failed"));
      return;
    }
    // Nothing of theirs is involved, so there is nothing to ask about.
    if (!answer.keptTitles.length && !answer.mergeInto) return add();
    setPreview(answer);
  };

  const add = async () => {
    setBusy(true);
    setError(null);
    const result = await importShared(token);
    if (result.ok) {
      setAdded(true);
      leaveImportNotice({ group, sharer });
      setAsking(false);
      // A full load of the app, so the new group is in its data.
      window.location.assign(
        `/app${viewToHash({ name: "group", id: result.groupId })}`,
      );
      return;
    }
    setBusy(false);
    setAsking(false);
    setError(refusal(result.ok ? "failed" : result.reason));
  };

  const working = !added && (busy || (asking && !preview));
  return (
    <>
      {/* In the card beside the group's name; on a phone, a bar at the foot. */}
      <div className="flex flex-col gap-2 max-[720px]:fixed max-[720px]:inset-x-0 max-[720px]:bottom-0 max-[720px]:z-30 max-[720px]:border-t max-[720px]:border-border max-[720px]:bg-glass max-[720px]:px-3.5 max-[720px]:pt-3 max-[720px]:pb-[calc(0.75rem+env(safe-area-inset-bottom))] max-[720px]:backdrop-blur-sm min-[720px]:mt-auto min-[720px]:items-start min-[720px]:pt-3.5">
        {error && (
          <p role="alert" className="text-[13px] text-danger">
            {error}
          </p>
        )}
        <div className="flex w-full gap-2">
          {alreadyAdded && (
            <button
              type="button"
              onClick={goBack}
              className="flex h-[50px] shrink-0 items-center justify-center gap-1.5 rounded-[14px] bg-hover px-4 text-[15px] font-semibold text-primary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-12 [&_svg]:size-[18px]"
            >
              <ChevronLeftIcon />
              Back
            </button>
          )}
          <button
            type="button"
            onClick={ask}
            disabled={added || busy || asking}
            aria-busy={working}
            className={cn(
              "flex h-[50px] flex-1 items-center justify-center gap-[9px] rounded-[14px] px-[22px] text-[15px] font-semibold outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-12 min-[720px]:flex-none [&_svg]:size-[18px]",
              added
                ? "bg-(--cover-wash) text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)]"
                : "bg-accent text-on-accent shadow-(--shadow-cta) hover:bg-[color-mix(in_srgb,var(--accent)_92%,black)]",
            )}
          >
            {working ? (
              <span
                aria-hidden="true"
                className="size-[18px] animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
              />
            ) : added ? (
              <CheckIcon />
            ) : (
              <PlusIcon />
            )}
            {added ? "Added to your library" : "Add to my library"}
          </button>
        </div>
        <span role="status" className="sr-only">
          {added ? "Added to your library" : ""}
        </span>
      </div>
      {asking && preview?.ok && (
        <ConfirmDialog
          title={
            preview.mergeInto
              ? "Join your group?"
              : "Add this group to your library?"
          }
          message={messageOf(preview)}
          confirmLabel={busy ? "Adding…" : "Add to library"}
          destructive={false}
          onConfirm={add}
          onCancel={() => setAsking(false)}
        />
      )}
    </>
  );
}
