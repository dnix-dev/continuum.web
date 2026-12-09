import { SharedDate } from "@/components/share/SharedDate";

/** Whose group it is: their picture (or initial) and name. */
export function SharerLine({
  label,
  sharer,
  at,
  you = false,
}: {
  /** The words before the name, e.g. "Shared by". */
  label: string;
  sharer: { name: string; picture?: { src: string } };
  /** When it was shared, shown after the name. */
  at?: number;
  /** The viewer's own: says "You" in place of the label and the name. */
  you?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-[9px] text-[13.5px] text-muted">
      {sharer.picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={sharer.picture.src}
          alt=""
          className="size-7 shrink-0 rounded-full bg-hover object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-(--cover-glow) text-[12px] font-bold text-accent-hover"
        >
          {sharer.name.charAt(0).toUpperCase()}
        </span>
      )}
      <span className="truncate">
        {you ? (
          <b className="font-semibold text-primary">You shared this group</b>
        ) : (
          <>
            {label} <b className="font-semibold text-primary">{sharer.name}</b>
          </>
        )}
      </span>
      {at !== undefined && (
        <>
          <span
            aria-hidden="true"
            className="size-1 shrink-0 rounded-full bg-border"
          />
          <span className="shrink-0">
            <SharedDate at={at} />
          </span>
        </>
      )}
    </div>
  );
}
