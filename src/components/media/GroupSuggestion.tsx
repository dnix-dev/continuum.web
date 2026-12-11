import { useId } from "react";
import { Poster } from "@/components/media/Poster";
import { Button } from "@/components/ui/Button";
import { LayersIcon, LinkIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { Suggestion } from "@/lib/group";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaItem } from "@/types/media";

const BUTTON =
  "h-10 min-h-0 flex-1 rounded-[12px] px-[18px] text-[14.5px] font-semibold focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:flex-none max-[1024px]:h-8 max-[1024px]:px-3.5 max-[1024px]:text-[13px]";

/** Two small posters, one behind the other, with a link between them. */
function Deck({ item, other }: { item: MediaItem; other?: MediaItem }) {
  const poster = "absolute top-0.5 h-[46px] w-8 rounded-lg ring-2 ring-surface";
  return (
    <span
      aria-hidden="true"
      className="relative block h-[50px] w-[52px] shrink-0"
    >
      <span
        className={cn(
          poster,
          "left-0 -rotate-[8deg] overflow-hidden bg-accent-soft shadow-sm",
        )}
      >
        {other && (
          <Poster
            id={other.id}
            title={other.title}
            src={other.posterUrl}
            className="aspect-auto size-full rounded-none"
          />
        )}
      </span>
      <span
        className={cn(
          poster,
          "left-[18px] rotate-[5deg] overflow-hidden shadow-sm",
        )}
      >
        <Poster
          id={item.id}
          title={item.title}
          src={item.posterUrl}
          className="aspect-auto size-full rounded-none"
        />
      </span>
      <span className="absolute top-[14px] left-[15px] z-10 flex size-[22px] items-center justify-center rounded-full bg-surface text-accent ring-1 ring-accent/25 [&_svg]:size-[13px]">
        <LinkIcon />
      </span>
    </span>
  );
}

/**
 * The offer at the top of a title's page to group it with another of the same
 * name. Collapses when it is answered; the page handles that.
 */
export function GroupSuggestion({
  item,
  suggestion,
  onAccept,
  onDismiss,
  busy = false,
  leaving = false,
}: {
  /** The title whose page this is. */
  item: MediaItem;
  suggestion: Suggestion;
  onAccept: () => void;
  onDismiss: () => void;
  /** While the grouping is in progress: a spinner, and Not now is off. */
  busy?: boolean;
  /** Collapsing away after an answer. */
  leaving?: boolean;
}) {
  const helpId = useId();
  const other = suggestion.kind === "item" ? suggestion.item : undefined;
  const name =
    suggestion.kind === "item" ? suggestion.item.title : suggestion.name;
  const accept = suggestion.kind === "group" ? "Add" : "Group";

  return (
    // Collapses by animating its row from 1fr to 0fr.
    <div
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-[160ms] ease-(--ease) motion-reduce:transition-none",
        leaving ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <section
          role="region"
          aria-label="Group suggestion"
          aria-describedby={helpId}
          className="flex flex-wrap items-center gap-x-3.5 gap-y-3 rounded-[20px] border border-accent/25 bg-accent-soft p-3 min-[720px]:flex-nowrap min-[720px]:py-3 min-[720px]:pr-3 min-[720px]:pl-3.5"
        >
          <Deck item={item} other={other} />
          <div className="min-w-0 flex-[1_1_170px]">
            <p className="text-[15px] leading-[1.3] font-bold min-[720px]:text-[15.5px]">
              {other ? "Group with your" : "Add to your"} “{name}”{" "}
              {other ? (
                <em className="text-accent-hover not-italic">
                  {typeLabel(other.type).toLowerCase()}
                </em>
              ) : (
                "group"
              )}
              ?
            </p>
            <p
              id={helpId}
              className="mt-0.5 text-[13px] text-secondary min-[720px]:text-[13.5px]"
            >
              {other
                ? "Same story, different format. Keep both in one group."
                : "It has the same name. Keep them together."}
            </p>
          </div>
          <div className="flex w-full gap-2 min-[720px]:w-auto min-[720px]:flex-none">
            <Button
              variant="secondary"
              className={BUTTON}
              disabled={busy || leaving}
              aria-label="Dismiss group suggestion"
              onClick={onDismiss}
            >
              Not now
            </Button>
            <Button
              className={cn(BUTTON, busy && "opacity-85")}
              aria-busy={busy}
              aria-label={`${accept === "Add" ? "Add to" : "Group with"} ${name}`}
              disabled={leaving}
              onClick={onAccept}
            >
              {busy ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-[2.5px] border-on-accent/40 border-t-on-accent motion-reduce:animate-none"
                  />
                  {accept === "Add" ? "Adding…" : "Grouping…"}
                </>
              ) : (
                <>
                  <span className="[&_svg]:size-[17px] max-[1024px]:[&_svg]:size-4">
                    <LayersIcon />
                  </span>
                  {accept}
                </>
              )}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
