"use client";

import { kindLine } from "@/lib/groupKind";
import { RankedBadge } from "@/components/shared-groups/RankedBadge";
import { cn } from "@/lib/cn";
import { Marquee } from "@/components/ui/Marquee";
import { Fragment, useRef, useState } from "react";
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
import { isTitleFinished, titleStatus } from "@/lib/status";
import { inGroupOrder } from "@/lib/group";
import { CoverStack } from "@/components/library/cover-stack";
import { TitleMenu } from "@/components/media/TitleMenu";
import {
  BarsIcon,
  LinkIcon,
  RankedIcon,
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
    toast({ variant: "success", title: "Group renamed" });
    return undefined;
  };

  // The group's rank numbers, on or off.
  const setRanking = (on: boolean) => {
    setGroupRanked(id, on);
    toast({
      variant: "success",
      title: on ? "Ranking turned on" : "Ranking turned off",
    });
  };

  // The group goes; its titles stay in the library, with their progress and notes.
  const deleteGroupOnly = () => {
    dissolveGroup(id);
    toast({
      variant: "success",
      title: "Group deleted",
      description: "Its titles are still in your library.",
    });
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

  const doneCount = members.filter(isTitleFinished).length;
  const skippedCount = members.filter(
    (item) => titleStatus(item) === "skipped",
  ).length;
  // One badge for each kind of title in the group.
  const createdAndRanked = sharedKind === "recommendations" && rankedNow;
  // The creator is named in the row of badges, on screens wide enough for it.
  const named = !!source && updatable.has(id);
  const kindBadges = (oneLine = false) => (
    <span
      className={cn("inline-flex items-center gap-1", !oneLine && "flex-wrap")}
    >
      {sharedKind === "recommendations" && rankedNow && (
        <RankedBadge
          by={source?.creator}
          className={
            oneLine
              ? cn(
                  "h-[22px] px-2 text-[12px] [&_svg]:size-3.5",
                  // The row's "Created and ranked by" already says it.
                  named && "max-[561.98px]:hidden @min-[514px]:hidden",
                )
              : undefined
          }
        />
      )}
      {[...new Set(members.map((item) => typeLabel(item.type)))].map((kind) => (
        <TypeChip key={kind} small={oneLine}>
          {kind}
        </TypeChip>
      ))}
    </span>
  );
  const facts = [
    `${members.length} ${members.length === 1 ? "title" : "titles"}`,
    // Below its own row on a narrow header, so the facts stay on one line.
    <span key="kinds">{kindBadges()}</span>,
    `${doneCount} of ${members.length} done${skippedCount ? ` · ${skippedCount} skipped` : ""}`,
  ];
  const meta = (
    <>
      {facts.map((fact, at) => (
        <Fragment key={at}>
          {/* Where the badges have their own row, a dot parts the two facts. */}
          {at === 2 && (
            <span aria-hidden="true" className="text-muted/70">
              ·
            </span>
          )}
          <span
            className={cn(
              "inline-flex items-center gap-x-1.5 min-[1024px]:shrink-0 min-[1024px]:gap-x-1 min-[1024px]:whitespace-nowrap",
              at === 1 && "hidden",
            )}
          >
            {fact}
          </span>
        </Fragment>
      ))}
    </>
  );

  return (
    <div
      className={cn(
        "@container flex flex-col gap-3",
        // Your own group, on a small screen: its parts sit closer together.
        !copied && "max-[561.98px]:gap-2 min-[1025px]:gap-2",
      )}
    >
      <header
        className={cn(
          "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-[18px] gap-y-3 max-[591.98px]:gap-x-2.5",
          !copied && "max-[561.98px]:gap-y-2",
          // A copied group has more buttons: on a tablet they sit in their
          // own row under the text, on a phone across the full width.
          copied
            ? "@max-[513.98px]:grid-cols-[auto_minmax(0,1fr)] @max-[513.98px]:gap-x-3.5 max-[591.98px]:@max-[513.98px]:gap-x-2.5"
            : "@max-[480px]:gap-x-3.5 max-[591.98px]:@max-[480px]:gap-x-2.5",
        )}
      >
        <CoverStack
          // In the group's own order, so its first title is the front cover.
          items={inGroupOrder(members, orders[id]?.order)}
          edgeClassName={
            copied
              ? "@max-[513.98px]:pl-0 @min-[514px]:pl-1"
              : "@max-[480px]:pl-0 @min-[481px]:pl-1"
          }
          className={
            copied
              ? "h-[50px] w-8 rounded-[10px] max-[591.98px]:h-[64px] max-[591.98px]:w-12 @min-[514px]:h-[76px] @min-[514px]:w-14 @min-[514px]:rounded-[12px] max-[591.98px]:@min-[514px]:h-[64px] max-[591.98px]:@min-[514px]:w-12 [&:not(:first-child)]:-ml-[26px] max-[719.98px]:[&:not(:first-child)]:-ml-[28px] max-[591.98px]:[&:not(:first-child)]:-ml-[42px] @min-[514px]:[&:not(:first-child)]:-ml-[47px] max-[719.98px]:@min-[514px]:[&:not(:first-child)]:-ml-[50px] max-[591.98px]:@min-[514px]:[&:not(:first-child)]:-ml-[42px]"
              : "h-[52px] w-9 rounded-[12px] max-[591.98px]:h-[64px] max-[591.98px]:w-12 @min-[481px]:h-[76px] @min-[481px]:w-14 max-[591.98px]:@min-[481px]:h-[64px] max-[591.98px]:@min-[481px]:w-12 [&:not(:first-child)]:-ml-[32px] max-[719.98px]:[&:not(:first-child)]:-ml-[33px] max-[591.98px]:[&:not(:first-child)]:-ml-[42px] @min-[481px]:[&:not(:first-child)]:-ml-[47px] max-[719.98px]:@min-[481px]:[&:not(:first-child)]:-ml-[50px] max-[591.98px]:@min-[481px]:[&:not(:first-child)]:-ml-[42px]"
          }
        />
        {/* On a phone the name goes under the covers and buttons, the full width. */}
        <div
          data-tour="group-name"
          className="flex min-w-0 flex-col justify-between gap-0.5 self-stretch"
        >
          <p
            className={cn(
              // Desktop keeps its own size; below it the label is a step under
              // the facts line.
              "text-[12px] leading-4 font-bold tracking-[0.05em] text-muted uppercase max-[1024.98px]:text-[10.5px] max-[720px]:text-[9.5px] max-[591.98px]:text-[8.5px]",
              copied
                ? "max-[1024.98px]:@min-[514px]:text-[11.5px] max-[720px]:@min-[514px]:text-[10px] max-[591.98px]:@min-[514px]:text-[9px]"
                : "max-[1024.98px]:@min-[481px]:text-[11.5px] max-[720px]:@min-[481px]:text-[10px] max-[591.98px]:@min-[481px]:text-[9px]",
            )}
          >
            {sharedKind === "recommendations" && rankedNow ? (
              // "Ranked" in the badge's look: its icon and accent.
              <span className="inline-flex items-center gap-1.5">
                Shared recommendations
                <span className="inline-flex items-center gap-1 rounded-sm bg-(--soft) px-1.5 py-px text-(--accent-strong) [&_svg]:size-3">
                  <RankedIcon />
                  Ranked
                </span>
              </span>
            ) : sharedKind ? (
              `Shared ${kindLine(sharedKind, {
                order: seriesOrders[id] ?? source?.seriesOrder,
                ranked: rankedNow,
              }).toLowerCase()}`
            ) : updatable.has(id) ? (
              "Shared group"
            ) : (
              "Group"
            )}
          </p>
          <EditableTitle
            name={name}
            subject={{
              kind: "group",
              items: inGroupOrder(members, orders[id]?.order),
            }}
            label={`Rename ${name} group`}
            onSave={rename}
            className={
              copied
                ? "-mb-[0.2em] line-clamp-2 pb-[0.2em] text-[24px] leading-[1.15] font-bold tracking-tight [overflow-wrap:anywhere] max-[1024.98px]:text-[17px] max-[720px]:text-[16px] max-[591.98px]:text-[14px] max-[561.98px]:text-[18px] max-[1024.98px]:@min-[514px]:text-[20px] max-[720px]:@min-[514px]:text-[19px] max-[591.98px]:@min-[514px]:text-[16px] max-[561.98px]:@min-[514px]:text-[20px]"
                : "-mb-[0.2em] line-clamp-2 pb-[0.2em] text-[24px] leading-[1.15] font-bold tracking-tight [overflow-wrap:anywhere] max-[1024.98px]:text-[17px] max-[720px]:text-[16px] max-[591.98px]:text-[14px] max-[561.98px]:text-[18px] max-[1024.98px]:@min-[481px]:text-[20px] max-[720px]:@min-[481px]:text-[19px] max-[591.98px]:@min-[481px]:text-[16px] max-[561.98px]:@min-[481px]:text-[20px]"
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
              "flex min-w-0 flex-wrap items-center gap-y-0.5 text-[12px] leading-4 text-secondary min-[1024px]:flex-nowrap",
              copied
                ? "gap-x-1.5 @min-[514px]:text-[13.5px] @min-[514px]:text-muted"
                : "gap-x-1.5 @min-[481px]:text-[13.5px] @min-[481px]:text-muted",
            )}
          >
            {meta}
          </p>

          {/* Following a creator who wrote nothing: there is no About card to hold
              their name, so it goes under the facts, or with the buttons once they have
              a row of their own. */}
        </div>
        {/* On its own row under the cover and name: one line, sliding when there
            are too many to fit. */}
        <div
          className={cn(
            "col-span-full row-start-2 mb-2 flex min-w-0 items-center gap-1.5 min-[1025px]:mt-2",
            // No About card below: room before the toolbar.
            noWords ? "@min-[514px]:mb-4" : "@min-[514px]:mb-0",
            !copied && "max-[561.98px]:mb-0 min-[1025px]:mt-0",
          )}
        >
          {/* Before the badges. On a phone it moves down beside the heart. */}
          {source && updatable.has(id) && (
            <span
              className={cn(
                "hidden shrink-0",
                "@min-[514px]:flex max-[561.98px]:@min-[514px]:hidden",
              )}
            >
              <CopiedFrom
                label={
                  createdAndRanked ? "Created and ranked by" : "Created by"
                }
                name={source.creator}
                picture={source.picture}
              />
              <span aria-hidden="true" className="ml-1.5 text-muted/70">
                ·
              </span>
            </span>
          )}
          <div className="min-w-0 flex-1">
            <Marquee>{kindBadges(true)}</Marquee>
          </div>
        </div>
        <div
          className={cn(
            "flex items-center gap-2",
            copied &&
              "@max-[513.98px]:col-span-2 @max-[513.98px]:col-start-1 @max-[513.98px]:row-start-3 @max-[513.98px]:-mt-1.5 @max-[513.98px]:mb-2 @max-[513.98px]:justify-end",
            // Under the description box the row sits close; with none, there is
            // room before the toolbar.
            copied &&
              (noWords
                ? "max-[561.98px]:@max-[513.98px]:mb-3"
                : "max-[561.98px]:@max-[513.98px]:-mb-1"),
          )}
        >
          {source && updatable.has(id) && (
            <span
              className={cn(
                "mr-auto hidden min-w-0 flex-1 max-[561.98px]:flex",
                noWords && "@max-[513.98px]:flex",
              )}
            >
              {/* Their picture, then the label above the name; wraps rather than run into the buttons. */}
              <CopiedFrom
                label={
                  createdAndRanked ? "Created and ranked by" : "Created by"
                }
                name={source.creator}
                picture={source.picture}
                stacked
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
                  label: selecting ? "Stop selecting" : "Select",
                  tip: selecting
                    ? undefined
                    : "Pick titles to skip, remove or delete",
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
                      : setRanking(!ranked),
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
      {/* Room above, a little more below, and for the ring while writing. On a
          followed group with your own box, the creator's row already leaves
          room above, so it sits closer. */}
      <div
        className={cn(
          "empty:hidden",
          updatable.has(id) && !source?.description?.trim()
            ? "mb-2 @min-[481px]:mt-1 @min-[481px]:mb-3"
            : "mt-1.5 mb-5 @min-[481px]:mt-2.5 @min-[481px]:mb-7",
        )}
      >
        <GroupDescription id={id} name={name} members={members} />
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
            setRanking(false);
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
