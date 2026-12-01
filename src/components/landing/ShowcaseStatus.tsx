import { StatusMark } from "@/components/ui/StatusMark";
import type { TrendingTitle } from "@/lib/landingData";
import { cn } from "@/lib/cn";
import { progressWords, unitName } from "@/lib/entries";
import { showcaseStatus } from "@/lib/showcaseOrder";

/** An example of how the app marks a title, in its own style. */
export function ShowcaseStatus({
  item,
  index,
}: {
  item: TrendingTitle;
  index: number;
}) {
  const status = showcaseStatus(item, index);
  const { type, place } = item;
  const { done, resume } = progressWords(type);

  // Where to pick up is the point, so it is the largest thing on the card.
  if (status === "watching" && place) {
    const left = `${place.unwatched} ${unitName(type, place.unwatched)}`;
    return (
      <div className="flex items-start gap-3 rounded-md bg-accent-soft p-3">
        <StatusMark status="progress" />
        <span className="min-w-0">
          <span className="block text-caption text-secondary">{resume}</span>
          <span className="line-clamp-3 text-title font-semibold break-words lg:text-large-title">
            {place.next}
          </span>
          <span className="mt-1 block text-caption text-secondary">
            {left} un{done}
          </span>
        </span>
      </div>
    );
  }

  const Done = done.charAt(0).toUpperCase() + done.slice(1);
  const [label, detail] =
    status === "new"
      ? [`Not yet ${done}`, "Saved for later"]
      : [Done, type === "movie" ? "Done" : "All caught up"];

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-md border p-3",
        status === "done" ? "border-done-border bg-done" : "border-border",
      )}
    >
      <StatusMark status={status === "done" ? "done" : "new"} />
      <span className="min-w-0">
        <span className="block text-body font-medium break-words">{label}</span>
        <span className="block text-caption text-secondary">{detail}</span>
      </span>
    </div>
  );
}
