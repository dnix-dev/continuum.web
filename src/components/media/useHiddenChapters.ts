import { useEffect, useState } from "react";
import { useLibrary } from "@/context/LibraryProvider";
import type { MediaItem } from "@/types/media";

/** How long the strip stays once the chapters are back. */
const LINGER_MS = 10_000;

/**
 * The chapters a total set too low hides. Showing them lifts that total for
 * good; hiding them again only takes them off this screen.
 */
export function useHiddenChapters(item: MediaItem, capped: number) {
  const { showAllChapters } = useLibrary();
  // What was listed before they were shown, and how many came.
  const [lifted, setLifted] = useState<{
    before: Set<string>;
    hidden: number;
  }>();
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [gone, setGone] = useState(false);

  // Counted from when they arrive; hiding them again stops the count.
  useEffect(() => {
    if (!expanded || busy) return;
    const timer = window.setTimeout(() => setGone(true), LINGER_MS);
    return () => window.clearTimeout(timer);
  }, [expanded, busy]);

  const toggle = async () => {
    if (lifted) return setExpanded(!expanded);
    setLifted({
      before: new Set(item.entries.map((entry) => entry.id)),
      hidden: capped,
    });
    setExpanded(true);
    setBusy(true);
    await showAllChapters(item.id);
    setBusy(false);
  };

  const entries =
    lifted && !expanded
      ? // Ones you added yourself stay.
        item.entries.filter(
          (entry) => lifted.before.has(entry.id) || !entry.fromSource,
        )
      : item.entries;
  const hidden = lifted?.hidden ?? capped;

  return {
    /** The list as it is to be shown. */
    entries,
    strip:
      hidden && !gone
        ? {
            shown: lifted?.before.size ?? item.entries.length,
            hidden,
            expanded,
            busy,
            onToggle: () => void toggle(),
            onClose: () => setGone(true),
          }
        : undefined,
  };
}
