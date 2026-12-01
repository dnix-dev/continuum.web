import { useEffect, useRef, useState } from "react";

// Long enough to cross from the sidebar to its button without it shutting.
const CLOSE_AFTER_MS = 300;

/** Why the desktop sidebar is open for now, when it isn't kept open. */
export function useSidebarOpening() {
  const [hovered, setHovered] = useState(false);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(closing.current), []);

  const keep = () => clearTimeout(closing.current);

  return {
    opened: hovered,
    enter: () => {
      keep();
      setHovered(true);
    },
    /** Stops a pending close, without opening a closed sidebar. */
    keep,
    leave: () => {
      keep();
      closing.current = setTimeout(() => setHovered(false), CLOSE_AFTER_MS);
    },
  };
}

export type SidebarOpening = ReturnType<typeof useSidebarOpening>;
