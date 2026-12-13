import { SharedDate } from "@/components/share/SharedDate";
import { cn } from "@/lib/cn";

/** Up to two capital letters: the first of the first two words. */
export function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0] ?? "")
    .join("")
    .toUpperCase();
}

/**
 * Who shared a group, as a pill under its title: their picture, or their
 * initials on the accent, or a "?" for someone who can't be found. It isn't a
 * link: there is no page of theirs to go to.
 */
export function CreatorPill({
  sharer,
  at,
  you = false,
  label = "Shared by",
  className,
}: {
  sharer: { name: string; picture?: { src: string } };
  /** When it was shared, shown after the pill. */
  at?: number;
  /** The viewer's own: says "You shared this group" in place of the name. */
  you?: boolean;
  /** The words before the name. */
  label?: string;
  className?: string;
}) {
  const name = sharer.name.trim();
  const unknown = !name && !you;
  return (
    <div
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1",
        className,
      )}
    >
      <span className="inline-flex h-8 max-w-full min-w-0 items-center gap-2 rounded-full bg-surface pr-3 pl-1 shadow-[0_0_0_1px_var(--border)]">
        {sharer.picture && !unknown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={sharer.picture.src}
            alt=""
            aria-hidden="true"
            className="size-6 shrink-0 rounded-full bg-hover object-cover ring-2 ring-surface"
          />
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ring-2 ring-surface",
              unknown
                ? "bg-selected text-secondary"
                : "bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] text-on-accent",
            )}
          >
            {unknown ? "?" : initialsOf(name) || "?"}
          </span>
        )}
        {you ? (
          <span className="min-w-0 truncate text-[13.5px] font-semibold text-primary">
            You shared this group
          </span>
        ) : (
          <>
            <span className="text-[12.5px] whitespace-nowrap text-muted">
              {label}
            </span>
            <span className="min-w-0 truncate text-[13.5px] font-semibold text-primary">
              {unknown ? "Unknown user" : name}
            </span>
          </>
        )}
      </span>
      {at !== undefined && (
        <span className="flex items-center gap-2.5 pl-1 text-[13px] text-muted sm:pl-0">
          <span
            aria-hidden="true"
            className="hidden size-1 shrink-0 rounded-full bg-border sm:block"
          />
          <SharedDate at={at} />
        </span>
      )}
    </div>
  );
}
