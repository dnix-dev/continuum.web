"use client";

import { useRef, useState } from "react";
import { relinkCreator, unlinkCreator } from "@/app/app/actions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EditableTitle } from "@/components/ui/EditableTitle";
import { GroupShare } from "@/components/group/GroupShare";
import { GroupUpdates } from "@/components/group/GroupUpdates";
import { SharerLine } from "@/components/share/SharerLine";
import { BoldNames } from "@/components/ui/BoldNames";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { GroupDescription } from "@/components/group/GroupDescription";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import { CoverStack } from "@/components/library/cover-stack";
import { Marquee } from "@/components/ui/Marquee";
import { TitleMenu } from "@/components/media/TitleMenu";
import {
  BarsIcon,
  LinkIcon,
  ListIcon,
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
    lists,
    setGroupKind,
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
  const list = lists[id];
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
    <div className="mb-2.5">
      <SharerLine
        label="Created by"
        sharer={{ name: source.creator, picture: source.picture }}
      />
    </div>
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

  const summary = (
    <>
      {members.length} {members.length === 1 ? "title" : "titles"} ·{" "}
      {[...new Set(members.map((item) => typeLabel(item.type)))].join(", ")} ·{" "}
      {members.filter((item) => statusOf(item.entries) === "done").length} of{" "}
      {members.length} done
    </>
  );

  return (
    <div className="flex flex-col gap-3">
      <header className="flex flex-wrap items-center gap-x-[18px] gap-y-3 max-[720px]:items-stretch max-[720px]:gap-x-3.5">
        <CoverStack
          items={members}
          edgeClassName="max-[720px]:pl-0 min-[720px]:pl-1"
          className="h-[52px] w-9 rounded-[12px] min-[720px]:h-[76px] min-[720px]:w-14 [&:not(:first-child)]:-ml-[30px] min-[720px]:[&:not(:first-child)]:-ml-[39px]"
        />
        {/* On a phone the name goes under the covers and buttons, the full width. */}
        <div
          data-tour="group-name"
          className="flex min-w-0 flex-1 flex-col max-[720px]:justify-between"
        >
          <p className="text-[11.5px] leading-3 font-bold tracking-[0.05em] text-muted uppercase">
            {list ? "List" : "Group"}
          </p>
          <EditableTitle
            name={name}
            label={`Rename ${name} group`}
            onSave={rename}
            className="text-base leading-6 font-bold tracking-tight min-[720px]:text-[22px] min-[720px]:leading-tight min-[1128px]:text-[26px]"
            marquee
            pencilOnDoubleTap
            pencilClassName="max-[720px]:-my-1 max-[720px]:size-6 max-[720px]:[&_svg]:size-3.5"
          />
          {/* Below 720px a long summary slides; wider, it is cut short. */}
          <p className="text-[11px] leading-4 text-secondary min-[720px]:hidden">
            <Marquee>{summary}</Marquee>
          </p>
          <p className="hidden min-w-0 text-[14.5px] text-secondary min-[720px]:block">
            <Marquee>{summary}</Marquee>
          </p>
          {list && members.length > 0 && <ListProgress members={members} />}
        </div>
        <div className="ml-auto flex items-center gap-2 sm:ml-0">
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
                  icon: <ListIcon />,
                  label: list ? "Make it a group" : "Make it a list",
                  onSelect: () => setGroupKind(id, list ? "group" : "list"),
                },
                ...(list
                  ? [
                      {
                        icon: <BarsIcon />,
                        label: list.ranked
                          ? "Hide rank numbers"
                          : "Show rank numbers",
                        onSelect: () => setGroupKind(id, "list", !list.ranked),
                      },
                    ]
                  : []),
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
      <div className="my-1.5 empty:hidden min-[720px]:my-2.5">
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

/** How far through a list you are: finished titles, and a thin bar. */
function ListProgress({ members }: { members: MediaItem[] }) {
  const done = members.filter(
    (item) => statusOf(item.entries) === "done",
  ).length;
  return (
    <p
      data-tour="list-progress"
      className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-secondary"
    >
      <span
        role="progressbar"
        aria-label={`${done} of ${members.length} finished`}
        aria-valuemin={0}
        aria-valuemax={members.length}
        aria-valuenow={done}
        className="block h-1.5 w-28 overflow-hidden rounded-[3px] bg-border"
      >
        <span
          className="block h-full rounded-[3px] bg-accent"
          style={{ width: `${(done / members.length) * 100}%` }}
        />
      </span>
      <span className="whitespace-nowrap">
        <b className="text-primary">{done}</b> of {members.length} finished
      </span>
    </p>
  );
}
