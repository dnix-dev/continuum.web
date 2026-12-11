import { Field } from "@/components/ui/Field";
import { FieldLabel, FORM_INPUT, FORM_LABEL } from "@/components/ui/FieldLabel";
import { BookIcon, CheckIcon, EyeIcon } from "@/components/ui/icons";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import { countNoun } from "@/lib/customMedia";
import { progressWords } from "@/lib/entries";
import type { TypeAction } from "@/types/media";
import {
  effectiveType,
  type CustomErrors,
  type CustomFields,
} from "./validateCustom";

/**
 * Kinds of reading the searches don't cover but the book and comic sources
 * list, ready to pick; a name of your own can still be typed below.
 */
const PRESETS = [
  { name: "Book", unit: "chapter" },
  { name: "Comic book", unit: "issue" },
  { name: "Graphic novel", unit: "volume" },
  { name: "Magazine", unit: "issue" },
];

/** What a new type is for: what you do with it. Listen and Complete are gone. */
const ACTION_CHOICES = [
  {
    value: "watch" as const,
    label: (
      <span className="inline-flex items-center gap-2">
        <EyeIcon />
        Watch
      </span>
    ),
  },
  {
    value: "read" as const,
    label: (
      <span className="inline-flex items-center gap-2">
        <BookIcon />
        Read
      </span>
    ),
  },
];

// A white box with a hairline inside the tinted panel; focus is the field's own.
const IN_PANEL =
  "bg-surface shadow-[inset_0_0_0_1px_var(--field-border)] hover:bg-surface";

/**
 * The panel for a type of your own: a few ready-made kinds to pick, then the
 * name, what you do with it and what one part is called, and the labels the
 * choice gives the form.
 */
export function CustomTypeFields({
  fields,
  errors,
  onChange,
}: {
  fields: CustomFields;
  errors: CustomErrors;
  onChange: (changes: Partial<CustomFields>) => void;
}) {
  const type = effectiveType(fields);
  const labels = [
    `Number of ${countNoun(type)} so far`,
    `How many have you ${progressWords(type).done}?`,
  ];

  return (
    <fieldset className="flex flex-col gap-4 rounded-[18px] bg-accent-soft p-4 shadow-[inset_0_0_0_1px_var(--accent-line)] min-[720px]:col-span-2">
      <legend className="sr-only">Your own type</legend>
      <div>
        <p className="text-[14.5px] font-bold">Custom type</p>
        <p className="text-[12.5px] text-muted">Pick one, or name your own.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((preset) => {
            const picked =
              fields.typeName.trim().toLowerCase() ===
                preset.name.toLowerCase() &&
              fields.unit.trim().toLowerCase() === preset.unit;
            return (
              <button
                key={preset.name}
                type="button"
                aria-pressed={picked}
                onClick={() =>
                  onChange(
                    picked
                      ? { typeName: "", unit: "" }
                      : {
                          typeName: preset.name,
                          unit: preset.unit,
                          action: "read",
                        },
                  )
                }
                className={cn(
                  "inline-flex h-[34px] items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors duration-(--dur-fast) outline-none focus-visible:shadow-(--shadow-field-focus) motion-reduce:transition-none [&_svg]:size-3.5",
                  picked
                    ? "bg-accent-soft text-accent-hover shadow-[inset_0_0_0_1.5px_var(--accent)]"
                    : "bg-surface shadow-[inset_0_0_0_1px_var(--field-border)] hover:bg-hover",
                )}
              >
                {picked && <CheckIcon />}
                {preset.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid items-start gap-4 min-[720px]:grid-cols-[1fr_1.15fr_1fr]">
        <Field
          label="Type name"
          placeholder="Book, Comic book…"
          maxLength={30}
          value={fields.typeName}
          onChange={(event) => onChange({ typeName: event.target.value })}
          error={errors.typeName}
          labelClassName={FORM_LABEL}
          className={cn(FORM_INPUT, IN_PANEL)}
        />
        <div className="flex flex-col gap-1.5">
          <FieldLabel as="span" id="custom-action" className={FORM_LABEL}>
            What do you do with it?
          </FieldLabel>
          <SegmentedControl<TypeAction>
            name="custom-action"
            aria-labelledby="custom-action"
            options={ACTION_CHOICES}
            value={fields.action}
            onChange={(next) => onChange({ action: next })}
            className="h-[46px] rounded-[14px] bg-selected p-[3px]"
            itemClassName="min-h-0 rounded-[11px] text-[14.5px] font-semibold has-checked:bg-raised has-checked:font-semibold has-checked:text-primary has-checked:[&_svg]:text-accent [&_svg]:size-4"
          />
        </div>
        <Field
          label="One part is called"
          placeholder="chapter, volume…"
          maxLength={20}
          value={fields.unit}
          onChange={(event) => onChange({ unit: event.target.value })}
          error={errors.unit}
          labelClassName={FORM_LABEL}
          className={cn(FORM_INPUT, IN_PANEL)}
        />
      </div>

      <p
        aria-live="polite"
        className="flex flex-wrap items-center gap-2 text-[13px]"
      >
        <span>Your labels will read</span>
        {labels.map((label) => (
          <span
            key={label}
            className="rounded-[8px] bg-surface px-[9px] py-[3px] font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)]"
          >
            {label}
          </span>
        ))}
      </p>
    </fieldset>
  );
}
