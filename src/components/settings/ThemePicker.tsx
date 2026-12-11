"use client";

import { MonitorIcon, MoonIcon, SunIcon } from "@/components/ui/icons";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useTheme } from "@/context/ThemeProvider";
import { MODES } from "@/lib/theme";

const ICONS = {
  light: <SunIcon />,
  dark: <MoonIcon />,
  system: <MonitorIcon />,
};

const OPTIONS = MODES.map((value) => ({
  value,
  label: (
    <span className="flex items-center gap-2 [&_svg]:size-4">
      {ICONS[value]}
      {value.charAt(0).toUpperCase() + value.slice(1)}
    </span>
  ),
}));

export function ThemePicker() {
  const { mode, setMode } = useTheme();

  return (
    <fieldset>
      <legend className="mb-2.5 text-xs font-bold tracking-[0.05em] text-muted uppercase">
        Theme
      </legend>
      <SegmentedControl
        name="mode"
        options={OPTIONS}
        value={mode}
        onChange={setMode}
        className="w-fit auto-cols-auto max-lg:w-full max-lg:auto-cols-fr"
        itemClassName="min-h-10 px-[18px] text-sm font-semibold max-lg:min-h-8 max-lg:px-2 max-lg:text-[13px] max-lg:[&_svg]:size-3.5"
      />
    </fieldset>
  );
}
