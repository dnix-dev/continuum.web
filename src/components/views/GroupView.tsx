"use client";

import { useState } from "react";
import { AddToGroup } from "@/components/group/AddToGroup";
import { GroupHeader } from "@/components/group/GroupHeader";
import { GroupTitleCard } from "@/components/group/GroupTitleCard";
import { useQuickMark } from "@/components/group/useQuickMark";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { NoticeToast } from "@/components/ui/toast/NoticeToast";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { ACTIONS, typeInfo } from "@/lib/mediaTypes";
import { groupMembers } from "@/lib/group";

export function GroupView({ id }: { id: string }) {
  const { library, groups, removeFromGroup, removeItems } = useLibrary();
  const { showView } = useView();
  const { show } = useToast();
  const quick = useQuickMark();
  // Selecting titles to take out of the group, from the header's menu.
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const members = groupMembers(library, id);
  if (!members.length) return null;
  const name = groups[id];

  // Titles you watch first, then those you read, as in one list.
  const ordered = Object.keys(ACTIONS).flatMap((action) =>
    members.filter((item) => typeInfo(item.type).action === action),
  );

  const toggle = (itemId: string) =>
    setPicked((current) => {
      const next = new Set(current);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });

  const stopSelecting = () => {
    setSelecting(false);
    setPicked(new Set());
  };

  const remove = () => {
    const ids = [...picked];
    ids.forEach((itemId) => removeFromGroup(itemId));
    setConfirming(false);
    show({
      variant: "success",
      title: "Removed from group",
      description: `${ids.length} ${ids.length === 1 ? "title" : "titles"} from ${name}`,
    });
    // Every title gone means the group is gone too.
    if (ids.length === members.length) {
      showView({ name: "home" });
    } else {
      stopSelecting();
    }
  };

  // Deleting takes the titles out of the library altogether: progress and notes go.
  const deleteTitles = () => {
    const ids = [...picked];
    removeItems(ids);
    setDeleting(false);
    show({
      variant: "success",
      title: "Deleted from library",
      description: `${ids.length} ${ids.length === 1 ? "title" : "titles"}`,
    });
    if (ids.length === members.length) {
      showView({ name: "home" });
    } else {
      stopSelecting();
    }
  };

  const count = picked.size;
  const everyone = count === members.length;

  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-7">
      <GroupHeader
        id={id}
        name={name}
        members={members}
        selecting={selecting}
        onToggleSelecting={() =>
          selecting ? stopSelecting() : setSelecting(true)
        }
      />
      {selecting && (
        <div
          role="region"
          aria-label="Selected titles"
          className="flex flex-wrap items-center justify-between gap-3 py-3"
        >
          <p className="pl-1 text-sm font-semibold text-primary">
            {count} selected
            {everyone && (
              <span className="font-medium text-secondary">
                {" "}
                · deleting them deletes the group too, so keep one title
              </span>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {!everyone && (
              <Button
                variant="soft"
                className="min-h-10 px-3.5 text-sm"
                onClick={() =>
                  setPicked(new Set(members.map((item) => item.id)))
                }
              >
                Select all
              </Button>
            )}
            <Button
              variant="soft"
              className="min-h-10 px-3.5 text-sm"
              onClick={stopSelecting}
            >
              Cancel
            </Button>
            <Button
              className="min-h-10 px-3.5 text-sm"
              disabled={!count}
              onClick={() => setConfirming(true)}
            >
              Remove from group
            </Button>
            <Button
              variant="danger"
              className="min-h-10 px-3.5 text-sm"
              disabled={!count}
              onClick={() => setDeleting(true)}
            >
              Delete titles
            </Button>
          </div>
        </div>
      )}
      <ul
        aria-label={`Titles in ${name}`}
        className="grid items-stretch gap-3.5 min-[720px]:grid-cols-2 min-[720px]:gap-5"
      >
        {ordered.map((item) => (
          <li key={item.id} className="min-w-0">
            <GroupTitleCard
              item={item}
              onOpen={() => showView({ name: "media", id: item.id })}
              onMarkNext={(entry) => quick.mark(item, entry)}
              selection={
                selecting
                  ? {
                      checked: picked.has(item.id),
                      onToggle: () => toggle(item.id),
                    }
                  : undefined
              }
            />
          </li>
        ))}
        {!selecting && <AddToGroup groupId={id} name={name} />}
      </ul>
      {confirming && (
        <ConfirmDialog
          title={`Remove ${count === 1 ? "this title" : `${count} titles`} from ${name}?`}
          message="They keep their progress and notes. A group with no titles left is removed."
          confirmLabel="Remove"
          destructive={false}
          onConfirm={remove}
          onCancel={() => setConfirming(false)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${count === 1 ? "this title" : `${count} titles`} from your library?`}
          message={`Their progress and notes will be lost. This can't be undone.${everyone ? ` Every title in ${name} is picked, so the group is deleted too.` : ""}`}
          confirmLabel="Delete"
          onConfirm={deleteTitles}
          onCancel={() => setDeleting(false)}
        />
      )}
      <NoticeToast notice={quick.toast} onDismiss={quick.dismiss} />
    </div>
  );
}
