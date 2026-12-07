"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { StatusPill } from "@/components/ui/StatusPill";
import {
  BookIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  DoneIcon,
  LayersIcon,
  PlusIcon,
  TvIcon,
} from "@/components/ui/icons";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { groupsOf } from "@/lib/membership";
import {
  lastChangedInfo,
  lastChangedLabel,
  progressWords,
} from "@/lib/entries";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { MediaItem } from "@/types/media";
import { EditableTitle } from "@/components/ui/EditableTitle";
import { Poster } from "./Poster";
import { PosterButton } from "./PosterButton";
import { PosterViewer } from "./PosterViewer";
import { SourceLink, sourceTarget } from "./SourceLink";
import { TitleDetails } from "./TitleDetails";

/** A book for reading, a screen for watching, a tick for the rest. */
function ProgressIcon({ done }: { done: string }) {
  if (done === "read") return <BookIcon />;
  if (done === "watched") return <TvIcon />;
  return <DoneIcon />;
}

/**
 * The top of a title's page, as one card: the poster, then the name, where it
 * stands and how far along, and what its source says. On a phone the poster
 * sits beside the name and the rest runs the full width under them.
 */
export function MediaHeader({
  item,
  menu,
  checkButton,
  selectButton,
  onAddPoster,
  onAddToGroup,
  onRemoveFromGroup,
  from,
  tagControl,
  phoneAction,
}: {
  item: MediaItem;
  menu?: ReactNode;
  /** Checks the source for new episodes; only where that can be done. */
  checkButton?: ReactNode;
  /** Picks entries to delete; beside the menu, where it can be done. */
  selectButton?: ReactNode;
  /** Opens the poster choices, from the poster itself. */
  onAddPoster?: () => void;
  /** Adds the title to a group: from the groups pill, or "Add to group" when it has none. */
  onAddToGroup?: () => void;
  /** Takes the title out of one of its groups, from the groups pill. */
  onRemoveFromGroup?: (groupId: string) => void;
  /** The group the title was opened from: the back pill goes there. */
  from?: string;
  /** The title's tag, beside its status: a menu. Not for a collection's films. */
  tagControl?: ReactNode;
  /** On a phone, in place of the menu: the one action, shown outright. */
  phoneAction?: ReactNode;
}) {
  const total = item.entries.length;
  const watched = item.entries.filter((entry) => entry.watched).length;
  const words = progressWords(item.type);
  const note = lastChangedInfo(item, true);
  const fullNote = lastChangedInfo(item);
  const lead = lastChangedLabel(item);
  const { groups, library, renameTitle, updateDetails } = useLibrary();
  const [enlarged, setEnlarged] = useState(false);
  // On a phone, the select, check and menu buttons sit in one floating panel
  // opened by a chevron.
  const [optionsOpen, setOptionsOpen] = useState(false);
  const options = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!optionsOpen) return;
    const close = (event: Event) => {
      // A menu that opened from the panel has its own popup, which is not inside it.
      const popup = (event.target as Element).closest?.('[role="menu"]');
      if (
        event instanceof KeyboardEvent ||
        (!options.current?.contains(event.target as Node) && !popup)
      )
        setOptionsOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [optionsOpen]);

  // Renamed where the title stands. A name another title of its type has is
  // refused; a title you added keeps its year.
  const rename = (next: string) => {
    const taken = library.some(
      (other) =>
        other.id !== item.id &&
        other.type === item.type &&
        other.title.toLowerCase() === next.toLowerCase(),
    );
    if (taken) return "That's already in your library.";
    if (item.custom) updateDetails(item.id, next, item.year);
    else renameTitle(item.id, next);
    return undefined;
  };

  const { showView } = useView();
  // The groups the title is in, by name; a group that no longer exists is left out.
  const memberGroups = groupsOf(item).flatMap((id) =>
    groups[id] ? [{ id, name: groups[id] }] : [],
  );
  const backGroup =
    from && groups[from] ? { id: from, name: groups[from] } : undefined;
  const pillClass =
    "inline-flex h-6 max-w-full items-center gap-1.5 rounded-full bg-accent-soft pr-2.5 pl-2 text-xs font-semibold text-accent-hover shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_26%,transparent)] transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-7 min-[720px]:text-[13px] [&_svg]:size-3.5";
  // Back to the group the title was opened from, and only then.
  const backPill = backGroup && (
    <a
      href={viewToHash({ name: "group", id: backGroup.id })}
      aria-label={`Back to ${backGroup.name}`}
      title={backGroup.name}
      className={pillClass}
    >
      <ChevronLeftIcon />
      <span className="max-w-[180px] truncate">{backGroup.name}</span>
    </a>
  );
  // One pill for every group the title is in. Its menu opens each one, adds a
  // group, or takes the title out of one.
  const groupsPill = memberGroups.length > 0 && (
    <ActionMenu
      label={`Groups of ${item.title}`}
      className={pillClass}
      trigger={
        <>
          <LayersIcon />
          <span className="truncate">
            {memberGroups.length === 1
              ? memberGroups[0].name
              : `In ${memberGroups.length} groups`}
          </span>
          <ChevronDownIcon />
        </>
      }
      actions={[
        ...memberGroups.map((group) => ({
          label: `Open ${group.name}`,
          onSelect: () => showView({ name: "group", id: group.id }),
        })),
        ...(onAddToGroup
          ? [
              {
                label: "Add to another group",
                icon: <PlusIcon />,
                onSelect: onAddToGroup,
              },
            ]
          : []),
        ...(onRemoveFromGroup
          ? memberGroups.map((group) => ({
              label: `Leave ${group.name}`,
              danger: true,
              onSelect: () => onRemoveFromGroup(group.id),
            }))
          : []),
      ]}
    />
  );
  // Until the title is in a group, the same place offers to add it.
  const addPill = onAddToGroup && memberGroups.length === 0 && (
    <button type="button" onClick={onAddToGroup} className={pillClass}>
      <PlusIcon />
      Add to group
    </button>
  );
  const grouping =
    backPill || groupsPill || addPill ? (
      <span className="flex min-w-0 flex-wrap items-center gap-1.5">
        {backPill}
        {groupsPill || addPill}
      </span>
    ) : undefined;

  return (
    <header className="grid grid-cols-[104px_minmax(0,1fr)] gap-x-3.5 gap-y-1 rounded-[20px] border border-border bg-surface p-3 shadow-sm min-[720px]:grid-cols-[168px_minmax(0,1fr)] min-[720px]:gap-x-5 min-[720px]:gap-y-0 min-[720px]:p-4">
      <div
        className={cn(
          "relative self-start min-[720px]:max-h-[320px]",
          // On a phone the poster is the only thing on the left: it spans the
          // title, the description and the tiles, which all sit to its right.
          item.sourceId && "max-[720px]:row-span-3",
          "min-[720px]:min-h-[252px] min-[720px]:self-stretch",
        )}
      >
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          className="aspect-2/3 w-full rounded-[14px] object-top text-large-title shadow-[0_8px_24px_rgb(28_24_48/0.18)] min-[720px]:absolute min-[720px]:inset-0 min-[720px]:aspect-auto min-[720px]:size-full"
        />
        {onAddPoster && (
          // The whole poster is the button: it shows the poster larger, and the
          // pencil on it opens the choices.
          <PosterButton
            key={item.id}
            hasPoster={Boolean(item.posterUrl)}
            onOpen={onAddPoster}
            onEnlarge={() => setEnlarged(true)}
            className="[&>button:first-child]:rounded-[14px]"
          />
        )}
        {enlarged && item.posterUrl && (
          <PosterViewer
            title={item.title}
            src={item.posterUrl}
            onClose={() => setEnlarged(false)}
            onChange={
              onAddPoster &&
              (() => {
                setEnlarged(false);
                onAddPoster();
              })
            }
          />
        )}
      </div>

      {/* One column beside the poster on a desktop, so the foot can sit at its
          bottom; on a phone its two parts are grid items of their own. */}
      <div className="contents min-[720px]:flex min-[720px]:min-w-0 min-[720px]:flex-col">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-start gap-2">
            <EditableTitle
              name={item.title}
              label={`Rename ${item.title}`}
              onSave={rename}
              marquee
              pencilOnDoubleTap
              className="text-base leading-4 font-bold tracking-tight min-[720px]:max-[1024px]:text-[26px] min-[720px]:max-[1024px]:leading-tight min-[1024px]:text-2xl min-[1024px]:leading-8"
            />
            <div
              ref={options}
              className="relative flex shrink-0 items-center gap-2"
            >
              {selectButton || checkButton || menu ? (
                <button
                  type="button"
                  aria-expanded={optionsOpen}
                  aria-label={optionsOpen ? "Hide options" : "Show options"}
                  onClick={() => setOptionsOpen(!optionsOpen)}
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-[12px] bg-hover text-secondary outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] max-[720px]:translate-x-0.5 max-[720px]:-translate-y-0.5 min-[720px]:size-10 min-[1025px]:hidden [&_svg]:size-3.5 min-[720px]:[&_svg]:size-[18px]"
                >
                  <ChevronDownIcon />
                </button>
              ) : null}
              <div
                className={cn(
                  "flex items-center gap-2",
                  // Up to 1024px: a floating panel of the three; desktop: in a row.
                  "max-[1025px]:absolute max-[1025px]:top-full max-[1025px]:right-0 max-[1025px]:z-30 max-[1025px]:mt-2 max-[1025px]:w-60 max-[1025px]:flex-col max-[1025px]:items-stretch max-[1025px]:rounded-[16px] max-[1025px]:border max-[1025px]:border-border max-[1025px]:bg-raised max-[1025px]:p-2 max-[1025px]:shadow-(--shadow-lg) max-[1025px]:[&>*]:w-full",
                  !optionsOpen && "max-[1025px]:hidden",
                )}
              >
                {selectButton}
                {checkButton}
                <span className="max-[1025px]:hidden">{menu}</span>
                {phoneAction && (
                  <span className="min-[1025px]:hidden">{phoneAction}</span>
                )}
              </div>
            </div>
          </div>
          <div className="mt-0 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <p className="text-[12px] text-secondary min-[720px]:text-[14.5px]">
              {typeLabel(item.type)}
              {item.year && ` · ${item.year}`}
            </p>
            {grouping && (
              <>
                <span
                  aria-hidden="true"
                  className="size-1 rounded-full bg-border"
                />
                <span className="min-w-0">{grouping}</span>
              </>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <StatusPill
              status={statusOf(item.entries)}
              size="md"
              className="max-[720px]:h-[18px] max-[720px]:px-1.5 max-[720px]:text-[10px] max-[720px]:[&_svg]:size-2"
            />
            {/* A single movie is one film, so "0 of 1" says nothing. */}
            {total > 0 && item.type !== "movie" && (
              <div className="flex items-center gap-2.5">
                <div
                  role="progressbar"
                  aria-label={`${watched} of ${total} ${words.done}`}
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={watched}
                  className="h-1.5 w-[60px] overflow-hidden rounded-[3px] bg-border min-[720px]:w-[140px]"
                >
                  <div
                    className="h-full rounded-[3px] bg-accent"
                    style={{ width: `${(watched / total) * 100}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold whitespace-nowrap text-secondary min-[720px]:text-[13px]">
                  {watched} of {total}
                  <span className="max-[720px]:hidden"> {words.done}</span>
                </span>
              </div>
            )}
            {tagControl}
            {item.custom && <Badge>Added by you</Badge>}
          </div>
          {/* One line of small print; left out beside a phone's poster. */}
          {(note || item.addedAt || sourceTarget(item.sourceId)) && (
            <div className="mt-1.5 flex items-baseline gap-4 text-[12.5px] text-secondary max-[720px]:hidden">
              <p
                title={[
                  fullNote,
                  item.addedAt &&
                    `Added to library on ${new Date(item.addedAt).toLocaleDateString("en-US", { dateStyle: "medium" })}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                className="flex min-w-0 items-center gap-4"
              >
                {note && (
                  <span className="inline-flex min-w-0 items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
                    <ProgressIcon done={words.done} />
                    <span className="truncate">
                      {lead && note?.startsWith(lead) ? (
                        <>
                          <strong className="font-semibold text-primary">
                            {lead}
                          </strong>
                          {note.slice(lead.length)}
                        </>
                      ) : (
                        note
                      )}
                    </span>
                  </span>
                )}
                {item.addedAt && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0">
                    <PlusIcon />
                    <span className="sr-only">Added</span>
                    <time dateTime={new Date(item.addedAt).toISOString()}>
                      {new Date(item.addedAt).toLocaleDateString("en-US", {
                        dateStyle: "medium",
                      })}
                    </time>
                  </span>
                )}
                {sourceTarget(item.sourceId) && (
                  <SourceLink
                    sourceId={item.sourceId}
                    className="min-h-0 shrink-0 text-[12.5px] whitespace-nowrap"
                  />
                )}
              </p>
            </div>
          )}
        </div>

        {item.sourceId && (
          <div className="col-span-2 flex min-w-0 flex-col max-[720px]:contents min-[720px]:flex-1">
            <TitleDetails key={item.id} itemId={item.id} />
          </div>
        )}
      </div>
    </header>
  );
}
