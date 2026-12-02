"use client";

import { GridIcon, ListIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { useLayoutChoice, type LayoutKey } from "./useLibraryLayout";

/** The grid and list buttons, shared by every page that lists titles. */
export function LayoutToggle({ name = "library" }: { name?: LayoutKey }) {
  const [layout, setLayout] = useLayoutChoice(name);
  return (
    <div role="group" aria-label="Layout" className="flex gap-1">
      {(
        [
          { value: "list", label: "List view", icon: <ListIcon /> },
          { value: "grid", label: "Grid view", icon: <GridIcon /> },
        ] as const
      ).map(({ value, label, icon }) => (
        <IconButton
          key={value}
          label={label}
          aria-pressed={layout === value}
          className="aria-pressed:bg-accent-soft aria-pressed:text-accent"
          onClick={() => setLayout(value)}
        >
          {icon}
        </IconButton>
      ))}
    </div>
  );
}
