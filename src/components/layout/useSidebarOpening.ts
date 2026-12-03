import { useEffect, useRef, useState } from "react";

// The rail opens once the pointer has stayed on it a moment (so brushing past
// on the way to the page's edge doesn't), and shuts a little after it leaves,
// long enough to cross a gap to the toggle button.
const OPEN_AFTER_MS = 150;
const CLOSE_AFTER_MS = 250;

/** Why the desktop sidebar is open for now, when it isn't kept open. */
export function useSidebarOpening() {
  const [hovered, setHovered] = useState(false);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const opening = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(
    () => () => {
      clearTimeout(closing.current);
      clearTimeout(opening.current);
    },
    [],
  );

  const keep = () => clearTimeout(closing.current);

  return {
    opened: hovered,
    /** The pointer is on the rail: open after a moment of staying. */
    enter: () => {
      keep();
      if (hovered) return;
      clearTimeout(opening.current);
      opening.current = setTimeout(() => setHovered(true), OPEN_AFTER_MS);
    },
    /** Open at once, for keyboard focus arriving. */
    openNow: () => {
      keep();
      clearTimeout(opening.current);
      setHovered(true);
    },
    /** Stops a pending close, without opening a closed sidebar. */
    keep,
    /** Shuts it now, whatever the mouse is on. It opens again on re-entering the sidebar. */
    close: () => {
      keep();
      clearTimeout(opening.current);
      setHovered(false);
    },
    /** The pointer left: cancel a pending open, and shut after a moment. */
    leave: () => {
      clearTimeout(opening.current);
      keep();
      closing.current = setTimeout(() => setHovered(false), CLOSE_AFTER_MS);
    },
  };
}

export type SidebarOpening = ReturnType<typeof useSidebarOpening>;
