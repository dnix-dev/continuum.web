import { Poster } from "@/components/media/Poster";
import { Button } from "@/components/ui/Button";
import { typeLabel } from "@/lib/mediaTypes";
import type { SearchResult } from "@/types/media";

export function ResultCard({
  result,
  added,
  adding,
  busy,
  onAdd,
}: {
  result: SearchResult;
  added: boolean;
  adding: boolean;
  /** Another title is being added. */
  busy: boolean;
  onAdd: () => void;
}) {
  return (
    <article className="flex items-center gap-3 rounded-lg bg-surface p-3 shadow-sm">
      <Poster id={result.id} title={result.title} className="w-12" />
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold">{result.title}</h2>
        <p className="text-caption text-secondary">
          {typeLabel(result.type)} · {result.year}
        </p>
      </div>
      <Button
        variant={added ? "secondary" : "primary"}
        disabled={added || busy}
        aria-label={`${added ? "Added" : "Add"}: ${result.title}`}
        onClick={onAdd}
      >
        {added ? "Added" : adding ? "Adding…" : "Add"}
      </Button>
    </article>
  );
}
