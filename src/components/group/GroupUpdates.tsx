"use client";

import { useRef, useState } from "react";
import { addNewTitles, checkNewTitles } from "@/app/app/actions";
import { SharerLine } from "@/components/share/SharerLine";
import { BoldNames } from "@/components/ui/BoldNames";
import { Button } from "@/components/ui/Button";
import { RefreshIcon } from "@/components/ui/icons";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { useLibrary } from "@/context/LibraryProvider";
import type { SourceUpdates } from "@/lib/sourceUpdates";
import { cn } from "@/lib/cn";

type Found = SourceUpdates | { ok: false; reason: "failed" };

/** "You have 5 titles the creator doesn’t: A, B, C and 2 more." */
function onlyYours(names: string[]) {
  if (names.length === 0) return undefined;
  const shown = names.slice(0, 3);
  const rest = names.length - shown.length;
  return (
    <>
      You have {names.length} {names.length === 1 ? "title" : "titles"} the
      creator doesn’t:{" "}
      <BoldNames names={rest > 0 ? [...shown, `${rest} more`] : shown} />.
    </>
  );
}

// Side by side; a long label wraps to a second line, the button growing with it.
const FOOTER_BUTTON = cn(
  MODAL_BUTTON,
  "py-2 text-center leading-snug max-sm:min-h-[46px] max-sm:px-3",
);

/** A small poster, or a grid tile's; blank while there is no picture. */
function Cover({ src, tile }: { src?: string; tile?: boolean }) {
  return (
    <span
      className={cn(
        "shrink-0 overflow-hidden rounded-[8px] bg-hover",
        tile ? "block aspect-[2/3] w-full" : "h-[60px] w-10",
      )}
    >
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      )}
    </span>
  );
}

/**
 * On a group imported from someone's shared one: looks for titles they added
 * since, and adds them once confirmed. Gone when they stop sharing.
 */
export function GroupUpdates({
  groupId,
  onUnlink,
}: {
  groupId: string;
  /** Asks before cutting the link to the creator. */
  onUnlink: () => void;
}) {
  const { updatable, reload } = useLibrary();
  const { show, dismiss } = useToast();
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<Found>();
  const [adding, setAdding] = useState(false);
  // The group page's own choice, so the two switches always agree.
  const [view, setView] = useLayoutChoice("group");
  const button = useRef<HTMLButtonElement>(null);

  if (!updatable.has(groupId)) return null;

  // Only new titles need an answer, so only they open the panel; the rest is
  // said in a toast.
  const check = async () => {
    setFound(undefined);
    const id = show({ variant: "loading", title: "Checking for new titles…" });
    let result: Found;
    try {
      result = await checkNewTitles(groupId);
    } catch {
      result = { ok: false, reason: "failed" };
    }
    setFound(result);
    if (!result.ok) {
      if (result.reason === "gone") {
        show({
          id,
          variant: "info",
          title: "The creator has stopped sharing this group",
        });
        // The button goes with it.
        reload();
      } else {
        show({
          id,
          variant: "error",
          title: "That didn’t work",
          description: "Please try again.",
        });
      }
      return;
    }
    if (result.titles.length === 0 && result.entries.length === 0) {
      show({
        id,
        variant: "success",
        title: "You’re up to date",
        description:
          onlyYours(result.extra) ??
          "The group’s creator hasn’t added any new titles.",
      });
      return;
    }
    dismiss(id);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    // The owner stopped sharing since the page loaded: the button goes.
    if (found && !found.ok && found.reason === "gone") reload();
  };

  const add = async () => {
    setAdding(true);
    const result = await addNewTitles(groupId).catch(() => ({ ok: false }));
    await reload();
    setAdding(false);
    if (result.ok) setOpen(false);
    else setFound({ ok: false, reason: "failed" });
  };

  const titles = found?.ok ? found.titles : [];
  const count = `${titles.length} ${titles.length === 1 ? "title" : "titles"}`;
  const entries = found?.ok ? found.entries : [];
  // A new title with typed entries is one row, with both said on it.
  const addedTo = new Map(entries.map((entry) => [entry.id, entry.label]));
  // One list: the new titles, then the ones that only gained entries.
  const rows = [
    ...titles.map((title) => ({
      id: title.id,
      name: title.name,
      posterUrl: title.posterUrl,
      facts: [title.type, title.year].filter(Boolean).join(" · "),
    })),
    ...entries
      .filter((entry) => !titles.some((title) => title.id === entry.id))
      .map(({ id, name, posterUrl }) => ({
        id,
        name,
        posterUrl,
        facts: undefined,
      })),
  ];
  // "2 titles, 4 episodes and 1 chapter", leaving out what there is none of.
  const parts = [
    ...(titles.length > 0 ? [count] : []),
    ...[...new Set(entries.map((entry) => entry.noun))].map((noun) => {
      const n = entries
        .filter((entry) => entry.noun === noun)
        .reduce((sum, entry) => sum + entry.count, 0);
      return `${n} ${noun}${n === 1 ? "" : "s"}`;
    }),
  ];
  const what =
    parts.length > 1
      ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`
      : (parts[0] ?? "");

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={check}
        aria-label="Check updates"
        title="Check updates"
        aria-haspopup="dialog"
        className={cn(
          "relative flex size-8 shrink-0 items-center justify-center rounded-[12px] bg-hover text-primary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:size-9 min-[1025px]:size-10 [&_svg]:size-4 min-[720px]:[&_svg]:size-[18px] min-[1025px]:[&_svg]:size-5",
        )}
      >
        <RefreshIcon />
      </button>
      {open && (
        <Modal
          size="md"
          footerRow
          title="New from the creator"
          onClose={close}
          dismissible={!adding}
          finalFocus={button}
          footerStart={
            found?.ok && (
              <Button
                variant="soft"
                className={FOOTER_BUTTON}
                disabled={adding}
                onClick={() => {
                  setOpen(false);
                  onUnlink();
                }}
              >
                Unlink from creator
              </Button>
            )
          }
          footer={
            what && (
              <Button className={FOOTER_BUTTON} onClick={add} disabled={adding}>
                {adding ? "Adding…" : `Add ${what}`}
              </Button>
            )
          }
        >
          {found?.ok && (
            <div className="mb-2.5">
              <SharerLine label="Created by" sharer={found.creator} />
            </div>
          )}
          <p role="status">
            {!found
              ? "Checking…"
              : !found.ok
                ? found.reason === "gone"
                  ? "The creator has stopped sharing this group."
                  : "That didn’t work. Please try again."
                : !what
                  ? "You’re up to date. The group’s creator hasn’t added anything new."
                  : `The group’s creator has ${what} you don’t have.`}
          </p>
          {rows.length > 0 && (
            <div className="mt-2 flex justify-end">
              <ViewToggle
                size="sm"
                shortcuts={false}
                value={view}
                onValueChange={setView}
              />
            </div>
          )}
          {found?.ok && found.extra.length > 0 && (
            <p className="mt-2 rounded-[12px] bg-hover px-3 py-2 text-[13px]">
              {onlyYours(found.extra)} They stay in your group.
            </p>
          )}
          {rows.length > 0 && (
            <ul
              className={cn(
                "mt-3",
                view === "grid"
                  ? "grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4"
                  : "flex flex-col gap-3",
              )}
            >
              {rows.map((row) => (
                <li
                  key={row.id}
                  className={cn(
                    "flex min-w-0",
                    view === "grid" ? "flex-col gap-1.5" : "items-center gap-3",
                  )}
                >
                  <Cover src={row.posterUrl} tile={view === "grid"} />
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block font-semibold break-words text-primary",
                        view === "grid" && "text-[13.5px] leading-snug",
                      )}
                    >
                      {row.name}
                    </span>
                    {row.facts && (
                      <span className="block text-[13px]">{row.facts}</span>
                    )}
                    {addedTo.has(row.id) && (
                      <span className="block text-[13px]">
                        Added: {addedTo.get(row.id)}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}
    </>
  );
}
