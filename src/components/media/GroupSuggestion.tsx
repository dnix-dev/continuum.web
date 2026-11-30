import { Button } from "@/components/ui/Button";
import type { Suggestion } from "@/lib/group";
import { typeLabel } from "@/lib/mediaTypes";

export function GroupSuggestion({
  suggestion,
  onAccept,
  onDismiss,
}: {
  suggestion: Suggestion;
  onAccept: () => void;
  onDismiss: () => void;
}) {
  return (
    <section
      aria-label="Group suggestion"
      className="flex flex-wrap items-center gap-3 rounded-lg bg-accent-soft p-4"
    >
      <p className="min-w-48 flex-1">
        {suggestion.kind === "group"
          ? `Add to your “${suggestion.name}” group?`
          : `Group with your “${suggestion.item.title}” ${typeLabel(suggestion.item.type).toLowerCase()}?`}
      </p>
      <div className="ml-auto flex gap-2">
        <Button variant="secondary" onClick={onDismiss}>
          Not now
        </Button>
        <Button onClick={onAccept}>
          {suggestion.kind === "group" ? "Add" : "Group"}
        </Button>
      </div>
    </section>
  );
}
