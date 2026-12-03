"use client";

import { AddToGroup } from "@/components/group/AddToGroup";
import { GroupHeader } from "@/components/group/GroupHeader";
import { GroupTitleCard } from "@/components/group/GroupTitleCard";
import { useQuickMark } from "@/components/group/useQuickMark";
import { NoticeToast } from "@/components/ui/toast/NoticeToast";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { ACTIONS, typeInfo } from "@/lib/mediaTypes";
import { groupMembers } from "@/lib/group";

export function GroupView({ id }: { id: string }) {
  const { library, groups } = useLibrary();
  const { showView } = useView();
  const quick = useQuickMark();
  const members = groupMembers(library, id);
  if (!members.length) return null;
  const name = groups[id];

  // Titles you watch first, then those you read, as in one list.
  const ordered = Object.keys(ACTIONS).flatMap((action) =>
    members.filter((item) => typeInfo(item.type).action === action),
  );

  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-7">
      <GroupHeader id={id} name={name} members={members} />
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
            />
          </li>
        ))}
        <AddToGroup groupId={id} name={name} />
      </ul>
      <NoticeToast notice={quick.toast} onDismiss={quick.dismiss} />
    </div>
  );
}
