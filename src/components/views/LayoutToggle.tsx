"use client";

import { ViewToggle } from "@/components/ui/view-toggle";
import { useLayoutChoice, type LayoutKey } from "./useLibraryLayout";

/** The list / grid switch for a page, with the page's own saved choice. */
export function LayoutToggle({ name = "library" }: { name?: LayoutKey }) {
  const [layout, setLayout] = useLayoutChoice(name);
  return <ViewToggle value={layout} onValueChange={setLayout} />;
}
