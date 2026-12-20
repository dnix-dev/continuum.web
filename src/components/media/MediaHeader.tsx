"use client";

import { useToast } from "@/components/ui/toast/ToastProvider";
import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { StatusPill } from "@/components/ui/StatusPill";
import {
  BookIcon,
  ChevronLeftIcon,
  DoneIcon,
  PlusIcon,
  TvIcon,
} from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { inGroupOrder } from "@/lib/group";
import { cn } from "@/lib/cn";
import { groupsOf, inGroup } from "@/lib/membership";
import {
  lastChangedInfo,
  lastChangedLabel,
  progressWords,
} from "@/lib/entries";
import { typeLabel } from "@/lib/mediaTypes";
import { titleCounts, titleStatus } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type { MediaItem } from "@/types/media";
import { EditableTitle } from "@/components/ui/EditableTitle";
import { GroupsPopup } from "./GroupsPopup";
import { Poster } from "./Poster";
import { PosterButton } from "./PosterButton";
import { PosterViewer } from "./PosterViewer";
import { groupPill } from "@/components/group/groupPill";
import { SourceLink, sourceTarget } from "./SourceLink";
import { TitleDetails } from "./TitleDetails";
import { Marquee } from "@/components/ui/Marquee";
import { LOCALE } from "@/lib/locale";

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
  onAddPoster,
  onAddToGroup,
  onRemoveFromGroup,
  from,
  tagControl,
  sourceControl,
}: {
  item: MediaItem;
  menu?: ReactNode;
  /** Checks the source for new episodes; only where that can be done. */
  checkButton?: ReactNode;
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
  /** Where it is watched or read, beside its status. */
  sourceControl?: ReactNode;
}) {
  const total = item.entries.length;
  const { finished, skipped } = titleCounts(item);
  const words = progressWords(item.type);
  const note = lastChangedInfo(item, true);
  const fullNote = lastChangedInfo(item);
  const lead = lastChangedLabel(item);
  const { groups, library, orders, renameTitle, updateDetails } = useLibrary();
  const { show } = useToast();
  const [enlarged, setEnlarged] = useState(false);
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
    show({ variant: "success", title: "Title renamed" });
    return undefined;
  };

  const { showView } = useView();
  // The groups the title is in, by name; a group that no longer exists is left out.
  const memberGroups = groupsOf(item).flatMap((id) =>
    groups[id] ? [{ id, name: groups[id] }] : [],
  );
  const backGroup =
    from && groups[from] ? { id: from, name: groups[from] } : undefined;
  // Back to the group the title was opened from, and only then.
  const backPill = backGroup && (
    <a
      href={viewToHash({ name: "group", id: backGroup.id })}
      aria-label={`Back to ${backGroup.name}`}
      title={backGroup.name}
      // Below 1024px the groups pill stands in for it: its rows open each.
      className={cn(groupPill, "max-lg:hidden")}
    >
      <ChevronLeftIcon />
      <span className="max-w-[180px] min-w-0">
        <Marquee>{backGroup.name}</Marquee>
      </span>
    </a>
  );
  // Every group the title is in, and the way into another.
  const groupsPill = (memberGroups.length > 0 || onAddToGroup) && (
    <GroupsPopup
      title={item.title}
      groups={memberGroups.map((group) => ({
        ...group,
        items: inGroupOrder(
          library.filter((other) => inGroup(other, group.id)),
          orders[group.id]?.order,
        ),
      }))}
      onOpen={(id) => showView({ name: "group", id })}
      onLeave={onRemoveFromGroup}
      onAdd={onAddToGroup}
    />
  );
  const grouping =
    backPill || groupsPill ? (
      <span
        data-tour="title-groups"
        className="flex min-w-0 flex-wrap items-center gap-1.5"
      >
        {backPill}
        {groupsPill}
      </span>
    ) : undefined;

  return (
    <header className="group/header grid grid-cols-[104px_minmax(0,1fr)] gap-x-3.5 gap-y-1 rounded-[20px] border border-border bg-surface p-3 shadow-sm min-[720px]:grid-cols-[168px_minmax(0,1fr)] min-[720px]:gap-x-5 min-[720px]:gap-y-0 min-[720px]:p-4">
      <div
        className={cn(
          "relative self-start min-[720px]:max-h-[320px]",
          // On a phone the poster is the only thing on the left: it spans the
          // title, the description and the tiles, which all sit to its right.
          item.sourceId && "max-[720px]:row-span-3",
          // Stretched to end level with the boxes beside it, never shorter
          // than a 2:3 poster. An opened description would pull it too tall,
          // so it goes back to its own shape then.
          item.sourceId &&
            "max-[719.98px]:min-h-[156px] max-[719.98px]:self-stretch max-[719.98px]:group-has-[[data-open=true]]/header:self-start",
          "min-[720px]:min-h-[252px] min-[720px]:self-stretch",
        )}
      >
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          className={cn(
            "aspect-2/3 w-full rounded-[14px] object-top text-large-title shadow-[0_8px_24px_rgb(28_24_48/0.18)] min-[720px]:absolute min-[720px]:inset-0 min-[720px]:aspect-auto min-[720px]:size-full",
            item.sourceId &&
              "max-[719.98px]:absolute max-[719.98px]:inset-0 max-[719.98px]:aspect-auto max-[719.98px]:size-full max-[719.98px]:group-has-[[data-open=true]]/header:static max-[719.98px]:group-has-[[data-open=true]]/header:aspect-2/3 max-[719.98px]:group-has-[[data-open=true]]/header:h-auto",
          )}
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
              subject={{
                kind: item.type,
                id: item.id,
                coverSrc: item.posterUrl,
              }}
              onSave={rename}
              pencilOnDoubleTap
              markWrapped
              // Up to two lines, smaller when it needs both; hovering gives
              // the whole name.
              className="line-clamp-2 text-base leading-[1.2] font-bold tracking-tight [overflow-wrap:anywhere] data-wrapped:text-sm min-[720px]:text-xl min-[720px]:leading-[1.2] min-[720px]:data-wrapped:text-[17px] min-[1128px]:text-[22px] min-[1128px]:leading-[1.2] min-[1128px]:data-wrapped:text-[19px]"
            />
            {/* Check updates and the menu: two buttons that never wrap. */}
            {(checkButton || menu) && (
              <div className="flex flex-none shrink-0 items-start gap-2">
                {checkButton}
                {menu}
              </div>
            )}
          </div>
          <div className="mt-0 flex flex-wrap items-center gap-x-2.5 gap-y-1 max-[720px]:mt-1 max-[720px]:gap-x-2">
            <p className="text-[12px] text-secondary min-[720px]:text-[14.5px]">
              {typeLabel(item.type)}
              {item.year && ` · ${item.year}`}
            </p>
            {grouping && (
              <>
                <span
                  aria-hidden="true"
                  className="size-1 rounded-full bg-border max-[720px]:hidden"
                />
                <span className="min-w-0">{grouping}</span>
              </>
            )}
          </div>
          {/* One line, never wrapped: the source's name gives way first. */}
          <div
            data-tour="title-status"
            className="mt-1.5 flex min-w-0 flex-nowrap items-center gap-x-3 *:shrink-0"
          >
            <StatusPill
              status={titleStatus(item)}
              size="md"
              className="max-[720px]:h-[18px] max-[720px]:px-1.5 max-[720px]:text-[10px] max-[720px]:[&_svg]:size-2"
            />
            {/* A single movie is one film, so "0 of 1" says nothing. */}
            {total > 0 && item.type !== "movie" && (
              <div className="flex min-w-0 shrink! items-center gap-2.5">
                <div
                  role="progressbar"
                  aria-label={`${finished} of ${total} ${skipped ? `done, ${skipped} skipped` : words.done}`}
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={finished}
                  className="h-1.5 w-[60px] min-w-4 shrink overflow-hidden rounded-[3px] bg-border min-[720px]:w-[140px]"
                >
                  <div
                    className={cn(
                      "h-full rounded-[3px]",
                      finished === total ? "bg-(--success)" : "bg-accent",
                    )}
                    style={{ width: `${(finished / total) * 100}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold whitespace-nowrap text-secondary min-[720px]:text-[13px]">
                  {finished} of {total}
                  <span className="max-[720px]:hidden">
                    {" "}
                    {skipped ? "done" : words.done}
                  </span>
                  {skipped > 0 && ` · ${skipped} skipped`}
                </span>
              </div>
            )}
            {sourceControl && (
              <span className="flex min-w-0 shrink! items-center">
                {sourceControl}
              </span>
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
                    `Added to library on ${new Date(item.addedAt).toLocaleDateString(LOCALE, { dateStyle: "medium" })}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                className="flex min-w-0 items-center gap-4"
              >
                {note && (
                  <span className="inline-flex min-w-0 items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
                    <ProgressIcon done={words.done} />
                    <span className="min-w-0">
                      <Marquee>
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
                      </Marquee>
                    </span>
                  </span>
                )}
                {item.addedAt && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0">
                    <PlusIcon />
                    <span className="sr-only">Added</span>
                    <time dateTime={new Date(item.addedAt).toISOString()}>
                      {new Date(item.addedAt).toLocaleDateString(LOCALE, {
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
