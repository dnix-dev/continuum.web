import { initialsOf } from "@/components/share/CreatorPill";
import { CopyIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * Whose group this was copied from, as one more item in the group's meta
 * line: a copy icon, the label, their picture (or initials on the accent) and
 * their name. Not a link: there is no page of theirs to go to.
 */
export function CopiedFrom({
  label,
  name,
  picture,
  stacked = false,
}: {
  /** "Created by" while it follows them, "Copied from" once unlinked. */
  label: string;
  name: string;
  picture?: { src: string };
  /** Their picture on the left, the label above their name beside it. */
  stacked?: boolean;
}) {
  const trimmed = name.trim();
  const unknown = !trimmed;
  const size = stacked ? "size-7" : "size-5";
  const avatar = picture ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={picture.src}
      alt=""
      aria-hidden="true"
      className={cn(size, "shrink-0 rounded-full bg-hover object-cover")}
    />
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        size,
        "flex shrink-0 items-center justify-center rounded-full font-bold",
        stacked ? "text-[10px]" : "text-[9px]",
        unknown
          ? "bg-selected text-secondary"
          : "bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] text-on-accent",
      )}
    >
      {unknown ? "?" : initialsOf(trimmed) || "?"}
    </span>
  );
  const icon = (
    <span aria-hidden="true" className="flex text-muted/70 [&_svg]:size-3.5">
      <CopyIcon />
    </span>
  );
  const person = (
    <span className="min-w-0 truncate font-semibold text-primary">
      {unknown ? "Unknown user" : trimmed}
    </span>
  );

  if (stacked) {
    return (
      <span className="inline-flex max-w-full min-w-0 items-center gap-1.5 text-[12px] leading-tight text-muted">
        {avatar}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="inline-flex min-w-0 items-center gap-1 [&_svg]:size-3">
            {icon}
            <span className="min-w-0">{label}</span>
          </span>
          {person}
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex max-w-full min-w-0 items-center gap-1.5 text-[13px] text-muted">
      {icon}
      <span className="whitespace-nowrap">{label}</span>
      {avatar}
      {person}
    </span>
  );
}
