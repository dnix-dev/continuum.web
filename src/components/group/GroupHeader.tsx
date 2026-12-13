"use client";

import { cn } from "@/lib/cn";
import { useRef, useState } from "react";
import { relinkCreator, unlinkCreator } from "@/app/app/actions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EditableTitle } from "@/components/ui/EditableTitle";
import { GroupShare } from "@/components/group/GroupShare";
import { GroupUpdates } from "@/components/group/GroupUpdates";
import { HeartButton } from "@/components/share/HeartButton";
import { CopiedFrom } from "@/components/group/CopiedFrom";
import { CreatorPill } from "@/components/share/CreatorPill";
import { BoldNames } from "@/components/ui/BoldNames";
import { useToast } from "@/components/ui/toast/ToastProvider";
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

type Panel = "dissolve" | "delete" | "unlink" | "relink";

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
    relinkable,
    follows,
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

  const creatorLine = source && (
    <CreatorPill
      className="mb-3"
      label="Created by"
      sharer={{ name: source.creator, picture: source.picture }}
    />
  );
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
    [...new Set(members.map((item) => typeLabel(item.type)))].join(", "),
    `${doneCount} of ${members.length} done`,
  ];
  const meta = (
    <>
      {facts.map((fact, at) => (
        <span key={at} className="inline-flex items-center gap-x-2.5">
          {at > 0 && (
            <span
              aria-hidden="true"
              className="hidden size-[3px] shrink-0 rounded-full bg-border @min-[781px]:block"
            />
          )}
          {fact}
        </span>
      ))}
      {source && (
        <span className="inline-flex min-w-0 items-center gap-x-2.5 @max-[780px]:basis-full">
          <span
            aria-hidden="true"
            className="hidden size-[3px] shrink-0 rounded-full bg-border @min-[781px]:block"
          />
          <CopiedFrom
            label={updatable.has(id) ? "Created by" : "Copied from"}
            name={source.creator}
            picture={source.picture}
          />
        </span>
      )}
    </>
  );

  return (
    <div className="@container flex flex-col gap-3">
      <header
        className={cn(
          "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-[18px] gap-y-3 @max-[480px]:gap-x-3.5",
          // A group from a creator has more buttons: below a tablet they drop under the text.
          source && "@max-[780px]:grid-cols-[auto_minmax(0,1fr)]",
        )}
      >
        <CoverStack
          items={members}
          edgeClassName="@max-[480px]:pl-0 @min-[481px]:pl-1"
          className="h-[52px] w-9 rounded-[12px] @min-[481px]:h-[76px] @min-[481px]:w-14 [&:not(:first-child)]:-ml-[30px] @min-[481px]:[&:not(:first-child)]:-ml-[39px]"
        />
        {/* On a phone the name goes under the covers and buttons, the full width. */}
        <div data-tour="group-name" className="flex min-w-0 flex-col">
          <p className="text-[11.5px] leading-3 font-bold tracking-[0.05em] text-muted uppercase">
            {updatable.has(id) ? "Shared group" : "Group"}
          </p>
          <EditableTitle
            name={name}
            label={`Rename ${name} group`}
            onSave={rename}
            className="text-[21px] leading-tight font-bold tracking-tight [overflow-wrap:anywhere] @min-[481px]:text-[22px] @min-[900px]:text-[26px]"
            pencilOnDoubleTap
            pencilClassName="@max-[480px]:-my-1 @max-[480px]:size-6 @max-[480px]:[&_svg]:size-3.5"
          />
          <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] leading-4 text-secondary @max-[780px]:gap-x-3.5 @min-[481px]:text-[13.5px] @min-[481px]:text-muted">
            {meta}
          </p>
        </div>
        <div
          className={cn(
            "flex items-center gap-2",
            source &&
              "@max-[780px]:col-start-2 @max-[780px]:row-start-2 @max-[480px]:col-span-2 @max-[480px]:col-start-1 @max-[480px]:justify-self-start",
          )}
        >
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
                  label: ranked ? "Hide rank numbers" : "Show rank numbers",
                  onSelect: () => setGroupRanked(id, !ranked),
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
