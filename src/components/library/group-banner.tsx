import { CoverStack } from "./cover-stack";
import { ChevronIcon } from "@/components/ui/icons";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import type { MediaItem } from "@/types/media";
import { Marquee } from "@/components/ui/Marquee";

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

  return (
    <section
      aria-label={`Group ${name}`}
      className="mb-[22px] flex flex-wrap items-center gap-3 rounded-[20px] border border-border bg-surface py-3.5 pr-3.5 pl-4 shadow-sm sm:flex-nowrap sm:gap-4"
    >
      <div className="flex min-w-0 flex-1 items-center gap-4 max-sm:basis-full">
        <CoverStack
          items={items}
          className="h-[50px] w-9 rounded-[10px] border-surface sm:h-[60px] sm:w-11 [&:not(:first-child)]:-ml-[27px] sm:[&:not(:first-child)]:-ml-[31px]"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-bold tracking-[0.05em] text-muted uppercase">
            Group
          </p>
          <h2
            title={name}
            className="mt-0.5 min-w-0 text-base font-bold text-primary sm:text-base"
          >
            <Marquee>{name}</Marquee>
          </h2>
          <p className="min-w-0 text-[13px] text-secondary">
            <Marquee>
              {items.length} {items.length === 1 ? "title" : "titles"} ·{" "}
              {types.join(", ")} · {done} of {items.length} done
            </Marquee>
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
