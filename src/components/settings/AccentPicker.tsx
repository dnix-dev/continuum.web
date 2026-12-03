"use client";

import { CheckIcon } from "@/components/ui/icons";
import { useTheme } from "@/context/ThemeProvider";
import { ACCENTS } from "@/lib/theme";

export function AccentPicker() {
  const { accent, setAccent } = useTheme();

  return (
    <fieldset>
      <legend className="mb-2.5 text-xs font-bold tracking-[0.05em] text-muted uppercase">
        Accent colour
      </legend>
      <div className="grid grid-cols-3 gap-3 min-[560px]:grid-cols-5">
        {ACCENTS.map((value) => (
          // data-accent here gives each card its own colour to show.
          <label
            key={value}
            data-accent={value}
            className="group relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-border bg-raised px-2.5 pt-3.5 pb-3 transition-colors duration-(--dur-fast) ease-(--ease) hover:border-accent/30 has-checked:border-accent/30 has-checked:bg-accent-soft has-checked:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_22%,transparent)] has-focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none"
          >
            <input
              type="radio"
              name="accent"
              value={value}
              checked={accent === value}
              onChange={() => setAccent(value)}
              aria-label={`${value.charAt(0).toUpperCase()}${value.slice(1)} accent`}
              className="peer sr-only"
            />
            <span className="flex size-10 items-center justify-center rounded-full bg-accent text-on-accent [&>svg]:size-[18px] [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100">
              <CheckIcon />
            </span>
            <span className="text-[0.8125rem] font-semibold text-secondary capitalize group-has-checked:text-accent-hover">
              {value}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
