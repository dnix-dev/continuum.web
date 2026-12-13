import { LinkIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { SERVICES, sourceLabel, type ItemSource } from "@/lib/sources";
import { ServiceLogo } from "./ServiceLogo";

/** The mark for a source: a service's logo, or a link icon for your own. */
function Mark({ source, size }: { source: ItemSource; size: 20 }) {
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

// The logo alone, no pill behind it: 20px, and 16px on a phone.
const CHIP =
  "inline-flex shrink-0 rounded-[6px] outline-none transition-opacity duration-(--dur-fast) ease-(--ease) hover:opacity-80 focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none max-[719.98px]:rounded-[5px] max-[719.98px]:[&>span]:size-4 max-[719.98px]:[&>span]:rounded-[5px]";

/**
 * Where it is watched or read, on the title page: the mark alone, its name a tooltip. With a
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
  const mark = <Mark source={source} size={20} />;
  return source.url ? (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label}, opens in a new tab`}
      title={label}
      className={CHIP}
    >
      {mark}
    </a>
  ) : (
    <button
      type="button"
      onClick={onEdit}
      aria-label={`${label}, change`}
      title={label}
      className={CHIP}
    >
      {mark}
    </button>
  );
}
