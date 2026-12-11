"use client";

import { CheckIcon } from "@/components/ui/icons";
import { useTheme } from "@/context/ThemeProvider";
import { ACCENTS } from "@/lib/theme";
import { Marquee } from "@/components/ui/Marquee";

export function AccentPicker() {
  const { accent, setAccent } = useTheme();

  return (
    <fieldset>
      <legend className="mb-2.5 text-xs font-bold tracking-[0.05em] text-muted uppercase">
        Accent colour
      </legend>
      <div className="grid grid-cols-7 gap-1.5 min-[560px]:gap-3">
        {ACCENTS.map((value) => (
          // data-accent here gives each card its own colour to show.
          <label
            key={value}
            data-accent={value}
            className="group relative flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-lg border border-border bg-raised px-0.5 pt-3 pb-2.5 transition-colors duration-(--dur-fast) ease-(--ease) hover:border-accent/30 has-checked:border-accent/30 has-checked:bg-accent-soft has-checked:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_22%,transparent)] has-focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none max-lg:!gap-1 max-lg:rounded-md max-lg:!pt-2 max-lg:!pb-1.5 min-[560px]:px-2.5 min-[560px]:pt-3.5 min-[560px]:pb-3"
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
            <span className="flex size-8 items-center justify-center rounded-full bg-accent text-on-accent max-lg:!size-7 min-[560px]:size-10 [&>svg]:size-4 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100 max-lg:[&>svg]:!size-3.5 min-[560px]:[&>svg]:size-[18px]">
              <CheckIcon />
            </span>
            <span className="w-full min-w-0 text-center text-[0.625rem] font-semibold text-secondary capitalize group-has-checked:text-accent-hover min-[560px]:text-[0.8125rem] max-lg:min-[560px]:text-[11px]">
              <Marquee>{value}</Marquee>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
