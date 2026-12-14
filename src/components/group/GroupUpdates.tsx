"use client";

import { useCoolOff } from "@/lib/useCoolOff";
import { Poster } from "@/components/media/Poster";
import { useEffect, useRef, useState } from "react";
import {
  addBackTitles,
  addNewTitles,
  applyCreatorOrder,
  checkNewTitles,
  settleRemovedEntryRows,
  settleRemovedTitles,
} from "@/app/app/actions";
import { announceChanges, probeSource } from "@/app/app/actions";
import { GroupPicker, titleMeta } from "@/components/group/GroupPicker";
import { CreatorPill } from "@/components/share/CreatorPill";
import {
  SummaryChip,
  UpdateRow,
  UpdatesSection,
} from "@/components/group/UpdatesParts";
import { BoldNames } from "@/components/ui/BoldNames";
import { Button } from "@/components/ui/Button";
import { Tip } from "@/components/ui/tip";
import {
  CheckIcon,
  MinusCircleIcon,
  PlusIcon,
  RankedIcon,
  RefreshIcon,
  TrashIcon,
  UnlinkIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { useLibrary } from "@/context/LibraryProvider";
import type { SourceUpdates } from "@/lib/sourceUpdates";
import { cn } from "@/lib/cn";
import { inGroup } from "@/lib/membership";

/** Groups being asked about right now, so one open asks once. */
const asked = new Set<string>();

type Found = SourceUpdates | { ok: false; reason: "failed" };

/** A 36px action in a section's header; 44px on a phone. */
const TINT_BUTTON =
  "min-h-9 gap-1.5 rounded-[12px] px-3 text-[13px] font-semibold max-sm:min-h-11 [&_svg]:size-4";
/** The red tint: a quiet fill, not a solid button. */
const DANGER_TINT =
  "bg-pick/10 text-pick shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--pick)_25%,transparent)] hover:bg-pick/15 disabled:opacity-50";

/** A poster tile for the grid view, with its name and facts under it. */
function GridTile({
  name,
  posterUrl,
  facts,
  note,
}: {
  name: string;
  posterUrl?: string;
  facts?: string;
  note?: string;
}) {
  return (
    <span className="flex min-w-0 flex-col gap-1.5">
      <Cover title={name} src={posterUrl} tile />
      <span className="block text-[13.5px] leading-snug font-semibold break-words text-primary">
        {name}
      </span>
      {facts && <span className="block text-[12.5px] text-muted">{facts}</span>}
      {note && (
        <span className="block text-[12.5px] text-muted">Added: {note}</span>
      )}
    </span>
  );
}

const GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-x-3 gap-y-4";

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
  const { library, updatable, sourceGone, reload, removeFromGroup } =
    useLibrary();
  const { show, dismiss } = useToast();
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<Found>();
  const [adding, setAdding] = useState(false);
  // Pressing the button again while a check runs, or just after, does nothing.
  const [checking, setChecking] = useState(false);
  // After the server says to wait, the button is off until the seconds pass.
  const coolOff = useCoolOff();
  const [ticked, setTicked] = useState(() => new Set<string>());
  // Asked before a ranked list takes the creator's order over the viewer's.
  const [confirmingOrder, setConfirmingOrder] = useState(false);
  // The group page's own choice, so the two switches always agree.
  const [view, setView] = useLayoutChoice("group");
  const button = useRef<HTMLButtonElement>(null);

  // On opening the group: what changed since the viewer was last told, said
  // once. The server remembers it, so reopening stays quiet until the creator
  // changes something again; this set only stops two asks at once.
  const followed = updatable.has(groupId) || sourceGone.has(groupId);
  useEffect(() => {
    if (!followed) return;
    const ask = () => {
      if (asked.has(groupId)) return;
      asked.add(groupId);
      announceChanges(groupId)
        .then((notice) => {
          if (notice.kind === "updates") {
            const added =
              notice.titles > 0
                ? `added ${notice.titles} new ${notice.titles === 1 ? "title" : "titles"}`
                : "";
            const changed = notice.more > 0 ? "made other changes" : "";
            const said = [added, changed].filter(Boolean).join(" and ");
            show({
              variant: "info",
              title: "Group updated",
              description: (
                <>
                  <BoldNames names={[notice.creator]} /> {said}.
                </>
              ),
              duration: 12000,
              action: {
                label: "Review",
                onSelect: () => button.current?.click(),
              },
            });
          } else if (notice.kind === "gone") {
            show({
              variant: "info",
              title: "The creator stopped sharing this group",
              description:
                "You won’t see new changes or the sync button any more. Your copy and its titles are still yours.",
              duration: 12000,
            });
            reload();
          }
        })
        .catch(() => undefined)
        .finally(() => asked.delete(groupId));
    };
    ask();
    // Coming back to the tab while the group stays open: ask again, at most
    // once a minute. Said changes are never said twice.
    let last = Date.now();
    const back = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - last < 60_000) return;
      last = Date.now();
      ask();
    };
    document.addEventListener("visibilitychange", back);
    window.addEventListener("focus", back);
    // While the page sits open: a light look at the creator's group every
    // 45 seconds. Only when it has changed is the full check run, and the
    // toast shown, so nothing happens on a quiet group.
    let seen: string | null | undefined;
    let stopped = false;
    const look = async () => {
      if (document.visibilityState !== "visible") return;
      const now = await probeSource(groupId).catch(() => null);
      if (stopped || now === null) return;
      if (seen !== undefined && now !== seen) ask();
      seen = now;
    };
    look();
    const timer = window.setInterval(look, 45_000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("focus", back);
    };
  }, [followed, groupId, show, reload]);

  if (!updatable.has(groupId)) return null;

  // Only new titles need an answer, so only they open the panel; the rest is
  // said in a toast.
  const check = async () => {
    if (checking) return;
    setChecking(true);
    try {
      await runCheck();
    } finally {
      window.setTimeout(() => setChecking(false), 2000);
    }
  };

  const runCheck = async () => {
    setFound(undefined);
    setTicked(new Set());
    const id = show({ variant: "loading", title: "Checking for new titles…" });
    let result: Found;
    try {
      result = await checkNewTitles(groupId, true);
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
      } else if (result.reason === "limited") {
        coolOff.start(result.wait ?? 60);
        show({
          id,
          variant: "info",
          title: "Slow down a little",
          description: result.wait
            ? `Please wait ${result.wait} ${result.wait === 1 ? "second" : "seconds"} and try again.`
            : "Please wait a minute and try again.",
        });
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
      result.removedEntries.length === 0 &&
      result.dropped.length === 0 &&
      !result.orderChanged &&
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

  // A ranked list in the creator's order, in place of the viewer's.
  const useTheirOrder = async () => {
    setAdding(true);
    setConfirmingOrder(false);
    try {
      const done = await applyCreatorOrder(groupId);
      if (!done.ok) throw new Error("not done");
      const result = await checkNewTitles(groupId);
      setFound(result);
      show({
        variant: "success",
        title: "In their order",
        description: (
          <>
            Now in{" "}
            <BoldNames
              names={[found?.ok ? found.creator.name : "the creator"]}
            />
            ’s ranking.
          </>
        ),
      });
      if (
        result.ok &&
        !result.titles.length &&
        !result.entries.length &&
        !result.dropped.length &&
        !result.removed.length &&
        !result.removedEntries.length &&
        !result.extra.length &&
        !result.orderChanged
      ) {
        setOpen(false);
      }
    } catch {
      setFound({ ok: false, reason: "failed" });
    }
    await reload();
    setAdding(false);
  };

  // Titles the viewer took out that the creator still has: back, by choice.
  const addBack = async () => {
    setAdding(true);
    try {
      const done = await addBackTitles(
        groupId,
        dropped.map((title) => title.id),
      );
      if (!done.ok) throw new Error("not added");
      const result = await checkNewTitles(groupId);
      setFound(result);
      show({
        variant: "success",
        title: "Added back",
        description: <BoldNames names={dropped.map((title) => title.name)} />,
      });
      if (
        result.ok &&
        !result.titles.length &&
        !result.entries.length &&
        !result.dropped.length &&
        !result.removed.length &&
        !result.removedEntries.length &&
        !result.extra.length &&
        !result.orderChanged
      ) {
        setOpen(false);
      }
    } catch {
      setFound({ ok: false, reason: "failed" });
    }
    await reload();
    setAdding(false);
  };

  // Keep the titles the creator removed, or take them out of the group.
  const settle = async (keep: boolean) => {
    setAdding(true);
    try {
      await settleRemovedTitles(groupId, keep);
      const result = await checkNewTitles(groupId);
      setFound(result);
      // Nothing else to answer: done with the dialog.
      if (
        result.ok &&
        !result.titles.length &&
        !result.entries.length &&
        !result.dropped.length &&
        !result.removedEntries.length &&
        !result.orderChanged
      ) {
        setOpen(false);
      }
    } catch {
      setFound({ ok: false, reason: "failed" });
    }
    await reload();
    setAdding(false);
  };

  // Keep the entries the creator took out, or delete them from the titles.
  const settleEntries = async (keep: boolean) => {
    setAdding(true);
    try {
      await settleRemovedEntryRows(groupId, keep);
      const result = await checkNewTitles(groupId);
      setFound(result);
      if (
        result.ok &&
        !result.titles.length &&
        !result.entries.length &&
        !result.dropped.length &&
        !result.removed.length &&
        !result.removedEntries.length &&
        !result.extra.length &&
        !result.orderChanged
      ) {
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
    if (
      !what &&
      !removed.length &&
      !goneEntries.length &&
      !dropped.length &&
      !orderChanged &&
      !left.length
    ) {
      setOpen(false);
    }
    show({
      variant: "success",
      title: "Removed from group",
      description: <BoldNames names={chosen.map((title) => title.name)} />,
    });
  };

  const removed = found?.ok ? found.removed : [];
  const goneEntries = found?.ok ? found.removedEntries : [];
  const dropped = found?.ok ? found.dropped : [];
  const orderChanged = found?.ok ? found.orderChanged : false;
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
      <Tip
        label="Check updates"
        detail={
          coolOff.left > 0
            ? `Available again in ${coolOff.left} s`
            : "New titles from the creator"
        }
      >
        <button
          ref={button}
          data-tour="group-updates"
          type="button"
          onClick={check}
          aria-busy={checking}
          disabled={coolOff.left > 0}
          aria-label="Check updates"
          aria-haspopup="dialog"
          className={cn(
            "relative flex size-8 shrink-0 items-center justify-center rounded-[12px] bg-hover text-primary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] disabled:opacity-50 min-[720px]:size-9 min-[1025px]:size-10 [&_svg]:size-4 min-[720px]:[&_svg]:size-[18px] min-[1025px]:[&_svg]:size-5",
          )}
        >
          <RefreshIcon />
        </button>
      </Tip>
      {open && (
        <Modal
          size="lg"
          footerRow
          stackedFooter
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
                <UnlinkIcon />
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
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
              <CreatorPill label="Created by" sharer={found.creator} />
              {/* One switch for the creator's rows and the viewer's own. */}
              {rows.length +
                extra.length +
                removed.length +
                goneEntries.length +
                dropped.length >
                0 && (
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
          {found?.ok &&
            (orderChanged ||
              rows.length +
                removed.length +
                goneEntries.length +
                dropped.length +
                extra.length >
                0) && (
              <div className="mb-3.5 flex flex-wrap gap-2">
                {orderChanged && (
                  <SummaryChip accent count={1} label="order changed" />
                )}
                {rows.length > 0 && (
                  <SummaryChip accent count={rows.length} label="to add" />
                )}
                {removed.length > 0 && (
                  <SummaryChip
                    count={removed.length}
                    label="removed by creator"
                  />
                )}
                {goneEntries.length > 0 && (
                  <SummaryChip
                    count={goneEntries.reduce((n, one) => n + one.count, 0)}
                    label="entries removed by creator"
                  />
                )}
                {dropped.length > 0 && (
                  <SummaryChip count={dropped.length} label="removed by you" />
                )}
                {extra.length > 0 && (
                  <SummaryChip count={extra.length} label="only yours" />
                )}
              </div>
            )}
          <p role="status" className={cn(found?.ok && what && "sr-only")}>
            {!found
              ? "Checking…"
              : !found.ok
                ? found.reason === "gone"
                  ? "The creator has stopped sharing this group."
                  : "That didn’t work. Please try again."
                : !what
                  ? removed.length + goneEntries.length > 0
                    ? "The group’s creator has taken things out."
                    : "The group’s creator hasn’t added anything new."
                  : `The group’s creator has ${what} you don’t have.`}
          </p>
          <div className="mt-3 flex flex-col gap-3.5 empty:hidden">
            {orderChanged && found?.ok && (
              <UpdatesSection
                tone="accent"
                icon={<RankedIcon />}
                title="Order changed"
                help={`${found.creator.name} ranked this list, and your order is different. Titles you added yourself stay after theirs.`}
                action={
                  confirmingOrder ? (
                    <>
                      <Button
                        variant="soft"
                        className={cn(TINT_BUTTON, DANGER_TINT)}
                        disabled={adding}
                        onClick={useTheirOrder}
                      >
                        Replace my order
                      </Button>
                      <Button
                        variant="soft"
                        className={TINT_BUTTON}
                        disabled={adding}
                        onClick={() => setConfirmingOrder(false)}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="soft"
                        className={cn(
                          TINT_BUTTON,
                          "bg-(--soft) text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] hover:bg-(--soft2)",
                        )}
                        disabled={adding}
                        onClick={() => setConfirmingOrder(true)}
                      >
                        <RankedIcon />
                        Use their ranking
                      </Button>
                      <Button
                        variant="soft"
                        className={TINT_BUTTON}
                        disabled={adding}
                        onClick={() => {
                          setOpen(false);
                          onUnlink();
                        }}
                      >
                        <UnlinkIcon />
                        Keep mine, unlink
                      </Button>
                    </>
                  )
                }
              />
            )}
            {rows.length > 0 && (
              <UpdatesSection
                tone="accent"
                icon={<PlusIcon />}
                title="New from the creator"
                count={rows.length}
                help="The creator has this and you don’t. They are all added with the button below."
              >
                <ul
                  className={cn(view === "grid" ? GRID : "flex flex-col gap-2")}
                >
                  {rows.map((row) => (
                    <li key={row.id} className="min-w-0">
                      {view === "grid" ? (
                        <GridTile
                          name={row.name}
                          posterUrl={row.posterUrl}
                          facts={row.facts}
                          note={addedTo.get(row.id)}
                        />
                      ) : (
                        <UpdateRow
                          name={row.name}
                          posterUrl={row.posterUrl}
                          chip={row.facts?.split(" · ")[0]}
                          detail={row.facts?.split(" · ").slice(1).join(" · ")}
                          fresh={titles.some((title) => title.id === row.id)}
                          note={
                            addedTo.has(row.id)
                              ? `Added: ${addedTo.get(row.id)}`
                              : undefined
                          }
                        />
                      )}
                    </li>
                  ))}
                </ul>
              </UpdatesSection>
            )}
            {dropped.length > 0 && (
              <UpdatesSection
                tone="neutral"
                icon={<MinusCircleIcon />}
                title="You removed"
                count={dropped.length}
                help={`You took ${dropped.length === 1 ? "this" : "these"} out of your group. The creator still ${dropped.length === 1 ? "has it" : "has them"}. ${dropped.length === 1 ? "It goes" : "They go"} at the end if you add ${dropped.length === 1 ? "it" : "them"} back.`}
                action={
                  <Button
                    variant="soft"
                    className={cn(
                      TINT_BUTTON,
                      "bg-(--soft) text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] hover:bg-(--soft2)",
                    )}
                    disabled={adding}
                    onClick={addBack}
                  >
                    <PlusIcon />
                    Add back
                  </Button>
                }
              >
                <ul
                  className={cn(view === "grid" ? GRID : "flex flex-col gap-2")}
                >
                  {dropped.map((title) => {
                    const facts = [title.type, title.year]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <li key={title.id} className="min-w-0">
                        {view === "grid" ? (
                          <GridTile
                            name={title.name}
                            posterUrl={title.posterUrl}
                            facts={facts}
                          />
                        ) : (
                          <UpdateRow
                            name={title.name}
                            posterUrl={title.posterUrl}
                            chip={title.type}
                            detail={title.year ? String(title.year) : ""}
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              </UpdatesSection>
            )}
            {removed.length > 0 && (
              <UpdatesSection
                tone="neutral"
                icon={<MinusCircleIcon />}
                title="Removed by the creator"
                count={removed.length}
                help={`They took ${removed.length === 1 ? "this" : "these"} out of their group. ${removed.length === 1 ? "It’s" : "They’re"} still in yours.`}
                action={
                  <>
                    <Button
                      variant="soft"
                      className={cn(
                        TINT_BUTTON,
                        "bg-(--soft) text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] hover:bg-(--soft2)",
                      )}
                      disabled={adding}
                      onClick={() => settle(true)}
                    >
                      <CheckIcon />
                      Keep
                    </Button>
                    <Button
                      variant="soft"
                      className={cn(TINT_BUTTON, DANGER_TINT)}
                      disabled={adding}
                      onClick={() => settle(false)}
                    >
                      <TrashIcon />
                      Remove from my group
                    </Button>
                  </>
                }
              >
                <ul
                  className={cn(view === "grid" ? GRID : "flex flex-col gap-2")}
                >
                  {removed.map((title) => {
                    // The viewer's own title, for its poster and facts.
                    const item = library.find((one) => one.id === title.itemId);
                    const [chip, ...rest] = item
                      ? titleMeta(item).split(" · ")
                      : [];
                    return (
                      <li key={title.itemId} className="min-w-0">
                        {view === "grid" ? (
                          <GridTile
                            name={title.name}
                            posterUrl={item?.posterUrl}
                            facts={item ? titleMeta(item) : undefined}
                          />
                        ) : (
                          <UpdateRow
                            name={title.name}
                            posterUrl={item?.posterUrl}
                            chip={chip}
                            detail={rest.join(" · ")}
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              </UpdatesSection>
            )}
            {goneEntries.length > 0 && (
              <UpdatesSection
                tone="neutral"
                icon={<MinusCircleIcon />}
                title="Entries removed by the creator"
                count={goneEntries.length}
                help="They took these chapters, episodes or films out of their titles. They’re still in yours, with your progress. Remove them only if you don’t need them."
                action={
                  <>
                    <Button
                      variant="soft"
                      className={cn(
                        TINT_BUTTON,
                        "bg-(--soft) text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] hover:bg-(--soft2)",
                      )}
                      disabled={adding}
                      onClick={() => settleEntries(true)}
                    >
                      <CheckIcon />
                      Keep
                    </Button>
                    <Button
                      variant="soft"
                      className={cn(TINT_BUTTON, DANGER_TINT)}
                      disabled={adding}
                      onClick={() => settleEntries(false)}
                    >
                      <TrashIcon />
                      Remove them
                    </Button>
                  </>
                }
              >
                <ul className="flex flex-col gap-2">
                  {goneEntries.map((one) => {
                    const item = library.find((it) => it.id === one.itemId);
                    return (
                      <li key={one.itemId} className="min-w-0">
                        <UpdateRow
                          name={one.name}
                          posterUrl={item?.posterUrl}
                          chip={`${one.count} ${one.noun}${one.count === 1 ? "" : "s"}`}
                          detail={one.label}
                        />
                      </li>
                    );
                  })}
                </ul>
              </UpdatesSection>
            )}
            {extra.length > 0 && (
              <UpdatesSection
                tone="danger"
                icon={<UsersIcon />}
                title="Only in your group"
                count={extra.length}
                help={`The creator doesn’t have ${extra.length === 1 ? "this" : "these"}. Tick any to take out of the group; they stay in your library.`}
                action={
                  <Button
                    variant="soft"
                    className={cn(TINT_BUTTON, "bg-surface")}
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
                    {chosen.length === extra.length ? "Clear" : "Select all"}
                  </Button>
                }
              >
                {view === "grid" ? (
                  // The same multi-select as "Add to group".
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
                      const item = library.find(
                        (one) => one.id === title.itemId,
                      );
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
                ) : (
                  <ul className="flex flex-col gap-2">
                    {extra.map((title) => {
                      const item = library.find(
                        (one) => one.id === title.itemId,
                      );
                      const [chip, ...rest] = item
                        ? titleMeta(item).split(" · ")
                        : [];
                      return (
                        <li key={title.itemId} className="min-w-0">
                          <UpdateRow
                            name={title.name}
                            posterUrl={item?.posterUrl}
                            chip={chip}
                            detail={rest.join(" · ")}
                            select={{
                              checked: ticked.has(title.itemId),
                              onChange: () => {
                                const next = new Set(ticked);
                                if (!next.delete(title.itemId))
                                  next.add(title.itemId);
                                setTicked(next);
                              },
                            }}
                          />
                        </li>
                      );
                    })}
                  </ul>
                )}
                <div className="mt-3 flex justify-end">
                  <Button
                    variant="soft"
                    className={cn(
                      TINT_BUTTON,
                      DANGER_TINT,
                      "max-sm:min-h-11 max-sm:w-full",
                    )}
                    // A group with no titles left is gone, so one has to stay.
                    disabled={
                      adding || !chosen.length || chosen.length >= members
                    }
                    onClick={removeChosen}
                  >
                    <TrashIcon />
                    {chosen.length > 0
                      ? `Remove ${chosen.length} from my group`
                      : "Remove from my group"}
                  </Button>
                </div>
                {chosen.length >= members && (
                  <p className="mt-1.5 text-right text-[12.5px] text-muted">
                    Keep at least one title in the group.
                  </p>
                )}
              </UpdatesSection>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
