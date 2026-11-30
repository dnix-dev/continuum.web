import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { StatusMark } from "@/components/ui/StatusMark";
import { progressWords } from "@/lib/entries";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import type { MediaItem } from "@/types/media";
import { Poster } from "./Poster";
import { SourceLink } from "./SourceLink";

export function MediaHeader({
  item,
  menu,
}: {
  item: MediaItem;
  menu?: ReactNode;
}) {
  const watched = item.entries.filter((entry) => entry.watched).length;

  return (
    <header className="flex items-center gap-4">
      <Poster
        id={item.id}
        title={item.title}
        src={item.posterUrl}
        className="w-20 rounded-md"
      />
      <div className="min-w-0 flex-1">
        <h1 className="text-large-title font-semibold text-balance">
          {item.title}
        </h1>
        <p className="text-secondary">
          {typeLabel(item.type)}
          {item.year && ` · ${item.year}`}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge className="gap-1.5 pl-1">
            <StatusMark status={statusOf(item.entries)} size="sm" />
            {watched} of {item.entries.length} {progressWords(item.type).done}
          </Badge>
          {item.tag && <Badge>{item.tag}</Badge>}
          {item.custom && <Badge>Added by you</Badge>}
        </div>
        <SourceLink sourceId={item.sourceId} />
      </div>
      {menu && <div className="self-start">{menu}</div>}
    </header>
  );
}
