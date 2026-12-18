"use client";

import { shake } from "@/lib/shake";
import { Popover } from "@base-ui/react/popover";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useToast } from "@/components/ui/toast/ToastProvider";
import type { GroupKind, SeriesOrder } from "@/lib/libraryOps";
import { ShareBody, type PendingChanges } from "@/components/group/ShareBody";
import { useNarrow } from "@/components/shared-groups/useNarrow";
import { resetCountUps } from "@/components/ui/CountUp";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CloseIcon, ShareIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal/Modal";
import { useLibrary } from "@/context/LibraryProvider";
import { cn } from "@/lib/cn";
import { inGroup } from "@/lib/membership";
import { sameTitles } from "@/lib/sameTitles";
import { shareableLink } from "@/lib/sharedSource";
import { comparisonId, isShareableOwn } from "@/lib/ownTitles";

/**
 * Widens the popup, a step at a time, until its content fits without a
 * scrollbar or it runs out of room. A wider popup that is no shorter only
 * wastes the space, so it goes back.
 */
function widen(box: HTMLElement, popup: HTMLElement, room: number) {
  let width = popup.offsetWidth;
  while (box.scrollHeight > box.clientHeight + 1 && width < room) {
    const before = box.scrollHeight;
    const next = Math.min(width + 40, room);
    popup.style.width = `${next}px`;
    if (box.scrollHeight >= before) {
      popup.style.width = `${width}px`;
      return;
    }
    width = next;
  }
}

/** Fits the open popover to its content, using the room beside the button. */
function useFitWidth(
  box: HTMLDivElement | null,
  button: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const popup = box?.parentElement;
    const content = box?.firstElementChild;
    if (!box || !popup || !content) return;
    const fit = () => {
      const left = button.current?.getBoundingClientRect().left ?? 0;
      widen(box, popup, Math.min(left - 26, 760));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(content);
    window.addEventListener("resize", fit);
    return () => {
      watch.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [box, button]);
}

function Tile() {
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-(--cover-wash) text-accent-hover [&_svg]:size-[17px]"
    >
      <ShareIcon />
    </span>
  );
}

/**
 * Sharing a group, from a button in its header: a link anyone signed in can
 * open to see its titles and copy them. Stopping kills the link; copies people
 * made stay. A popover beside a mouse, a bottom sheet on a phone.
 */
export function GroupShare({
  groupId,
  name,
}: {
  groupId: string;
  name: string;
}) {
  const {
    library,
    shares,
    imports,
    follows,
    unlisted,
    sharingEntries,
    setShareEntries,
    sharingSources,
    setShareSources,
    sharingOwnTitles,
    setShareOwnTitles,
    linkOnly,
    setShareListed,
    held,
    sharingBlocked,
    followers,
    hearts,
    shareGroup,
    setShareKind,
    setShareOrder,
    setGroupRanked,
    orders,
    seriesOrders,
    kinds,
    unshareGroup,
    reload,
  } = useLibrary();
  const token = shares[groupId];
  // Away from this group's page and back, its numbers count up again. Judged
  // by the address once this unmounts, so a rebuild on the same page, or
  // opening and closing the popup, never counts as leaving.
  useEffect(() => {
    if (!token) return;
    return () => {
      setTimeout(() => {
        if (!window.location.hash.includes(groupId)) {
          resetCountUps(`${token}:`);
        }
      }, 0);
    };
  }, [token, groupId]);
  const source = follows[groupId];
  // Whose group this still repeats, title for title: no link of its own yet.
  const copyOf =
    source &&
    sameTitles(
      library.filter((item) => inGroup(item, groupId)).map(comparisonId),
      source.titles,
    )
      ? source
      : undefined;
  const narrow = useNarrow();
  const [open, setOpen] = useState(false);
  const [stopping, setStopping] = useState(false);
  const { show: toast } = useToast();
  // Changes to a shared group's settings wait here until they are saved.
  const [draft, setDraft] = useState<{
    kind?: GroupKind;
    order?: SeriesOrder;
    ranked?: boolean;
    findable?: boolean;
    withEntries?: boolean;
    withSources?: boolean;
    withOwn?: boolean;
  }>({});
  // Closing was tried with changes waiting.
  const [warn, setWarn] = useState(false);
  const stored: {
    kind: GroupKind;
    order: SeriesOrder;
    ranked: boolean;
    findable: boolean;
    withEntries: boolean;
    withSources: boolean;
    withOwn: boolean;
  } = {
    kind: kinds[groupId] ?? "recommendations",
    order: seriesOrders[groupId] ?? "custom",
    ranked: orders[groupId]?.ranked ?? false,
    findable: !linkOnly.has(groupId) && !held[groupId],
    withEntries: sharingEntries.has(groupId),
    withSources: sharingSources.has(groupId),
    withOwn: sharingOwnTitles.has(groupId),
  };
  const now = { ...stored, ...draft };
  // Only the settings that apply to this kind of group count.
  const changed = {
    kind: now.kind !== stored.kind,
    order: now.kind === "series" && now.order !== stored.order,
    ranked: now.kind !== "series" && now.ranked !== stored.ranked,
    findable: now.findable !== stored.findable,
    withEntries: now.withEntries !== stored.withEntries,
    withSources: now.withSources !== stored.withSources,
    withOwn: now.withOwn !== stored.withOwn,
  };
  const dirty = Boolean(token) && Object.values(changed).some(Boolean);
  // Sets a draft value; the same as the saved one is no change at all.
  const change = <K extends keyof typeof stored>(
    key: K,
    value: (typeof stored)[K],
  ) =>
    setDraft((current) => {
      const next = { ...current, [key]: value };
      if (value === stored[key]) delete next[key];
      return next;
    });
  const discard = () => {
    setDraft({});
    setWarn(false);
  };
  const save = () => {
    if (changed.kind) setShareKind(groupId, now.kind);
    if (changed.order) {
      setShareOrder(groupId, now.order);
      // By release it sorts the list: the library asks for it again.
      if (now.order === "release") window.setTimeout(() => void reload(), 600);
    }
    if (changed.ranked) setGroupRanked(groupId, now.ranked);
    if (changed.findable) {
      setShareListed(groupId, now.findable);
      // Asks whether anything stands in the way of listing it.
      void reload();
    }
    if (changed.withEntries) setShareEntries(groupId, now.withEntries);
    if (changed.withSources) setShareSources(groupId, now.withSources);
    if (changed.withOwn) setShareOwnTitles(groupId, now.withOwn);
    setDraft({});
    setWarn(false);
    toast({ variant: "success", title: "Share settings saved" });
  };
  const pending: PendingChanges = {
    dirty,
    warn,
    saving: false,
    onSave: save,
    onDiscard: discard,
  };
  // Other people change the counts, so opening asks the server again. Closing
  // waits while there are changes to save or discard.
  const leaving = useRef(false);
  const popup = useRef<HTMLDivElement>(null);
  const show = (next: boolean) => {
    if (!next && dirty && !leaving.current) {
      setWarn(true);
      // The window would not close, and the bar says why.
      shake(popup.current);
      return;
    }
    leaving.current = false;
    setOpen(next);
    setWarn(false);
    if (next) void reload();
  };
  const button = useRef<HTMLButtonElement>(null);
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const first = useRef<HTMLElement>(null);

  const label = token ? "Share group, currently shared" : "Share group";
  const trigger = cn(
    "relative flex size-8 shrink-0 items-center justify-center rounded-[12px] outline-none min-[720px]:size-9 min-[1025px]:size-10 [&_svg]:size-4 min-[720px]:[&_svg]:size-[18px] min-[1025px]:[&_svg]:size-5",
    "focus-visible:shadow-[0_0_0_3px_var(--ring)]",
    token
      ? "bg-(--cover-wash) text-accent-hover shadow-[inset_0_0_0_1.5px_var(--accent-line)]"
      : "bg-hover text-secondary hover:bg-selected",
    open && "shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)]",
  );
  const face = (
    <>
      <ShareIcon />
      {token && (
        <span
          aria-hidden="true"
          className="absolute top-[5px] right-[5px] size-2 rounded-full bg-accent ring-2 ring-bg min-[720px]:top-[7px] min-[720px]:right-[7px]"
        />
      )}
    </>
  );

  const body = (
    <ShareBody
      name={name}
      token={token}
      copyOf={copyOf}
      listed={linkOnly.has(groupId) ? undefined : unlisted[groupId]}
      findable={now.findable}
      held={held[groupId]}
      blocked={sharingBlocked}
      onFindable={(on) => change("findable", on)}
      withEntries={now.withEntries}
      onWithEntries={(on) => change("withEntries", on)}
      withSources={now.withSources}
      onWithSources={(on) => change("withSources", on)}
      withOwn={now.withOwn}
      onWithOwn={(on) => change("withOwn", on)}
      ownCount={
        library.filter((item) => inGroup(item, groupId) && isShareableOwn(item))
          .length
      }
      linked={
        library.filter(
          (item) =>
            inGroup(item, groupId) &&
            (!item.custom || (now.withOwn && isShareableOwn(item))) &&
            shareableLink(item.link),
        ).length
      }
      sharable={
        library.filter(
          (item) =>
            inGroup(item, groupId) &&
            (!item.custom || (now.withOwn && isShareableOwn(item))),
        ).length
      }
      imports={imports[groupId] ?? 0}
      followers={followers[groupId] ?? 0}
      hearts={hearts[groupId] ?? 0}
      sheet={narrow}
      first={first}
      kind={token ? now.kind : kinds[groupId]}
      onKind={(kind) => change("kind", kind)}
      order={token ? now.order : seriesOrders[groupId]}
      onOrder={(order) => change("order", order)}
      ranked={now.ranked}
      onRanked={(on) => change("ranked", on)}
      pending={pending}
      onCreate={async (kind, order) => {
        await shareGroup(groupId, kind, order);
        if (order === "release") await reload();
      }}
      onStop={() => {
        discard();
        setOpen(false);
        setStopping(true);
      }}
    />
  );

  useFitWidth(box, button);
  return (
    <span data-tour="group-share" className="group/share relative inline-flex">
      {narrow ? (
        <>
          <button
            ref={button}
            type="button"
            aria-label={label}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => show(true)}
            className={trigger}
          >
            {face}
          </button>
          {open && (
            <Modal
              title={
                <span className="flex items-center gap-2.5">
                  <Tile />
                  Share group
                </span>
              }
              onClose={() => show(false)}
              // Changes waiting: the sheet stays and says so.
              dismissible={!dirty}
              // With a link, `dirty` says what is unsaved: a choice already
              // saved is nothing to discard.
              guardEdits={!token}
              onBlocked={(reason, shakeSheet) => {
                // The X is a way out: it drops the changes.
                if (reason === "close-press") {
                  discard();
                  setOpen(false);
                } else {
                  setWarn(true);
                  shakeSheet?.();
                }
              }}
              // With a link there is nothing to act on first: the panel itself.
              initialFocus={token ? undefined : first}
              finalFocus={button}
            >
              <div className="pb-[env(safe-area-inset-bottom)]">{body}</div>
            </Modal>
          )}
        </>
      ) : (
        <Popover.Root open={open} onOpenChange={show}>
          <Popover.Trigger ref={button} aria-label={label} className={trigger}>
            {face}
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner
              // Beside the button, to its left, so the page below stays in view.
              side="left"
              align="start"
              // The top stays level with the button; only the bottom moves.
              collisionAvoidance={{
                side: "flip",
                align: "none",
                fallbackAxisSide: "none",
              }}
              sideOffset={10}
              arrowPadding={12}
              className="z-40"
            >
              <Popover.Popup
                ref={popup}
                initialFocus={token ? false : first}
                className="w-[400px] max-w-[calc(100vw-2rem)] rounded-[18px] bg-raised p-3.5 text-left shadow-(--shadow-popover) transition-[opacity,translate] duration-(--dur-fast) outline-none data-ending-style:translate-y-1 data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none min-[1025px]:w-[500px]"
              >
                <Popover.Arrow className="size-2.5 rotate-45 bg-raised data-[side=bottom]:-top-[5px] data-[side=left]:-right-[5px] data-[side=right]:-left-[5px] data-[side=top]:-bottom-[5px]" />
                {/* Scrolls on a short screen, so Stop sharing is always reachable. */}
                <div
                  ref={setBox}
                  className="-mx-1 max-h-[calc(var(--available-height)-28px)] [scrollbar-width:thin] overflow-y-auto px-1"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <Tile />
                      <Popover.Title className="flex-1 text-[15px] font-bold">
                        Share group
                      </Popover.Title>
                      <Popover.Close
                        aria-label="Close"
                        // The X is a way out: it drops any changes waiting.
                        onClick={() => {
                          leaving.current = true;
                          discard();
                        }}
                        className="flex size-7 items-center justify-center rounded-[9px] text-muted outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-[15px]"
                      >
                        <CloseIcon />
                      </Popover.Close>
                    </div>
                    {body}
                  </div>
                </div>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      )}
      {/* Its name, on hover or keyboard focus; never on a touch screen. */}
      {!open && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-full left-1/2 z-20 mt-2 -translate-x-1/2 rounded-[9px] bg-primary px-2.5 py-[7px] text-[12.5px] leading-none font-semibold whitespace-nowrap text-bg opacity-0 transition-opacity group-hover/share:opacity-100 group-has-focus-visible/share:opacity-100 motion-reduce:transition-none [@media(hover:none)]:hidden"
        >
          {token ? "Shared · manage link" : "Share group"}
        </span>
      )}
      {stopping && (
        <ConfirmDialog
          title="Stop sharing this group?"
          message={`The link to ${name} will stop working. Anyone who already copied it keeps their copy, and your titles stay as they are.`}
          confirmLabel="Stop sharing"
          onConfirm={() => {
            unshareGroup(groupId);
            toast({
              variant: "success",
              title: "Sharing stopped",
              description: "The link no longer works.",
            });
            setStopping(false);
          }}
          onCancel={() => setStopping(false)}
          returnFocus={button}
        />
      )}
    </span>
  );
}
