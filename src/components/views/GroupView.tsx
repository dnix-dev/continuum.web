"use client";

import { AddToGroup } from "@/components/group/AddToGroup";
import { ContinueCard } from "@/components/group/ContinueCard";
import { GroupHeader } from "@/components/group/GroupHeader";
import { GroupMember } from "@/components/group/GroupMember";
import { useQuickMark } from "@/components/group/useQuickMark";
import { Button } from "@/components/ui/Button";
import { NoticeBar } from "@/components/ui/NoticeBar";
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

  const sections = Object.entries(ACTIONS)
    .map(([action, title]) => ({
      // "Complete" is a button word; as a heading it reads better as "Other".
      title: action === "complete" ? "Other" : title,
      items: members.filter((item) => typeInfo(item.type).action === action),
    }))
    .filter((section) => section.items.length);

  return (
    <div className="flex flex-col gap-6">
      <GroupHeader id={id} name={name} members={members} />
      <ContinueCard members={members} groupName={name} onMark={quick.mark} />
      {sections.map((section) => (
        <section
          key={section.title}
          aria-label={section.title}
          className="rounded-lg bg-surface p-2 shadow-sm"
        >
          <h2 className="px-2 py-2 font-semibold">{section.title}</h2>
          <ul className="flex flex-col gap-1">
            {section.items.map((item) => (
              <li key={item.id}>
                <GroupMember
                  item={item}
                  groupName={name}
                  onOpen={() => showView({ name: "media", id: item.id })}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AddToGroup groupId={id} />
      <NoticeBar
        message={quick.notice?.message}
        onDismiss={quick.dismiss}
        action={
          <Button variant="secondary" onClick={quick.undo}>
            Undo
          </Button>
        }
      />
    </div>
  );
}
