import { useCallback, useState } from "react";

/**
 * Which items have been on screen. Give each element the ref and a `data-id`.
 */
export function useSeen() {
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set());
  const see = useCallback((element: HTMLElement | null) => {
    const id = element?.dataset.id;
    if (!element || !id) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen((known) => (known.has(id) ? known : new Set(known).add(id)));
      observer.disconnect();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [seen, see] as const;
}
