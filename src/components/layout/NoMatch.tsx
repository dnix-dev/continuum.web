import { Button } from "@/components/ui/Button";
import { Marquee } from "@/components/ui/Marquee";

/** Shown when the library search finds nothing: carry the words over to Add. */
export function NoMatch({
  query,
  onAdd,
}: {
  query: string;
  onAdd: () => void;
}) {
  return (
    <div className="flex flex-col items-start gap-2 px-1 py-2">
      <p role="status" className="text-caption text-secondary">
        Nothing in your library matches.
      </p>
      <Button
        variant="secondary"
        className="max-w-full px-3 text-caption"
        onClick={onAdd}
      >
        <span className="min-w-0">
          <Marquee>Add “{query}”</Marquee>
        </span>
      </Button>
    </div>
  );
}
