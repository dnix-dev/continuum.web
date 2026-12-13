"use client";

import { Poster } from "@/components/media/Poster";
import { useRef, useState } from "react";
import {
  addNewTitles,
  checkNewTitles,
  settleRemovedTitles,
} from "@/app/app/actions";
import { GroupPicker, titleMeta } from "@/components/group/GroupPicker";
import { SharerLine } from "@/components/share/SharerLine";
import { BoldNames } from "@/components/ui/BoldNames";
import { Button } from "@/components/ui/Button";
import { Tip } from "@/components/ui/tip";
import { CountBadge } from "@/components/ui/CountBadge";
import { RefreshIcon } from "@/components/ui/icons";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { useLibrary } from "@/context/LibraryProvider";
import type { SourceUpdates } from "@/lib/sourceUpdates";
import { cn } from "@/lib/cn";
import { inGroup } from "@/lib/membership";

type Found = SourceUpdates | { ok: false; reason: "failed" };

const GRID = "grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 md:grid-cols-5";

// Side by side; a long label wraps to a second line, the button growing with it.
const FOOTER_BUTTON = cn(
  MODAL_BUTTON,
  "py-2 text-center leading-snug max-sm:min-h-[46px] max-sm:px-3",
);

/** A small poster, or a grid tile's; blank while there is no picture. */
function Cover({
  title,
  src,
  tile,
}: {
  title: string;
  src?: string;
  tile?: boolean;
}) {
  return (
    <span
      className={cn(
        "shrink-0 overflow-hidden rounded-[8px] bg-hover",
        tile ? "block aspect-[2/3] w-full" : "h-[60px] w-10",
      )}
    >
      {src && (
        <Poster
          id={title}
          title={title}
          src={src}
          className="aspect-auto size-full rounded-none"
        />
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
  const { library, updatable, reload, removeFromGroup } = useLibrary();
  const { show, dismiss } = useToast();
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<Found>();
  const [adding, setAdding] = useState(false);
  const [ticked, setTicked] = useState(() => new Set<string>());
  // The group page's own choice, so the two switches always agree.
  const [view, setView] = useLayoutChoice("group");
  const button = useRef<HTMLButtonElement>(null);

  if (!updatable.has(groupId)) return null;

  // Only new titles need an answer, so only they open the panel; the rest is
  // said in a toast.
  const check = async () => {
    setFound(undefined);
    setTicked(new Set());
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
    if (
      result.titles.length === 0 &&
      result.entries.length === 0 &&
      result.removed.length === 0 &&
      result.extra.length === 0
    ) {
      show({
        id,
        variant: "success",
        title: "You’re up to date",
        description: "The group’s creator hasn’t added any new titles.",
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

  // Keep the titles the creator removed, or take them out of the group.
  const settle = async (keep: boolean) => {
    setAdding(true);
    try {
      await settleRemovedTitles(groupId, keep);
      const result = await checkNewTitles(groupId);
      setFound(result);
      // Nothing else to answer: done with the dialog.
      if (result.ok && !result.titles.length && !result.entries.length) {
        setOpen(false);
      }
    } catch {
      setFound({ ok: false, reason: "failed" });
    }
    await reload();
    setAdding(false);
  };

  // Titles only the viewer has: ticked ones leave the group, not the library.
  const extra = found?.ok ? found.extra : [];
  const chosen = extra.filter((title) => ticked.has(title.itemId));
  const members = library.filter((item) => inGroup(item, groupId)).length;
  const removeChosen = () => {
    chosen.forEach((title) => removeFromGroup(groupId, title.itemId));
    setTicked(new Set());
    // Stays open while there is anything left to add or to answer.
    const left = extra.filter((title) => !ticked.has(title.itemId));
    if (found?.ok) setFound({ ...found, extra: left });
    if (!what && !removed.length && !left.length) setOpen(false);
    show({
      variant: "success",
      title: "Removed from group",
      description: <BoldNames names={chosen.map((title) => title.name)} />,
    });
  };

  const removed = found?.ok ? found.removed : [];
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
      <Tip label="Check updates" detail="New titles from the creator">
        <button
          ref={button}
          data-tour="group-updates"
          type="button"
          onClick={check}
          aria-label="Check updates"
          aria-haspopup="dialog"
          className={cn(
            "relative flex size-8 shrink-0 items-center justify-center rounded-[12px] bg-hover text-primary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:size-9 min-[1025px]:size-10 [&_svg]:size-4 min-[720px]:[&_svg]:size-[18px] min-[1025px]:[&_svg]:size-5",
          )}
        >
          <RefreshIcon />
        </button>
      </Tip>
      {open && (
        <Modal
          size="lg"
          footerRow
          title="From the creator"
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
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <SharerLine label="Created by" sharer={found.creator} />
              {/* One switch for the creator's rows and the viewer's own. */}
              {rows.length + extra.length > 0 && (
                <ViewToggle
                  size="sm"
                  shortcuts={false}
                  value={view}
                  onValueChange={setView}
                  className="shrink-0"
                />
              )}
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
                  ? "The group’s creator hasn’t added anything new."
                  : `The group’s creator has ${what} you don’t have.`}
          </p>
          {removed.length > 0 && (
            <div className="mt-3 rounded-[12px] bg-hover px-3 py-2.5 text-[13px]">
              <p className="font-semibold text-primary">
                The creator removed {removed.length}{" "}
                {removed.length === 1 ? "title" : "titles"} from their group
              </p>
              <p className="mt-0.5">
                <BoldNames names={removed} />.{" "}
                {removed.length === 1 ? "It is" : "They are"} still in your
                group.
              </p>
              <div className="mt-2.5 flex gap-2">
                <Button
                  variant="secondary"
                  className="min-h-10 flex-1 px-3 text-[13px]"
                  disabled={adding}
                  onClick={() => settle(true)}
                >
                  Keep
                </Button>
                <Button
                  variant="secondary"
                  className="min-h-10 flex-1 px-3 text-[13px]"
                  disabled={adding}
                  onClick={() => settle(false)}
                >
                  Remove from my group
                </Button>
              </div>
            </div>
          )}
          {rows.length > 0 && (
            <ul
              className={cn(
                "mt-3",
                view === "grid" ? GRID : "flex flex-col gap-3",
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
                  <Cover
                    title={row.name}
                    src={row.posterUrl}
                    tile={view === "grid"}
                  />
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
          {extra.length > 0 && (
            <section className="mt-4 border-t border-border pt-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-primary">
                  Only in your group
                </h3>
                <Button
                  variant="soft"
                  className="min-h-8 shrink-0 px-3 text-[13px]"
                  onClick={() =>
                    setTicked(
                      new Set(
                        chosen.length === extra.length
                          ? []
                          : extra.map((title) => title.itemId),
                      ),
                    )
                  }
                >
                  {chosen.length === extra.length
                    ? "Deselect all"
                    : "Select all"}
                </Button>
              </div>
              <p className="text-[13px]">
                The creator doesn’t have {extra.length === 1 ? "this" : "these"}
                . Tick any to take out of the group; they stay in your library.
              </p>
              {/* The same multi-select as "Add to group", on the switch above. */}
              <div className="mt-3">
                <GroupPicker
                  multiple
                  toggle={false}
                  layout={view}
                  onLayout={setView}
                  chosen={chosen.map((title) => title.itemId)}
                  onChoose={(id) => {
                    const next = new Set(ticked);
                    if (!next.delete(id)) next.add(id);
                    setTicked(next);
                  }}
                  rows={extra.map((title) => {
                    // The viewer's own title, for its poster and facts.
                    const item = library.find((one) => one.id === title.itemId);
                    return {
                      id: title.itemId,
                      title: title.name,
                      meta: item ? titleMeta(item) : "",
                      posterUrl: item?.posterUrl,
                      inGroup: false,
                    };
                  })}
                  empty={null}
                />
              </div>
              <Button
                variant="danger"
                className="mt-3 min-h-10 w-full bg-pick px-3.5 text-sm text-on-pick"
                // A group with no titles left is gone, so one has to stay.
                disabled={adding || !chosen.length || chosen.length >= members}
                onClick={removeChosen}
              >
                Remove from my group
                {chosen.length > 0 && <CountBadge count={chosen.length} />}
              </Button>
              {chosen.length >= members && (
                <p className="mt-1.5 text-center text-[12.5px] text-muted">
                  Keep at least one title in the group.
                </p>
              )}
            </section>
          )}
        </Modal>
      )}
    </>
  );
}
