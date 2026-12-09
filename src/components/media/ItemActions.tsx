"use client";

import { useRef, useState, type ReactNode } from "react";
import { ActionMenu, type MenuAction } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { SelectToggle } from "@/components/ui/SelectToggle";
import { LinkIcon, TrashIcon } from "@/components/ui/icons";
import { groupsOf, inGroup } from "@/lib/membership";
import { BoldNames } from "@/components/ui/BoldNames";
import { typeLabel } from "@/lib/mediaTypes";
import { sourceHeading, sourceKind } from "@/lib/sources";
import type { MediaItem } from "@/types/media";
import { GroupPicker } from "./GroupPicker";
import { MediaHeader } from "./MediaHeader";
import { Poster } from "./Poster";
import { PosterDialog } from "./PosterDialog";
import { AddSourceChip, SourceChip } from "./SourceChip";
import { SourceDialog } from "./SourceDialog";
import { TrailerLink, TrailerRow, useTrailer } from "./TrailerLink";
import { TagMenu } from "./TagMenu";

type Panel = "group" | "poster" | "source" | "delete";

/** The title header, with its actions in a ⋮ menu. */
export function ItemActions({
  item,
  checkButton,
  canSelect,
  selecting,
  onToggleSelecting,
}: {
  item: MediaItem;
  /** The icon button that checks the source for new episodes, if it can. */
  checkButton?: ReactNode;
  /** Whether its entries can be picked to delete: more than one, and not a movie. */
  canSelect: boolean;
  selecting: boolean;
  onToggleSelecting: () => void;
}) {
  const { library, groups, removeItems, removeFromGroup } = useLibrary();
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
    // Stay in the group if it still has titles.
    const rest = library.filter((other) => other.id !== item.id);
    if (from && rest.some((other) => inGroup(other, from))) {
      showView({ name: "group", id: from });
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
    className: "font-semibold text-pick data-highlighted:bg-pick/10",
    onSelect: () => show("delete"),
  };
  // A collection's films are tagged one by one, so its menu has no tag item.
  // Renaming is on the title itself, not in this menu.
  // Where it is watched or read, for the types that are one or the other.
  const kind = sourceKind(item.type);
  const trailer = useTrailer(item);
  const actions: MenuAction[] = [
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
        selectButton={
          canSelect ? (
            <SelectToggle
              on={selecting}
              onToggle={onToggleSelecting}
              text="Select to delete"
              compact
              label={
                selecting
                  ? "Stop selecting"
                  : `Select ${item.type === "collection" ? "films" : "entries"} to delete`
              }
            />
          ) : undefined
        }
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
        phoneAction={
          // Up to 1024px the menu is not shown, so its actions are here outright.
          <div className="flex flex-col gap-2">
            {/* From 720px the trailer is a chip beside the status instead. */}
            <TrailerRow
              url={trailer}
              title={item.title}
              className="min-[720px]:hidden"
            />
            {kind && (
              <button
                type="button"
                onClick={() => show("source")}
                className="inline-flex h-10 w-full items-center gap-3.5 rounded-[12px] bg-hover px-3.5 text-sm font-semibold whitespace-nowrap text-primary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4"
              >
                <LinkIcon />
                {sourceHeading(kind)}
              </button>
            )}
            <button
              type="button"
              onClick={() => show("delete")}
              className="inline-flex h-10 w-full items-center gap-3.5 rounded-[12px] bg-hover px-3.5 text-sm font-semibold whitespace-nowrap text-pick outline-none hover:bg-pick/10 focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4"
            >
              <TrashIcon />
              Delete from library
            </button>
          </div>
        }
        sourceControl={
          kind ? (
            item.source ? (
              <SourceChip source={item.source} onEdit={() => show("source")} />
            ) : (
              <AddSourceChip kind={kind} onAdd={() => show("source")} />
            )
          ) : undefined
        }
        trailerControl={<TrailerLink url={trailer} title={item.title} />}
        tagControl={item.type === "movie" ? <TagMenu item={item} /> : undefined}
        menu={
          <ActionMenu
            label={`Options for ${item.title}`}
            className="size-9 rounded-[12px] bg-hover hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] data-popup-open:bg-surface data-popup-open:text-accent-hover data-popup-open:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)] min-[720px]:size-10 [&_svg]:size-[18px]"
            popupClassName="min-w-[230px] shadow-(--shadow-popover)"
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
                  <p className="truncate text-[14.5px] font-semibold text-primary">
                    {item.title}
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
