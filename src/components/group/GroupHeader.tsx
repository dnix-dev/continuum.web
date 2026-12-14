"use client";

import { kindLine } from "@/lib/groupKind";
import { RankedBadge } from "@/components/shared-groups/RankedBadge";
import { cn } from "@/lib/cn";
import { useRef, useState } from "react";
import { relinkCreator, unlinkCreator } from "@/app/app/actions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EditableTitle } from "@/components/ui/EditableTitle";
import { GroupShare } from "@/components/group/GroupShare";
import { GroupUpdates } from "@/components/group/GroupUpdates";
import { HeartButton } from "@/components/share/HeartButton";
import { TypeChip } from "@/components/group/titleParts";
import { CreatorPill } from "@/components/share/CreatorPill";
import { BoldNames } from "@/components/ui/BoldNames";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { CopiedFrom } from "@/components/group/CopiedFrom";
import { GroupDescription } from "@/components/group/GroupDescription";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import { CoverStack } from "@/components/library/cover-stack";
import { TitleMenu } from "@/components/media/TitleMenu";
import {
  BarsIcon,
  LinkIcon,
  SelectBoxIcon,
  TrashIcon,
  UnlinkIcon,
} from "@/components/ui/icons";
import type { MediaItem } from "@/types/media";

type Panel = "dissolve" | "delete" | "unlink" | "relink" | "unrank";

/** The group heading: renamed in place, with its ⋮ menu holds select and the two deletes. */
export function GroupHeader({
  id,
  name,
  members,
  selecting,
  onToggleSelecting,
}: {
  id: string;
  name: string;
  members: MediaItem[];
  /** Whether titles are being picked to leave the group. */
  selecting: boolean;
  onToggleSelecting: () => void;
}) {
  const {
    renameGroup,
    orders,
    setGroupRanked,
    dissolveGroup,
    removeItems,
    updatable,
    orderDiffers,
    relinkable,
    follows,
    descriptions,
    kinds,
    seriesOrders,
    shares,
    followers,
    reload,
  } = useLibrary();
  const { showView } = useView();
  const ranked = orders[id]?.ranked ?? false;
  const { show: toast } = useToast();
  const [open, setOpen] = useState<Panel | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const opening = useRef(false);

  const show = (panel: Panel) => {
    opening.current = true;
    setOpen(panel);
  };

  const rename = (next: string) => {
    renameGroup(id, next);
    return undefined;
  };

  // The group goes; its titles stay in the library, with their progress and notes.
  const deleteGroupOnly = () => {
    dissolveGroup(id);
    showView({ name: "media", id: members[0].id });
  };

  // Deleting a shared group kills its link, which the dialogs say first.
  const following = followers[id] ?? 0;
  const linkWarning = shares[id] && (
    <p className="mt-2.5 font-semibold text-primary">
      Your share link will stop working.
      {following > 0 &&
        ` ${following} ${following === 1 ? "person" : "people"} following won’t get new titles.`}
    </p>
  );

  // Whose group this was copied from, to name them before unlinking.
  const source = follows[id];
  const copied = !!source;
  // What a group was said to be: the creator's word on a copy, or one's own.
  const sharedKind =
    (updatable.has(id) ? source?.kind : undefined) ?? kinds[id];

  // A shared recommendations list that is ranked is a promise to those who
  // follow it: turning it off says so first.
  const rankingPromise = !!shares[id] && kinds[id] === "recommendations";
  // A linked copy is ranked only while its creator's list is, and its own
  // numbers are on. Once unlinked it has no creator's ranking to name.
  const rankedNow = copied
    ? !!source?.ranked && ranked && !orderDiffers.has(id)
    : ranked;

  const creatorLine = source && (
    <CreatorPill
      className="mb-3"
      label="Created by"
      sharer={{ name: source.creator, picture: source.picture }}
    />
  );
  // Following a creator who wrote no description.
  const noWords = !!source && updatable.has(id) && !descriptions[id]?.trim();
  const creatorName = source ? (
    <BoldNames names={[source.creator]} />
  ) : (
    "this group’s creator"
  );

  const unlink = async () => {
    setOpen(null);
    try {
      await unlinkCreator(id);
    } finally {
      // The button and menu item show whether it worked.
      await reload();
    }
  };

  const relink = async () => {
    setOpen(null);
    try {
      await relinkCreator(id);
    } finally {
      await reload();
    }
  };

  // Back to the other groups once this one and its titles are gone.
  const deleteAll = () => {
    removeItems(members.map((item) => item.id));
    toast({
      variant: "success",
      title: "Deleted from library",
      description: (
        <>
          <BoldNames names={[name]} /> and {members.length}{" "}
          {members.length === 1 ? "title" : "titles"}
        </>
      ),
    });
    showView({ name: "library", group: "any" });
  };

  const doneCount = members.filter(
    (item) => statusOf(item.entries) === "done",
  ).length;
  const facts = [
    `${members.length} ${members.length === 1 ? "title" : "titles"}`,
    // One badge for each kind of title in the group.
    <span key="kinds" className="inline-flex flex-wrap items-center gap-1">
      {sharedKind === "recommendations" && rankedNow && (
        <RankedBadge by={source?.creator} />
      )}
      {[...new Set(members.map((item) => typeLabel(item.type)))].map((kind) => (
        <TypeChip key={kind}>{kind}</TypeChip>
      ))}
    </span>,
    `${doneCount} of ${members.length} done`,
  ];
  const meta = (
    <>
      {facts.map((fact, at) => (
        <span
          key={at}
          className="inline-flex items-center gap-x-1.5 min-[1024px]:shrink-0 min-[1024px]:gap-x-1 min-[1024px]:whitespace-nowrap"
        >
          {fact}
        </span>
      ))}
    </>
  );

  return (
    <div className="@container flex flex-col gap-3">
      <header
        className={cn(
          "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-[18px] gap-y-3",
          // A copied group has more buttons: on a tablet they sit in their
          // own row under the text, on a phone across the full width.
          copied
            ? "@max-[513.98px]:grid-cols-[auto_minmax(0,1fr)] @max-[513.98px]:gap-x-3.5"
            : "@max-[480px]:gap-x-3.5",
        )}
      >
        <CoverStack
          items={members}
          edgeClassName={
            copied
              ? "@max-[513.98px]:pl-0 @min-[514px]:pl-1"
              : "@max-[480px]:pl-0 @min-[481px]:pl-1"
          }
          className={
            copied
              ? "h-[50px] w-8 rounded-[10px] @min-[514px]:h-[76px] @min-[514px]:w-14 @min-[514px]:rounded-[12px] [&:not(:first-child)]:-ml-[26px] @min-[514px]:[&:not(:first-child)]:-ml-[47px]"
              : "h-[52px] w-9 rounded-[12px] @min-[481px]:h-[76px] @min-[481px]:w-14 [&:not(:first-child)]:-ml-[32px] @min-[481px]:[&:not(:first-child)]:-ml-[47px]"
          }
        />
        {/* On a phone the name goes under the covers and buttons, the full width. */}
        <div
          data-tour="group-name"
          className="flex min-w-0 flex-col min-[1024px]:min-h-[76px] min-[1024px]:justify-between"
        >
          <p className="text-[10px] leading-3 font-bold tracking-[0.05em] text-muted uppercase">
            {sharedKind
              ? `Shared ${kindLine(sharedKind, {
                  order: seriesOrders[id] ?? source?.seriesOrder,
                  ranked: rankedNow,
                }).toLowerCase()}`
              : updatable.has(id)
                ? "Shared group"
                : "Group"}
          </p>
          <EditableTitle
            name={name}
            label={`Rename ${name} group`}
            onSave={rename}
            className={
              copied
                ? "text-[19px] leading-tight font-bold tracking-tight [overflow-wrap:anywhere] @min-[514px]:text-[18px] @min-[900px]:text-[26px]"
                : "text-[18.5px] leading-tight font-bold tracking-tight [overflow-wrap:anywhere] @min-[481px]:text-[20px] @min-[900px]:text-[26px]"
            }
            pencilOnDoubleTap
            pencilClassName={
              copied
                ? "@max-[513.98px]:-my-1 @max-[513.98px]:size-6 @max-[513.98px]:[&_svg]:size-3.5"
                : "@max-[480px]:-my-1 @max-[480px]:size-6 @max-[480px]:[&_svg]:size-3.5"
            }
          />
          <p
            className={cn(
              "mt-0.5 flex min-w-0 flex-wrap items-center gap-y-0.5 text-[12px] leading-4 text-secondary min-[1024px]:flex-nowrap",
              copied
                ? "gap-x-3.5 @min-[514px]:text-[13.5px] @min-[514px]:text-muted @min-[781px]:gap-x-1.5"
                : "gap-x-1.5 min-[1024px]:gap-x-1.5 @max-[780.98px]:gap-x-2.5 @min-[481px]:text-[13.5px] @min-[481px]:text-muted",
            )}
          >
            {meta}
          </p>
          {/* Following a creator who wrote nothing: there is no About card to hold
              their name, so it goes under the facts, or with the buttons once they have
              a row of their own. */}
          {noWords && (
            <div className="mt-1.5 mb-2.5 @max-[513.98px]:hidden @min-[481px]:mb-3.5">
              <CopiedFrom
                label="Created by"
                name={source.creator}
                picture={source.picture}
              />
            </div>
          )}
        </div>
        <div
          className={cn(
            "flex items-center gap-2",
            copied &&
              "@max-[513.98px]:col-span-2 @max-[513.98px]:col-start-1 @max-[513.98px]:row-start-2 @max-[513.98px]:-mt-1.5 @max-[513.98px]:mb-2 @max-[513.98px]:justify-end",
          )}
        >
          {noWords && source && (
            <span className="mr-auto hidden min-w-0 @max-[513.98px]:flex">
              <CopiedFrom
                label="Created by"
                name={source.creator}
                picture={source.picture}
              />
            </span>
          )}
          {source && (
            <HeartButton
              key={`${source.token}:${source.hearts}:${source.hearted}`}
              token={source.token}
              hearts={source.hearts}
              hearted={source.hearted}
              large
            />
          )}
          <GroupUpdates groupId={id} onUnlink={() => setOpen("unlink")} />
          <GroupShare groupId={id} name={name} />
          <span data-tour="group-menu" className="inline-flex">
            <TitleMenu
              triggerRef={menuButton}
              keepFocus={() => {
                const keep = opening.current;
                opening.current = false;
                return keep;
              }}
              actions={[
                {
                  icon: <SelectBoxIcon />,
                  label: selecting
                    ? "Stop selecting"
                    : "Select titles to remove",
                  onSelect: onToggleSelecting,
                },
                {
                  icon: <BarsIcon />,
                  label: rankingPromise
                    ? ranked
                      ? "Turn off ranking"
                      : "Turn on ranking"
                    : ranked
                      ? "Hide rank numbers"
                      : "Show rank numbers",
                  onSelect: () =>
                    rankingPromise && ranked && following > 0
                      ? show("unrank")
                      : setGroupRanked(id, !ranked),
                },
                ...(updatable.has(id)
                  ? [
                      {
                        icon: <UnlinkIcon />,
                        label: "Unlink from creator",
                        onSelect: () => show("unlink"),
                      },
                    ]
                  : []),
                ...(relinkable.has(id)
                  ? [
                      {
                        icon: <LinkIcon />,
                        label: "Relink to creator",
                        onSelect: () => show("relink"),
                      },
                    ]
                  : []),
                {
                  icon: <TrashIcon />,
                  label: "Delete group only",
                  onSelect: () => show("dissolve"),
                },
                {
                  icon: <TrashIcon />,
                  label: "Delete group and titles",
                  danger: true,
                  separatorBefore: true,
                  className:
                    "font-semibold text-pick data-highlighted:bg-pick/10",
                  onSelect: () => show("delete"),
                },
              ]}
            />
          </span>
        </div>
      </header>
      {/* Room above and below, and for the ring while writing. */}
      <div className="my-1.5 empty:hidden @min-[481px]:my-2.5">
        <GroupDescription id={id} />
      </div>
      {open === "unlink" && (
        <ConfirmDialog
          title="Unlink from creator?"
          message={
            <>
              {creatorLine}
              You’ll stop getting new titles from {creatorName}. Your titles and
              progress stay.
            </>
          }
          confirmLabel="Unlink"
          confirmClassName="bg-pick text-on-pick"
          destructive={false}
          onConfirm={unlink}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
      {open === "unrank" && (
        <ConfirmDialog
          title="Turn off ranking?"
          message={`${following} ${following === 1 ? "person follows" : "people follow"} this group. They’ll be able to put their copies in any order, and the rank numbers go.`}
          confirmLabel="Turn off ranking"
          confirmClassName="bg-pick text-on-pick"
          destructive={false}
          onConfirm={() => {
            setOpen(null);
            setGroupRanked(id, false);
          }}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
      {open === "relink" && (
        <ConfirmDialog
          title="Relink to creator?"
          message={
            <>
              {creatorLine}
              You’ll be offered new titles from {creatorName} again. Your titles
              and progress stay.
            </>
          }
          confirmLabel="Relink"
          destructive={false}
          onConfirm={relink}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
      {open === "dissolve" && (
        <ConfirmDialog
          title="Delete group only?"
          message={
            <>
              {`“${name}” will be removed. Its ${members.length} ${members.length === 1 ? "title stays" : "titles stay"} in your library, with progress and notes kept.`}
              {linkWarning}
            </>
          }
          confirmLabel="Delete group"
          destructive={false}
          onConfirm={deleteGroupOnly}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
      {open === "delete" && (
        <ConfirmDialog
          title="Delete group?"
          message={
            <>
              {`“${name}” and all ${members.length} of its titles will be removed. Their progress and notes will be lost.`}
              {linkWarning}
            </>
          }
          confirmLabel="Delete all"
          confirmClassName="bg-pick text-on-pick"
          onConfirm={deleteAll}
          onCancel={() => setOpen(null)}
          returnFocus={menuButton}
        />
      )}
    </div>
  );
}
