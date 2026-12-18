"use client";

import { useRef, useState, type ReactNode } from "react";
import { type MenuAction } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import {
  LinkIcon,
  PinIcon,
  PlayIcon,
  SelectBoxIcon,
  TrashIcon,
  SkipIcon,
  UnpinIcon,
} from "@/components/ui/icons";
import { groupsOf, inGroup } from "@/lib/membership";
import { BoldNames } from "@/components/ui/BoldNames";
import { typeLabel } from "@/lib/mediaTypes";
import { fillNote, hasPlaceholders } from "@/lib/noteTemplate";
import { sourceHeading, sourceKind } from "@/lib/sources";
import type { MediaItem } from "@/types/media";
import { GroupPicker } from "./GroupPicker";
import { MediaHeader } from "./MediaHeader";
import { Poster } from "./Poster";
import { PosterDialog } from "./PosterDialog";
import { SourceChip } from "./SourceChip";
import { SourceDialog } from "./SourceDialog";
import { TitleMenu } from "./TitleMenu";
import { useSkipConfirm } from "./useSkipConfirm";
import { entryNoun } from "@/lib/customMedia";
import { titleStatus } from "@/lib/status";
import { useTrailer } from "./TrailerLink";
import { TagMenu } from "./TagMenu";
import { Marquee } from "@/components/ui/Marquee";

/** A source link as it opens, or nothing while a placeholder can't be filled. */
function opened(url: string | undefined, item: MediaItem) {
  const filled = url && fillNote(url, item);
  return filled && !hasPlaceholders(filled) ? filled : undefined;
}

type Panel = "group" | "poster" | "source" | "delete";

/** The title header, with its actions in a ⋮ menu. */
export function ItemActions({
  item,
  checkButton,
  canSelect,
  onToggleSelecting,
  onSkip,
}: {
  item: MediaItem;
  /** The icon button that checks the source for new episodes, if it can. */
  checkButton?: ReactNode;
  /** Whether its entries can be picked to delete: more than one, and not a movie. */
  canSelect: boolean;
  onToggleSelecting: () => void;
  /** Skips the whole title, or takes that back. */
  onSkip: (skipped: boolean) => void;
}) {
  const { library, groups, removeItems, removeFromGroup, setPinned } =
    useLibrary();
  const { view, showView } = useView();
  const { show: toast } = useToast();
  // The group this title was opened from, if it came from one.
  const from = view.name === "media" ? view.from : undefined;
  const [open, setOpen] = useState<Panel | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  // A panel takes focus itself, so the menu must not pull it back.
  const opening = useRef(false);

  const show = (panel: Panel) => {
    opening.current = true;
    setOpen(panel);
  };
  // Hand focus back to the menu button.
  const close = () => {
    menuButton.current?.focus();
    setOpen(null);
  };

  const remove = () => {
    removeItems([item.id]);
    toast({
      variant: "success",
      title: "Deleted from library",
      description: <BoldNames names={[item.title]} />,
    });
    // Stay in the group if it still has titles.
    const rest = library.filter((other) => other.id !== item.id);
    if (from && rest.some((other) => inGroup(other, from))) {
      showView({ name: "group", id: from });
    } else if (item.type === "movie") {
      showView({ name: "library", type: "movie" });
    } else {
      showView(rest[0] ? { name: "media", id: rest[0].id } : { name: "home" });
    }
  };

  const memberOf = groupsOf(item).flatMap((id) =>
    groups[id] ? [groups[id]] : [],
  );

  // Adding to and leaving a group are beside the type in the header.
  const deleteFromLibrary: MenuAction = {
    label: "Delete from library",
    danger: true,
    icon: <TrashIcon />,
    separatorBefore: true,
    className: "font-semibold text-pick data-highlighted:bg-pick/10",
    onSelect: () => show("delete"),
  };
  // A collection's films are tagged one by one, so its menu has no tag item.
  // Renaming is on the title itself, not in this menu.
  // Where it is watched or read, for the types that are one or the other.
  const kind = sourceKind(item.type);
  const trailer = useTrailer(item);
  const status = titleStatus(item);
  const skipping = useSkipConfirm((_, next) => onSkip(next));
  const skipped = item.skipped || status === "skipped";
  const actions: MenuAction[] = [
    {
      label: item.pinnedAt ? "Unpin from dashboard" : "Pin to dashboard",
      icon: item.pinnedAt ? <UnpinIcon /> : <PinIcon />,
      onSelect: () => setPinned(item.id, !item.pinnedAt),
    },
    // A watched one has nothing to skip, unless it was skipped part-way.
    // Anything with entries is skipped through Select; this stays to unskip it.
    ...(!skipped && (status === "done" || item.type !== "movie")
      ? []
      : [
          {
            label: `${skipped ? "Unskip" : "Skip"}${item.type === "collection" ? " collection" : ""}`,
            icon: <SkipIcon />,
            onSelect: () => {
              // The dialog takes focus, so the menu must not pull it back.
              if (skipping.request([item], !skipped)) opening.current = true;
            },
          },
        ]),
    // Picking entries to delete; the bar over the entries has its own Cancel.
    ...(canSelect
      ? [
          {
            label: "Select",
            tip: item.skipped
              ? "Pick entries to delete"
              : `Pick ${item.type === "collection" ? "films" : `${entryNoun(item.type)}s`} to skip or delete`,
            icon: <SelectBoxIcon />,
            onSelect: onToggleSelecting,
          },
        ]
      : []),
    ...(trailer
      ? [
          {
            label: "Watch trailer",
            icon: <PlayIcon />,
            onSelect: () =>
              window.open(trailer, "_blank", "noopener,noreferrer"),
          },
        ]
      : []),
    ...(kind
      ? [
          {
            label: sourceHeading(kind),
            icon: <LinkIcon />,
            onSelect: () => show("source"),
          },
        ]
      : []),
    deleteFromLibrary,
  ];

  return (
    <div className="flex flex-col gap-3">
      <MediaHeader
        item={item}
        checkButton={checkButton}
        onAddPoster={() => setOpen("poster")}
        onAddToGroup={() => show("group")}
        // Asked about in the groups popup itself.
        onRemoveFromGroup={(groupId) => {
          removeFromGroup(groupId, item.id);
          toast({
            variant: "success",
            title: "Removed from group",
            description: (
              <>
                <BoldNames names={[item.title]} /> from{" "}
                <BoldNames names={[groups[groupId]]} />
              </>
            ),
          });
        }}
        from={from}
        // Shown once set; setting it is in the menu.
        sourceControl={
          kind && item.source ? (
            <SourceChip
              source={{
                ...item.source,
                // The next chapter or episode, as it opens.
                url: opened(item.source.url, item),
              }}
              onEdit={() => show("source")}
            />
          ) : undefined
        }
        tagControl={item.type === "movie" ? <TagMenu item={item} /> : undefined}
        menu={
          <TitleMenu
            actions={actions}
            triggerRef={menuButton}
            keepFocus={() => {
              const keep = opening.current;
              opening.current = false;
              return keep;
            }}
          />
        }
      />
      {skipping.dialog}
      {open === "poster" && <PosterDialog item={item} onClose={close} />}
      {open === "source" && kind && (
        <SourceDialog
          item={item}
          kind={kind}
          onClose={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
      {open === "group" && (
        <GroupPicker
          item={item}
          onClose={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
      {open === "delete" && (
        <ConfirmDialog
          title="Delete from library?"
          message={
            <>
              <div className="mb-3.5 flex items-center gap-3 rounded-[16px] bg-pick/10 px-3 py-2.5">
                <Poster
                  id={item.id}
                  title={item.title}
                  src={item.posterUrl}
                  className="aspect-auto h-[54px] w-9 shrink-0 rounded-sm text-caption"
                />
                <div className="min-w-0">
                  <p className="min-w-0 text-[14.5px] font-semibold text-primary">
                    <Marquee>{item.title}</Marquee>
                  </p>
                  <p className="text-[12.5px] text-secondary">
                    {[typeLabel(item.type), item.year]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>
              This removes it from your library together with its progress,
              notes and tag
              {memberOf.length > 0 && (
                <>
                  , and it leaves <BoldNames names={memberOf} />
                </>
              )}
              . You can add it again later, but this can&apos;t be undone.
            </>
          }
          confirmLabel={
            <>
              <TrashIcon />
              Delete from library
            </>
          }
          confirmClassName="bg-pick text-on-pick"
          onConfirm={remove}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
    </div>
  );
}
