"use client";

import { useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { ChevronIcon, PlusIcon, UnlinkIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { statusOf } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { MediaItem } from "@/types/media";
import { GroupsMiniCover } from "./GroupsMiniCover";
import { Marquee } from "@/components/ui/Marquee";

export interface MemberGroup {
  id: string;
  name: string;
  /** Every title in it, this one included. */
  items: MediaItem[];
}

const focusRing = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";

const confirmButton = `h-9 rounded-[11px] px-3.5 text-[13.5px] font-semibold max-[720px]:h-11 ${focusRing}`;

/**
 * What the groups popup holds: a row for each group, which opens it and has a
 * button to leave it, then the way to add another. Leaving is confirmed in the
 * row's own place.
 */
export function GroupsList({
  groups,
  onOpen,
  onLeave,
  onAdd,
  firstRef,
}: {
  groups: MemberGroup[];
  onOpen: (id: string) => void;
  onLeave?: (group: MemberGroup) => void;
  onAdd?: () => void;
  /** Given the first row, or the add strip, for the popup to focus. */
  firstRef?: RefObject<HTMLElement | null>;
}) {
  const [leaving, setLeaving] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const focus = (selector: string) =>
    // After the popup's own focus handling, which runs as the row changes.
    setTimeout(
      () => box.current?.querySelector<HTMLElement>(selector)?.focus(),
      30,
    );
  const cancel = (id: string) => {
    setLeaving(null);
    focus(`[data-leave="${CSS.escape(id)}"]`);
  };

  // Up and down move between rows; left and right between a row and its button.
  const onKeyDown = (event: KeyboardEvent) => {
    const at = event.target as HTMLElement;
    const row = at.closest("[data-row]");
    const rows = [...box.current!.querySelectorAll<HTMLElement>("[data-main]")];
    let next: HTMLElement | null | undefined;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const here = rows.indexOf(
        row?.querySelector<HTMLElement>("[data-main]") ?? at,
      );
      const step = event.key === "ArrowDown" ? 1 : -1;
      next = rows[(here + step + rows.length) % rows.length];
    } else if (event.key === "ArrowRight") {
      next = row?.querySelector<HTMLElement>("[data-leave]");
    } else if (event.key === "ArrowLeft") {
      next = row?.querySelector<HTMLElement>("[data-main]");
    }
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  return (
    <div ref={box} onKeyDown={onKeyDown} className="text-left">
      {groups.length === 0 ? (
        <p className="px-2.5 pt-1 pb-3 text-[13px] leading-[1.5] text-secondary">
          Not in any group yet. Groups keep related titles together, like
          seasons, sequels or a franchise.
        </p>
      ) : (
        <ul>
          {groups.map((group) => {
            const { id, name, items } = group;
            const titles = `${items.length} ${items.length === 1 ? "title" : "titles"}`;
            const done = items.filter(
              (item) => statusOf(item.entries) === "done",
            ).length;
            if (leaving === id) {
              return (
                <li key={id}>
                  <div
                    role="alertdialog"
                    data-keeps-escape
                    aria-labelledby={`leave-${id}`}
                    aria-describedby={`leave-${id}-text`}
                    onKeyDown={(event) => {
                      if (event.key !== "Escape") return;
                      // The first Escape is the confirm's, not the popup's.
                      event.preventDefault();
                      event.stopPropagation();
                      cancel(id);
                    }}
                    className="rounded-[14px] bg-danger/10 p-3"
                  >
                    <p
                      id={`leave-${id}`}
                      className="text-[14px] font-bold break-words text-danger"
                    >
                      Leave “{name}”?
                    </p>
                    <p
                      id={`leave-${id}-text`}
                      className="mt-1 text-[12.5px] leading-[1.45] text-secondary"
                    >
                      The title stays in your library and in your other groups.
                      Only its place in this group is removed.
                      {items.length === 1 &&
                        " It is the only title here, so the group is removed too."}
                    </p>
                    <div className="mt-2.5 flex justify-end gap-2">
                      <button
                        type="button"
                        autoFocus
                        onClick={() => cancel(id)}
                        className={cn(
                          confirmButton,
                          "bg-surface text-primary shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--danger)_25%,transparent)]",
                        )}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLeaving(null);
                          onLeave?.(group);
                          focus("[data-main]");
                        }}
                        className={cn(
                          confirmButton,
                          "bg-danger text-on-danger hover:brightness-90",
                        )}
                      >
                        Leave group
                      </button>
                    </div>
                  </div>
                </li>
              );
            }
            return (
              <li
                key={id}
                data-row
                className="group/row relative flex h-16 items-center gap-3 rounded-[14px] pr-1.5 pl-2 hover:bg-hover has-[[data-main]:focus-visible]:bg-hover max-[720px]:h-[68px]"
              >
                {/* Covers the row, so all of it opens the group. */}
                <a
                  data-main
                  ref={(element) => {
                    if (firstRef && id === groups[0].id)
                      firstRef.current = element;
                  }}
                  href={viewToHash({ name: "group", id })}
                  aria-label={`Open ${name}, ${titles}`}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey)
                      return;
                    event.preventDefault();
                    onOpen(id);
                  }}
                  className={cn("absolute inset-0 rounded-[14px]", focusRing)}
                />
                <GroupsMiniCover items={items} />
                <span aria-hidden="true" className="min-w-0 flex-1">
                  <span className="block min-w-0 text-[14.5px] font-semibold text-primary">
                    <Marquee>{name}</Marquee>
                  </span>
                  <span className="block text-[12.5px] text-muted">
                    {titles} · {done} done
                  </span>
                </span>
                {onLeave && (
                  <button
                    type="button"
                    data-leave={id}
                    aria-label={`Leave ${name}`}
                    title="Leave group"
                    onClick={() => setLeaving(id)}
                    className={cn(
                      "relative flex size-9 shrink-0 items-center justify-center rounded-[11px] text-muted hover:bg-danger/10 hover:text-danger focus-visible:bg-danger/10 focus-visible:text-danger max-[720px]:size-11 [&_svg]:size-[18px]",
                      focusRing,
                    )}
                  >
                    <UnlinkIcon />
                  </button>
                )}
                <span
                  aria-hidden="true"
                  className="text-muted group-hover/row:text-accent-hover [&_svg]:size-4"
                >
                  <ChevronIcon />
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {onAdd && (
        <>
          {groups.length > 0 && <div className="mx-2 my-1.5 h-px bg-border" />}
          <button
            type="button"
            data-main
            ref={(element) => {
              if (firstRef && !groups.length) firstRef.current = element;
            }}
            onClick={onAdd}
            className={cn(
              "m-0.5 flex h-12 w-[calc(100%-4px)] items-center gap-2.5 rounded-[14px] border-[1.5px] border-dashed border-(--accent-line) bg-(--cover-wash) px-3.5 text-[14px] font-semibold text-accent-hover hover:bg-(--cover-glow) max-[720px]:h-[52px]",
              focusRing,
            )}
          >
            <span
              aria-hidden="true"
              className="flex size-6 items-center justify-center rounded-[8px] bg-surface shadow-[inset_0_0_0_1px_var(--accent-line)] [&_svg]:size-3.5"
            >
              <PlusIcon />
            </span>
            {groups.length ? "Add to another group" : "Add to a group"}
          </button>
        </>
      )}
    </div>
  );
}
