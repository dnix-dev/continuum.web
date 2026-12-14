"use client";

import { useLibrary } from "@/context/LibraryProvider";
import { useTourOnce } from "./useTourOnce";

/**
 * A group tour the first time a group of that kind is opened: one for a group
 * you made (sharing it), one for a group copied from someone (keeping it in
 * sync, or unlinking it).
 */
export function GroupTour({ id }: { id: string }) {
  const { follows, updatable, relinkable } = useLibrary();
  const imported =
    Boolean(follows[id]) || updatable.has(id) || relinkable.has(id);
  useTourOnce(
    imported ? "imported" : "group",
    900,
    (tours) => tours.startGroupTour(imported),
    { again: imported },
  );
  return null;
}
