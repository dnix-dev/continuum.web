import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { ACTIONS } from "@/lib/mediaTypes";
import type { TypeAction } from "@/types/media";
import type { CustomErrors, CustomFields } from "./validateCustom";

const NEW_ACTIONS: TypeAction[] = ["watch", "read"];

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

/** The three things that describe a type of your own. */
export function CustomTypeFields({
  fields,
  errors,
  onChange,
}: {
  fields: CustomFields;
  errors: CustomErrors;
  onChange: (changes: Partial<CustomFields>) => void;
}) {
  return (
    <fieldset className="grid gap-4 rounded-md bg-hover p-3 sm:col-span-2 sm:grid-cols-3">
      <legend className="sr-only">Your own type</legend>
      <div className="flex flex-col gap-2 sm:col-span-3">
        <span className="text-caption font-medium">
          Pick one, or name your own
        </span>
        <div className="flex flex-wrap gap-2">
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
                  "inline-flex h-9 items-center rounded-full px-3.5 text-sm font-semibold transition-colors duration-(--dur-fast) outline-none focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none",
                  picked
                    ? "bg-accent-soft text-accent-hover shadow-[inset_0_0_0_1.5px_var(--accent)]"
                    : "bg-surface text-secondary hover:bg-selected",
                )}
              >
                {preset.name}
              </button>
            );
          })}
        </div>
      </div>
      <Field
        label="Type name"
        placeholder="Book, Comic book…"
        maxLength={30}
        value={fields.typeName}
        onChange={(event) => onChange({ typeName: event.target.value })}
        error={errors.typeName}
      />
      <Select
        label="What do you do with it?"
        value={fields.action}
        onValueChange={(next) => onChange({ action: next as TypeAction })}
        // Only what the app can search for; a type made earlier with Listen or
        // Complete keeps working.
        options={NEW_ACTIONS.map((value) => ({
          value,
          label: ACTIONS[value],
        }))}
      />
      <Field
        label="One part is called"
        placeholder="chapter, volume…"
        maxLength={20}
        value={fields.unit}
        onChange={(event) => onChange({ unit: event.target.value })}
        error={errors.unit}
      />
    </fieldset>
  );
}
