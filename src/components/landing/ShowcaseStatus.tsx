import { StatusMark } from "@/components/ui/StatusMark";
import type { TrendingTitle } from "@/lib/landingData";
import { cn } from "@/lib/cn";
import { progressWords, unitName } from "@/lib/entries";

type Status = "done" | "watching" | "new";

// Examples that vary from slide to slide.
const PATTERN: Status[] = [
  "done",
  "new",
  "watching",
  "watching",
  "done",
  "new",
];

function statusFor(item: TrendingTitle, index: number): Status {
  // Nothing that isn't out yet can be shown as watched.
  if (!item.released) return "new";
  const status = PATTERN[index % PATTERN.length];
  // Only a title with a stopping point can be part-way through; a film is
  // watched or not.
  return status === "watching" && !item.place ? "done" : status;
}

function wording(status: Status, { type, place }: TrendingTitle) {
  const { done, resume } = progressWords(type);
  if (status === "new") return [`Not yet ${done}`, "Saved for later"];
  if (status === "watching" && place) {
    const left = `${place.unwatched} ${unitName(type, place.unwatched)}`;
    return [`${resume} ${place.next}`, `${left} un${done}`];
  }
  const Done = done.charAt(0).toUpperCase() + done.slice(1);
  return [Done, type === "movie" ? "Done" : "All caught up"];
}

/** An example of how the app marks a title, in its own style. */
export function ShowcaseStatus({
  item,
  index,
}: {
  item: TrendingTitle;
  index: number;
}) {
  const status = statusFor(item, index);
  const [label, detail] = wording(status, item);

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-md border p-3",
        status === "done" && "border-done-border bg-done",
        status === "watching" && "border-transparent bg-accent-soft",
        status === "new" && "border-border",
      )}
    >
      <StatusMark status={status === "watching" ? "progress" : status} />
      <span className="min-w-0">
        <span className="line-clamp-3 text-caption font-medium break-words lg:text-body">
          {label}
        </span>
        <span className="block text-caption text-secondary">{detail}</span>
      </span>
    </div>
  );
}
