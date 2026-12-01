"use client";

import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useTheme } from "@/context/ThemeProvider";
import { MODES } from "@/lib/theme";

const OPTIONS = MODES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export function ThemePicker() {
  const { mode, setMode } = useTheme();

  return (
    <fieldset>
      <legend className="float-left mb-2 w-full font-semibold">Theme</legend>
      <SegmentedControl
        name="mode"
        options={OPTIONS}
        value={mode}
        onChange={setMode}
        className="clear-both"
      />
    </fieldset>
  );
}
