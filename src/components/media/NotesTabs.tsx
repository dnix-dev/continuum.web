"use client";

import {
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { FileTextIcon, LinkIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { sourceKind } from "@/lib/sources";
import type { MediaItem } from "@/types/media";
import { LinkCard } from "./LinkCard";

type Tab = "notes" | "where";

const WIDE = "(min-width: 640px)";

/** Whether there is room for the tabs to stand beside the content. */
function useWide() {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(WIDE);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
}

/**
 * Notes, and for every title but a collection a second tab for a link of its
 * own.
 * The notes stay private; the link is the one a shared group can pass on.
 * From 640px the tabs are a rail beside the content, at its top; on a phone
 * they are a row of two above it. It is one set of buttons for both.
 */
export function NotesTabs({
  item,
  adding = false,
  children,
}: {
  item: MediaItem;
  /** A new note is being started, such as from the menu. */
  adding?: boolean;
  /** The Notes tab: the note card, or the strip that adds one. */
  children: ReactNode;
}) {
  const kind = sourceKind(item.type);
  // Until one is picked, Notes open when there is a note (or one is being
  // started), and the Link tab when there is none.
  const [picked, setPicked] = useState<Tab | null>(null);
  const tab: Tab = picked ?? (item.notes || adding ? "notes" : "where");
  const setTab = setPicked;
  const wide = useWide();
  const id = useId();
  const buttons = useRef(new Map<Tab, HTMLButtonElement>());
  // A collection has its own films to open: only its notes, as before.
  if (item.type === "collection") return children;

  const saved = Boolean(item.link?.url);
  const tabs: { value: Tab; label: string; icon: ReactNode }[] = [
    { value: "notes", label: "Notes", icon: <FileTextIcon /> },
    { value: "where", label: "Link", icon: <LinkIcon /> },
  ];

  /** Arrows move and choose; Home and End jump to the ends. */
  const onKeyDown = (event: KeyboardEvent) => {
    const at = tabs.findIndex((one) => one.value === tab);
    const back = wide ? "ArrowUp" : "ArrowLeft";
    const forward = wide ? "ArrowDown" : "ArrowRight";
    let to = at;
    if (event.key === back) to = at - 1;
    else if (event.key === forward) to = at + 1;
    else if (event.key === "Home") to = 0;
    else if (event.key === "End") to = tabs.length - 1;
    else return;
    event.preventDefault();
    const next = tabs[Math.min(Math.max(to, 0), tabs.length - 1)].value;
    setTab(next);
    buttons.current.get(next)?.focus();
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div
        role="tablist"
        aria-label="Notes and link"
        aria-orientation={wide ? "vertical" : "horizontal"}
        onKeyDown={onKeyDown}
        className="grid shrink-0 grid-cols-2 gap-1 rounded-[14px] bg-hover p-1 sm:sticky sm:top-3 sm:flex sm:w-[156px] sm:flex-col"
      >
        {tabs.map((one) => {
          const selected = tab === one.value;
          return (
            <button
              key={one.value}
              ref={(element) => {
                if (element) buttons.current.set(one.value, element);
                else buttons.current.delete(one.value);
              }}
              id={`${id}-${one.value}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(one.value)}
              className={cn(
                "flex h-8 items-center justify-center gap-2 rounded-[11px] px-3 text-[14px] font-semibold outline-none sm:h-9 sm:justify-start",
                "transition-[color,background-color] duration-150 ease-out focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none",
                selected
                  ? "bg-surface text-primary shadow-(--shadow-tab)"
                  : "text-secondary hover:bg-surface/55 hover:text-primary",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "shrink-0 [&_svg]:size-4",
                  selected && "text-accent",
                )}
              >
                {one.icon}
              </span>
              {one.label}
              {/* A green dot once something is saved under the tab. */}
              {(one.value === "notes" ? Boolean(item.notes) : saved) && (
                <>
                  <span
                    aria-hidden="true"
                    className="size-[7px] rounded-full bg-accent sm:ml-auto"
                  />
                  <span className="sr-only">
                    {one.value === "notes" ? "Note saved" : "Link saved"}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${tab}`}
        className="flex min-w-0 flex-1 flex-col gap-3"
      >
        {tab === "notes" ? children : <LinkCard item={item} kind={kind} />}
      </div>
    </div>
  );
}
