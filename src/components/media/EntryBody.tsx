"use client";

import type { ReactNode } from "react";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { isMovieType } from "@/lib/entries";
import { useEntryEditing } from "./EntryEditing";
import { EntryGrid } from "./EntryGrid";
import { EntryRows, type EntriesProps } from "./EntryRows";
import { useEntriesView } from "./useEntriesView";
import { useUnmarkConfirm } from "./useUnmarkConfirm";

/** The entries of a list, season or range, as rows or as a grid of numbers. */
export function EntryBody(
  props: EntriesProps & { scope: EntriesProps["entries"] },
) {
  const editing = useEntryEditing();
  const [view] = useEntriesView(editing?.all.length ?? props.scope.length);
  const [films] = useLayoutChoice("collection");
  const { toggle, dialog } = useUnmarkConfirm(
    props.type,
    props.scope,
    props.onToggle,
  );
  const shared = { ...props, onToggle: toggle };

  let body: ReactNode;
  if (props.type === "collection") {
    // A collection's films are cards: a list, or a grid when chosen.
    body = <EntryRows {...shared} tiles={films === "grid"} />;
  } else if (view === "grid" && !isMovieType(props.type)) {
    // Films are named, not numbered, so they stay a list.
    body = <EntryGrid {...shared} />;
  } else {
    body = <EntryRows {...shared} />;
  }
  return (
    <>
      {body}
      {dialog}
    </>
  );
}
