"use client";

import { useEffect, useState } from "react";

// The tiles of TitleGrid and GroupGrid: at least this wide, with this gap.
const TILE_MIN = 150;
const TILE_GAP = 18;

/** How many tiles the auto-fill grid puts in a row of this width. */
export function gridColumns(width: number) {
  return Math.max(1, Math.floor((width + TILE_GAP) / (TILE_MIN + TILE_GAP)));
}

/** How many tile columns fit in the element as it is laid out now. */
export function useGridColumns(element: HTMLElement | null) {
  const [columns, setColumns] = useState(1);
  useEffect(() => {
    if (!element) return;
    const update = () => setColumns(gridColumns(element.clientWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return columns;
}

/**
 * A page size rounded up to whole rows, so the last row of a page is never
 * short. The chosen size is the least a page shows.
 */
export function wholeRows(size: number, columns: number) {
  return Math.ceil(size / columns) * columns;
}
