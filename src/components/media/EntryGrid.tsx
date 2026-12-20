"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useWide } from "@/hooks/useWide";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import {
  DoneIcon,
  GlobeIcon,
  SkipIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal/Modal";
import { cn } from "@/lib/cn";
import { defaultEntryTitle } from "@/lib/customMedia";
import {
  entryParts,
  formatDate,
  isMovieType,
  listHeading,
  progressWords,
} from "@/lib/entries";
import type { Entry } from "@/types/media";
import { useEntryEditing } from "./EntryEditing";
import { SelectMark } from "@/components/ui/SelectMark";
import type { EntriesProps } from "./EntryRows";
import { Marquee } from "@/components/ui/Marquee";
import { Tip } from "@/components/ui/tip";
import { holdSelection } from "./useLongPress";

type Via = "hover" | "focus" | "key" | "menu";
interface Open {
  id: string;
  el: HTMLElement;
  via: Via;
}

const HOVER_MS = 350;
const FOCUS_MS = 600;
const PRESS_MS = 450;
const LEAVE_MS = 150;
const POPOVER_WIDTH = 250;

/** A tile for each entry, numbered, that taps to toggle and opens a small menu. */
export function EntryGrid({
  type,
  entries,
  scope,
  nextId,
  onToggle,
  onMark,
}: EntriesProps & { scope: Entry[] }) {
  const editing = useEntryEditing();
  // While entries are picked to delete, a tile toggles its pick instead.
  const selection = editing?.selection;
  // Skipped, alone or with the title: not marked until unskipped.
  const passed = (entry: Entry) =>
    !entry.watched && Boolean(entry.skipped || editing?.titleSkipped);
  const wide = useWide();
  const { done, Done } = progressWords(type);
  const [open, setOpen] = useState<Open | null>(null);
  const [renaming, setRenaming] = useState<Entry | null>(null);
  const [active, setActive] = useState(() =>
    Math.max(
      0,
      entries.findIndex((entry) => entry.id === nextId),
    ),
  );
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const grid = useRef<HTMLUListElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  // A long press has opened the menu, so the tap that ends it is not a toggle.
  const pressed = useRef(false);
  const origin = useRef<{ x: number; y: number } | null>(null);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(leaving.current);
    },
    [],
  );

  const current = Math.min(active, entries.length - 1);
  const openEntry = open && entries.find((entry) => entry.id === open.id);
  const close = (refocus = false) => {
    clearTimeout(timer.current);
    clearTimeout(leaving.current);
    if (refocus && open) {
      tiles.current[
        entries.findIndex((entry) => entry.id === open.id)
      ]?.focus();
    }
    setOpen(null);
  };
  const show = (entry: Entry, el: HTMLElement, via: Via) => {
    clearTimeout(leaving.current);
    setOpen({ id: entry.id, el, via });
  };
  const later = (run: () => void, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(run, ms);
  };
  const leave = () => {
    clearTimeout(timer.current);
    clearTimeout(leaving.current);
    leaving.current = setTimeout(
      () => setOpen((now) => (now?.via === "hover" ? null : now)),
      LEAVE_MS,
    );
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const index = tiles.current.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    if (index < 0) return;
    if (
      event.key?.toLowerCase() === "m" ||
      (event.key === "F10" && event.shiftKey)
    ) {
      event.preventDefault();
      show(entries[index], tiles.current[index]!, "key");
      return;
    }
    const columns =
      getComputedStyle(grid.current!).gridTemplateColumns.split(" ").length ||
      1;
    const last = entries.length - 1;
    const to = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      ArrowDown: index + columns,
      ArrowUp: index - columns,
      Home: 0,
      End: last,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (to < 0 || to > last) return;
    setOpen(null);
    setActive(to);
    tiles.current[to]?.focus();
  };

  const first = entries[0]?.number;
  const lastNumber = entries[entries.length - 1]?.number;
  const label =
    first !== undefined && lastNumber !== undefined
      ? `${listHeading(type)} ${Math.min(first, lastNumber)} to ${Math.max(first, lastNumber)}`
      : listHeading(type);

  const upTo = (entry: Entry) => {
    const at = scope.findIndex((other) => other.id === entry.id);
    onMark(scope.slice(0, at + 1), true);
  };

  const actions = (entry: Entry, sheet: boolean) => (
    <div data-hold-menu className="mt-2.5 flex flex-col gap-1">
      <ActionButton
        primary
        sheet={sheet}
        autoFocus={open?.via === "key" || open?.via === "menu"}
        onClick={() => {
          close(true);
          if (!passed(entry)) onToggle(entry.id);
          else if (editing?.titleSkipped) editing.unskipTitle();
          else editing?.skip(entry, false);
        }}
      >
        {passed(entry) ? (
          <>
            <SkipIcon />
            Unskip
          </>
        ) : (
          <>
            <DoneIcon />
            Mark as {entry.watched ? `un${done}` : done}
          </>
        )}
      </ActionButton>
      {!passed(entry) && scope[0]?.id !== entry.id && (
        <ActionButton
          sheet={sheet}
          onClick={() => {
            close(true);
            upTo(entry);
          }}
        >
          Mark all up to here as {done}
        </ActionButton>
      )}
      {editing && !editing.titleSkipped && !entry.watched && !entry.skipped && (
        <ActionButton
          sheet={sheet}
          onClick={() => {
            close(true);
            editing.skip(entry, true);
          }}
        >
          <SkipIcon />
          Skip
        </ActionButton>
      )}
      {editing && (
        <ActionButton
          sheet={sheet}
          onClick={() => {
            close();
            setRenaming(entry);
          }}
        >
          Edit or remove…
        </ActionButton>
      )}
    </div>
  );

  const heading = (entry: Entry) => {
    const { code, name } = entryParts(type, entry);
    return name ? `${code} · ${name}` : code;
  };
  const status = (entry: Entry) =>
    [
      entry.watched ? Done : passed(entry) ? "Skipped" : `Not ${done}`,
      entry.releaseDate && formatDate(entry.releaseDate),
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <div className="px-1.5 pt-4 pb-10 min-[720px]:px-3 min-[720px]:pt-1.5 min-[720px]:pb-3.5">
      <ul
        ref={grid}
        aria-label={label}
        onKeyDown={onKeyDown}
        className="grid grid-cols-5 gap-1.5 min-[720px]:grid-cols-[repeat(auto-fill,minmax(max(64px,calc((100%-72px)/10)),1fr))] min-[720px]:gap-2"
      >
        {entries.map((entry, index) => {
          const isNext = entry.id === nextId && !entry.watched;
          const { code, name } = entryParts(type, entry);
          const text = String(entry.number ?? index + 1);
          const picked = selection?.picked.includes(entry.id) ?? false;
          // The same globe the list shows: a collection's films from its source,
          // and an episode or chapter the source lists.
          const fromSource =
            type === "collection"
              ? Boolean(editing?.sourced && entry.tmdbId && !entry.addedAt)
              : !isMovieType(type) && Boolean(entry.fromSource);
          return (
            <li key={entry.id} data-entry-id={entry.id} className="min-w-0">
              <button
                ref={(el) => {
                  tiles.current[index] = el;
                }}
                type="button"
                tabIndex={index === current ? 0 : -1}
                aria-pressed={selection ? picked : entry.watched}
                aria-label={`${code}, ${entry.watched ? done : passed(entry) ? "skipped" : `not ${done}`}${isNext ? ", next up" : ""}${fromSource ? ", from the online source" : ""}`}
                title={name ? `${code} · ${name}` : code}
                onClick={() => {
                  if (selection) {
                    selection.toggle(entry.id);
                    return;
                  }
                  if (pressed.current) {
                    pressed.current = false;
                    return;
                  }
                  close();
                  onToggle(entry.id);
                }}
                onContextMenu={(event) => {
                  event.preventDefault();
                  show(entry, event.currentTarget, "menu");
                }}
                onPointerEnter={(event) => {
                  if (selection || event.pointerType !== "mouse") return;
                  const el = event.currentTarget;
                  clearTimeout(leaving.current);
                  later(() => show(entry, el, "hover"), HOVER_MS);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") leave();
                }}
                onPointerDown={(event) => {
                  if (selection || event.pointerType === "mouse") return;
                  const el = event.currentTarget;
                  origin.current = { x: event.clientX, y: event.clientY };
                  later(() => {
                    pressed.current = true;
                    holdSelection();
                    show(entry, el, "menu");
                  }, PRESS_MS);
                }}
                onPointerMove={(event) => {
                  const start = origin.current;
                  if (
                    start &&
                    Math.hypot(
                      event.clientX - start.x,
                      event.clientY - start.y,
                    ) > 8
                  ) {
                    clearTimeout(timer.current);
                  }
                }}
                onPointerUp={() => clearTimeout(timer.current)}
                onPointerCancel={() => clearTimeout(timer.current)}
                onFocus={(event) => {
                  setActive(index);
                  const el = event.currentTarget;
                  if (el.matches(":focus-visible")) {
                    later(() => show(entry, el, "focus"), FOCUS_MS);
                  }
                }}
                onBlur={(event) => {
                  clearTimeout(timer.current);
                  const to = event.relatedTarget;
                  if (
                    open?.via === "focus" &&
                    !(to instanceof Node && popup.current?.contains(to))
                  ) {
                    setOpen(null);
                  }
                }}
                className={cn(
                  "group/tile relative flex h-12 w-full touch-manipulation items-center justify-center rounded-[10px] px-1 text-[14.5px] font-semibold tabular-nums outline-none select-none [-webkit-touch-callout:none] min-[720px]:h-[52px] min-[720px]:rounded-[12px]",
                  "transition-colors duration-(--dur-fast) ease-(--ease) focus-visible:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)]",
                  // While picking, an unpicked tile is plain, as a row is.
                  // While picking, every tile is the plain unselected one.
                  selection
                    ? cn(
                        "bg-surface text-secondary hover:bg-hover",
                        // A picked tile is red: the border and a soft tint.
                        picked
                          ? "bg-pick/10 shadow-[inset_0_0_0_1.5px_var(--pick)]"
                          : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--field-border)_45%,transparent)] hover:shadow-[inset_0_0_0_1.5px_var(--pick)]",
                      )
                    : entry.watched
                      ? "bg-accent text-on-accent hover:bg-accent-hover"
                      : isNext
                        ? "bg-accent-soft font-bold text-accent-hover shadow-[inset_0_0_0_1.5px_var(--accent)] hover:bg-accent hover:text-on-accent"
                        : cn(
                            "bg-surface text-secondary shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--field-border)_45%,transparent)]",
                            !passed(entry) &&
                              "hover:bg-accent hover:text-on-accent hover:shadow-none",
                          ),
                  "[-webkit-touch-callout:none] max-[1024.98px]:select-none [@media(hover:none)]:select-none",
                  picked && "outline-2 outline-offset-2 outline-pick",
                )}
              >
                <span className="min-w-0">
                  <Marquee>{text}</Marquee>
                </span>
                {selection && (
                  <span aria-hidden="true" className="absolute top-1 left-1">
                    <SelectMark
                      checked={picked}
                      className="size-5 [&_svg]:size-3"
                    />
                  </span>
                )}
                {fromSource && (
                  <Tip
                    label={
                      type === "collection"
                        ? "In the original TMDB list"
                        : "From the online source"
                    }
                  >
                    {/* The padding makes the small globe easy to point at. An
                      empty title keeps the tile's own hint away from it, and
                      the menu waits so it doesn't open over this one. */}
                    <span
                      aria-hidden="true"
                      title=""
                      onPointerEnter={() => clearTimeout(timer.current)}
                      onPointerLeave={(event) => {
                        const el = event.currentTarget.closest("button");
                        if (selection || event.pointerType !== "mouse" || !el) {
                          return;
                        }
                        later(() => show(entry, el, "hover"), HOVER_MS);
                      }}
                      className="absolute right-0 bottom-0 p-1.5 opacity-70 [&_svg]:size-[11px]"
                    >
                      <GlobeIcon />
                    </span>
                  </Tip>
                )}
                {entry.watched || passed(entry) ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 opacity-85 [&_svg]:size-[11px]"
                  >
                    {entry.watched ? <DoneIcon /> : <SkipIcon />}
                  </span>
                ) : (
                  !selection && (
                    // The Done a tap would make, shown on hover.
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1 opacity-0 transition-opacity duration-(--dur-fast) ease-(--ease) group-hover/tile:opacity-85 motion-reduce:transition-none [&_svg]:size-[11px]"
                    >
                      <DoneIcon />
                    </span>
                  )
                )}
                {isNext && (
                  <span
                    aria-hidden="true"
                    // While picking, it takes the border colour of the unselected tiles.
                    className={cn(
                      "absolute top-0 right-3 h-[13px] w-[9px] [clip-path:polygon(0_0,100%_0,100%_100%,50%_72%,0_100%)]",
                      selection
                        ? "bg-[color-mix(in_srgb,var(--field-border)_45%,transparent)]"
                        : "bg-accent",
                    )}
                  />
                )}
                {selection && picked && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-1.5 text-pick [&_svg]:size-4"
                  >
                    <TrashIcon />
                  </span>
                )}
                {name && !(selection && picked) && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1.5 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-[1px] bg-current opacity-35"
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {/* The key is for choosing and marking, so it goes while picking to delete. */}
      {!selection && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-secondary">
          <Swatch label={Done} className="bg-accent" />
          <Swatch
            label="Next"
            className="bg-accent-soft shadow-[inset_0_0_0_1.5px_var(--accent)]"
          />
          <Swatch
            label={`Not ${done}`}
            className="bg-surface shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--field-border)_45%,transparent)]"
          />
          <Swatch
            label="Has a title"
            className="bg-surface text-secondary shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--field-border)_45%,transparent)]"
          >
            <span className="absolute bottom-[2px] left-1/2 h-[2px] w-2 -translate-x-1/2 rounded-[1px] bg-current opacity-35" />
          </Swatch>
          <span className="ml-auto max-[720px]:hidden">
            <span className="[@media(hover:none)]:hidden">
              Tap to toggle · hold or right-click for more
            </span>
            <span className="hidden [@media(hover:none)]:inline">
              Tap to toggle · hold for more
            </span>
          </span>
        </div>
      )}

      {open && openEntry && wide && (
        <Popover
          anchor={open.el}
          box={popup}
          onClose={() => close(true)}
          onEnter={() => clearTimeout(leaving.current)}
          onLeave={() => open.via === "hover" && leave()}
        >
          <p className="text-[14.5px] leading-snug font-bold break-words">
            {heading(openEntry)}
          </p>
          <p className="text-[12.5px] text-secondary">{status(openEntry)}</p>
          {actions(openEntry, false)}
        </Popover>
      )}
      {open && openEntry && !wide && (
        <Modal
          size="sm"
          title={
            // A long name wraps, so its lines sit closer than a short title's.
            <span className="block py-1.5 leading-[1.25]">
              {heading(openEntry)}
            </span>
          }
          description={status(openEntry)}
          onClose={() => close(true)}
        >
          {actions(openEntry, true)}
        </Modal>
      )}
      {renaming && editing && (
        <RenameDialog
          entry={renaming}
          fallback={defaultEntryTitle(type, renaming.number ?? 1)}
          canRemove={editing.all.length > 1}
          onSave={(title) => editing.rename(renaming, title)}
          onRemove={() => editing.remove(renaming)}
          onClose={() => setRenaming(null)}
        />
      )}
    </div>
  );
}

function Swatch({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children?: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={cn("relative size-4 rounded-[5px]", className)}
      >
        {children}
      </span>
      {label}
    </span>
  );
}

function ActionButton({
  primary,
  sheet,
  children,
  ...props
}: {
  primary?: boolean;
  sheet: boolean;
  children: ReactNode;
  autoFocus?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-2 rounded-[10px] px-3 text-left font-semibold outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4",
        sheet ? "min-h-[46px] text-[15px]" : "min-h-9 text-[13.5px]",
        primary
          ? "justify-center bg-accent text-on-accent hover:bg-accent-hover"
          : "bg-hover text-primary hover:bg-selected",
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** A small card by a tile: below it, or above when there is no room. */
function Popover({
  anchor,
  box,
  onClose,
  onEnter,
  onLeave,
  children,
}: {
  anchor: HTMLElement;
  box: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onEnter: () => void;
  onLeave: () => void;
  children: ReactNode;
}) {
  const [place, setPlace] = useState<{ top: number; left: number } | null>(
    null,
  );

  useLayoutEffect(() => {
    const rect = anchor.getBoundingClientRect();
    const height = box.current?.offsetHeight ?? 0;
    const below = rect.bottom + 8;
    const top =
      below + height > window.innerHeight - 8 && rect.top - 8 - height > 8
        ? rect.top - 8 - height
        : below;
    const left = Math.min(
      Math.max(8, rect.left + rect.width / 2 - POPOVER_WIDTH / 2),
      window.innerWidth - POPOVER_WIDTH - 8,
    );
    // Measured in the DOM, then placed.
    setPlace({ top, left });
  }, [anchor, box]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!box.current?.contains(target) && !anchor.contains(target)) {
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", onClose, true);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onClose, true);
      window.removeEventListener("resize", onClose);
    };
  }, [anchor, box, onClose]);

  return createPortal(
    <div
      ref={box}
      role="dialog"
      aria-label="Options"
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      style={{
        top: place?.top ?? 0,
        left: place?.left ?? 0,
        width: POPOVER_WIDTH,
        visibility: place ? undefined : "hidden",
      }}
      className="fixed z-60 rounded-[16px] bg-raised p-3 shadow-[0_12px_32px_rgb(28_24_48/0.2),0_0_0_1px_var(--border)] [-webkit-touch-callout:none] max-[1024.98px]:select-none [@media(hover:none)]:select-none"
    >
      {children}
    </div>,
    document.body,
  );
}

/** Renaming or removing, for one tile. */
function RenameDialog({
  entry,
  fallback,
  canRemove,
  onSave,
  onRemove,
  onClose,
}: {
  entry: Entry;
  fallback: string;
  canRemove: boolean;
  onSave: (title: string) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(
    entry.title === fallback ? "" : entry.title,
  );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave(title.trim() || fallback);
    onClose();
  };

  return (
    <Modal
      size="sm"
      title={`Edit ${fallback}`}
      onClose={onClose}
      footerStart={
        canRemove && (
          <Button
            variant="danger"
            onClick={() => {
              onRemove();
              onClose();
            }}
          >
            Delete
          </Button>
        )
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="rename-entry">
            Save
          </Button>
        </>
      }
    >
      <form id="rename-entry" onSubmit={submit}>
        <Field
          label="Title"
          placeholder={fallback}
          maxLength={160}
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </form>
    </Modal>
  );
}
