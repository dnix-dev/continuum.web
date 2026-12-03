"use client";

import { AddToGroup } from "@/components/group/AddToGroup";
import { GroupHeader } from "@/components/group/GroupHeader";
import { ContinueItem } from "@/components/home/ContinueItem";
import { useQuickMark } from "@/components/group/useQuickMark";
import { NoticeToast } from "@/components/ui/toast/NoticeToast";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { ACTIONS, typeInfo, typeLabel } from "@/lib/mediaTypes";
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
      {sections.map((section) => (
        <section
          key={section.title}
          aria-label={section.title}
          className="flex flex-col gap-3"
        >
          <h2 className="text-title font-semibold">{section.title}</h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))] gap-3">
            {section.items.map((item) => (
              // The same card as on the dashboard.
              <li key={item.id} className="@container">
                <ContinueItem
                  item={item}
                  posterId={item.id}
                  title={item.title}
                  detail={[typeLabel(item.type), item.tag]
                    .filter(Boolean)
                    .join(" · ")}
                  onOpen={() => showView({ name: "media", id: item.id })}
                  onMarkNext={(entry) => quick.mark(item, entry)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AddToGroup groupId={id} />
      <NoticeToast notice={quick.toast} onDismiss={quick.dismiss} />
    </div>
  );
}
