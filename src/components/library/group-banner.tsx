import { Poster } from "@/components/media/Poster";
import { ChevronIcon } from "@/components/ui/icons";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import type { MediaItem } from "@/types/media";

/**
 * The group the filter is on, above the results: its covers, name and a count,
 * with the one way into the group's own page. Only the button is a link, so
 * selecting the text never navigates.
 */
export function GroupBanner({
  name,
  items,
  onOpen,
}: {
  name: string;
  items: MediaItem[];
  onOpen: () => void;
}) {
  const done = items.filter((item) => statusOf(item.entries) === "done").length;
  const types = [...new Set(items.map((item) => typeLabel(item.type)))];
  const covers = items.slice(0, 3);

  return (
    <section
      aria-label={`Group ${name}`}
      className="mb-[22px] flex flex-wrap items-center gap-3 rounded-[20px] border border-border bg-surface py-3.5 pr-3.5 pl-4 shadow-sm sm:flex-nowrap sm:gap-4"
    >
      <div className="flex min-w-0 flex-1 items-center gap-4 max-sm:basis-full">
        <div aria-hidden="true" className="flex shrink-0 pl-1">
          {covers.map((item) => (
            <Poster
              key={item.id}
              id={item.id}
              title={item.title}
              src={item.posterUrl}
              className="h-[50px] w-9 rounded-[10px] border-2 border-surface text-xs shadow-md sm:h-[60px] sm:w-11 [&:not(:first-child)]:-ml-[18px] [&:not(:first-child)]:rotate-4"
            />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-bold tracking-[0.05em] text-muted uppercase">
            Group
          </p>
          <h2
            title={name}
            className="mt-0.5 truncate text-base font-bold text-primary sm:text-[17px]"
          >
            {name}
          </h2>
          <p className="truncate text-[13px] text-secondary">
            {items.length} {items.length === 1 ? "title" : "titles"} ·{" "}
            {types.join(", ")} · {done} of {items.length} done
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open group ${name}`}
        className="inline-flex h-[46px] shrink-0 items-center justify-center gap-2 rounded-[12px] bg-accent pr-4 pl-[18px] text-sm font-semibold whitespace-nowrap text-on-accent transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-accent-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:w-full sm:h-10 [&_svg]:size-4"
      >
        Open group
        <ChevronIcon />
      </button>
    </section>
  );
}
