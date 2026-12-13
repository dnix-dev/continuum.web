import { initialsOf } from "@/components/share/CreatorPill";
import { CopyIcon } from "@/components/ui/icons";

/**
 * Whose group this was copied from, as one more item in the group's meta
 * line: a copy icon, the label, their picture (or initials on the accent) and
 * their name. Not a link: there is no page of theirs to go to.
 */
export function CopiedFrom({
  label,
  name,
  picture,
}: {
  /** "Created by" while it follows them, "Copied from" once unlinked. */
  label: string;
  name: string;
  picture?: { src: string };
}) {
  const trimmed = name.trim();
  const unknown = !trimmed;
  return (
    <span className="inline-flex max-w-full min-w-0 items-center gap-1.5 text-[13px] text-muted">
      <span aria-hidden="true" className="flex text-muted/70 [&_svg]:size-3.5">
        <CopyIcon />
      </span>
      <span className="whitespace-nowrap">{label}</span>
      {picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={picture.src}
          alt=""
          aria-hidden="true"
          className="size-5 shrink-0 rounded-full bg-hover object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className={
            unknown
              ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-selected text-[9px] font-bold text-secondary"
              : "flex size-5 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] text-[9px] font-bold text-on-accent"
          }
        >
          {unknown ? "?" : initialsOf(trimmed) || "?"}
        </span>
      )}
      <span className="min-w-0 truncate font-semibold text-primary">
        {unknown ? "Unknown user" : trimmed}
      </span>
    </span>
  );
}
