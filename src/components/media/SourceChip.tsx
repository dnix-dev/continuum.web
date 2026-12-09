import { ExternalIcon, LinkIcon, PlusIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  SERVICES,
  sourceHeading,
  sourceLabel,
  type ItemSource,
} from "@/lib/sources";
import { ServiceLogo } from "./ServiceLogo";

/** The mark for a source: a service's logo, or a link icon for your own. */
function Mark({ source, size }: { source: ItemSource; size: 24 | 20 }) {
  const known = SERVICES.some((service) => service.key === source.key);
  return known ? (
    <ServiceLogo service={source.key} size={size} />
  ) : (
    <ServiceLogo size={size}>
      <span className="text-secondary [&_svg]:size-3">
        <LinkIcon />
      </span>
    </ServiceLogo>
  );
}

/**
 * Just the mark, for a card or a row where there is no room for words. The
 * name is its tooltip and what a screen reader says.
 */
export function SourceMark({
  source,
  className,
}: {
  source?: ItemSource;
  className?: string;
}) {
  const label = source && sourceLabel(source);
  if (!source || !label) return null;
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cn("inline-flex shrink-0", className)}
    >
      <Mark source={source} size={20} />
    </span>
  );
}

const CHIP =
  "inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-hover pr-3 pl-1 text-[12.5px] font-semibold text-secondary outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-8 min-[720px]:text-[13px]";

/**
 * Where it is watched or read, on the title page: the mark and the name. With a
 * link it opens the site in a new tab; without one it opens the editor.
 */
export function SourceChip({
  source,
  onEdit,
}: {
  source: ItemSource;
  onEdit: () => void;
}) {
  const label = sourceLabel(source);
  if (!label) return null;
  const inside = (
    <>
      <Mark source={source} size={24} />
      <span className="truncate">{label}</span>
    </>
  );
  return source.url ? (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label}, opens in a new tab`}
      className={cn(CHIP, "hover:bg-selected [&_svg]:size-3")}
    >
      {inside}
      <ExternalIcon />
    </a>
  ) : (
    <button
      type="button"
      onClick={onEdit}
      aria-label={`${label}, change`}
      className={cn(CHIP, "hover:bg-selected")}
    >
      {inside}
    </button>
  );
}

/** For a title with nothing set yet: a quiet way to add it. */
export function AddSourceChip({
  kind,
  onAdd,
}: {
  kind: "watch" | "read";
  onAdd: () => void;
}) {
  const label = sourceHeading(kind);
  return (
    <button
      type="button"
      onClick={onAdd}
      aria-label={label}
      className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-[12.5px] font-medium text-muted shadow-[inset_0_0_0_1px_var(--border)] outline-none hover:bg-hover hover:text-secondary focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-8 min-[720px]:px-2.5 min-[720px]:text-[13px] [&_svg]:size-3"
    >
      <PlusIcon />
      {/* A phone has room for the plus only. */}
      <span className="max-[720px]:sr-only">{label}</span>
    </button>
  );
}
