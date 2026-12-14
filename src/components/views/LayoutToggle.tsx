"use client";

import { ViewToggle } from "@/components/ui/view-toggle";
import { useLayoutChoice, type LayoutKey } from "./useLibraryLayout";

/** The list / grid switch for a page, with the page's own saved choice. */
export function LayoutToggle({
  name = "library",
  className,
}: {
  name?: LayoutKey;
  className?: string;
}) {
  const [layout, setLayout] = useLayoutChoice(name);
  return (
    <ViewToggle
      value={layout}
      onValueChange={setLayout}
      className={className}
    />
  );
}
