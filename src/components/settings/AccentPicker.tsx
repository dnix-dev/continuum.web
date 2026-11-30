"use client";

import { CheckIcon } from "@/components/ui/icons";
import { useTheme } from "@/context/ThemeProvider";
import { ACCENTS } from "@/lib/theme";

export function AccentPicker() {
  const { accent, setAccent } = useTheme();

  return (
    <fieldset className="rounded-lg bg-surface p-4 shadow-sm">
      <legend className="float-left mb-3 w-full font-semibold">Accent</legend>
      <div className="clear-both flex flex-wrap justify-between gap-2 sm:justify-start sm:gap-4">
        {ACCENTS.map((value) => (
          <label
            key={value}
            data-accent={value}
            className="group relative flex cursor-pointer flex-col items-center gap-1"
          >
            <input
              type="radio"
              name="accent"
              value={value}
              checked={accent === value}
              onChange={() => setAccent(value)}
              className="peer sr-only"
            />
            <span className="flex size-11 items-center justify-center rounded-full bg-accent text-on-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100">
              <CheckIcon />
            </span>
            <span className="text-caption text-secondary capitalize">
              {value}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
