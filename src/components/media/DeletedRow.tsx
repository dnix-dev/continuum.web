import { Button } from "@/components/ui/Button";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";
import type { DeletedEpisode } from "@/lib/episodeCheck";

/** One deleted entry, named once, with the button that brings it back. */
export function DeletedRow({
  noun,
  entry: { season, number, title },
  busy,
  onRestore,
}: {
  noun: string;
  entry: DeletedEpisode;
  busy: boolean;
  onRestore: () => void;
}) {
  const word = `${noun[0].toUpperCase()}${noun.slice(1)}`;
  const name = season
    ? `S${season} · E${number}`
    : number !== undefined
      ? `${word} ${number}`
      : title;
  // A title that only repeats the number isn't said twice.
  const own = title && title !== name && title !== `${word} ${number}`;

  return (
    <li className="flex h-[52px] items-center gap-3 border-b border-(--ending-divider) pr-2 pl-3 last:border-b-0">
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] font-semibold text-primary">
          <Marquee>{name}</Marquee>
        </span>
        {own && (
          <span className="block text-xs text-(--ending-text)">
            <Marquee>{title}</Marquee>
          </span>
        )}
      </span>
      <Button
        variant="soft"
        aria-disabled={busy || undefined}
        aria-label={`Restore ${season ? name : `${noun} ${number ?? title}`}`}
        onClick={onRestore}
        className={cn(
          "min-h-9 shrink-0 rounded-[11px] px-3.5 text-[13px] font-semibold outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:min-h-10",
          busy && "opacity-50",
        )}
      >
        Restore
      </Button>
    </li>
  );
}
