"use client";

import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { isMovieType } from "@/lib/entries";
import { useEntryEditing } from "./EntryEditing";
import { EntryGrid } from "./EntryGrid";
import { EntryRows, type EntriesProps } from "./EntryRows";
import { useEntriesView } from "./useEntriesView";

/** The entries of a list, season or range, as rows or as a grid of numbers. */
export function EntryBody(
  props: EntriesProps & { scope: EntriesProps["entries"] },
) {
  const editing = useEntryEditing();
  const [view] = useEntriesView(editing?.all.length ?? props.scope.length);
  const [films] = useLayoutChoice("collection");
  // A collection's films are cards: a list, or a grid when chosen.
  if (props.type === "collection") {
    return <EntryRows {...props} tiles={films === "grid"} />;
  }
  // Films are named, not numbered, so they stay a list.
  if (view === "grid" && !isMovieType(props.type)) {
    return <EntryGrid {...props} />;
  }
  return <EntryRows {...props} />;
}
