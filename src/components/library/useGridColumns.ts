"use client";

import { useEffect, useState } from "react";

// The tiles of TitleGrid: at least this wide, with this gap.
const TILE_MIN = 150;
const TILE_GAP = 18;

/** How many tiles the auto-fill grid puts in a row of this width. */
export function gridColumns(width: number, min = TILE_MIN, gap = TILE_GAP) {
  return Math.max(1, Math.floor((width + gap) / (min + gap)));
}

/** How many tile columns fit in the element as it is laid out now. */
export function useGridColumns(element: HTMLElement | null, deck = false) {
  const [columns, setColumns] = useState(1);
  useEffect(() => {
    if (!element) return;
    // The Groups deck: two across on a phone, then 160px tiles, 22px apart.
    const update = () =>
      setColumns(
        !deck
          ? gridColumns(element.clientWidth)
          : window.matchMedia("(max-width: 639.98px)").matches
            ? 2
            : gridColumns(element.clientWidth, 160, 22),
      );
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, deck]);
  return columns;
}

/**
 * A page size rounded up to whole rows, so the last row of a page is never
 * short. The chosen size is the least a page shows.
 */
export function wholeRows(size: number, columns: number) {
  return Math.ceil(size / columns) * columns;
}
