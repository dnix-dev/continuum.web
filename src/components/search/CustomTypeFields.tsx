import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { ACTIONS } from "@/lib/mediaTypes";
import type { TypeAction } from "@/types/media";
import type { CustomErrors, CustomFields } from "./validateCustom";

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
      <Field
        label="Type name"
        placeholder="Podcast, Course…"
        maxLength={30}
        value={fields.typeName}
        onChange={(event) => onChange({ typeName: event.target.value })}
        error={errors.typeName}
      />
      <Select
        label="What do you do with it?"
        value={fields.action}
        onChange={(event) =>
          onChange({ action: event.target.value as TypeAction })
        }
        options={Object.entries(ACTIONS).map(([value, label]) => ({
          value,
          label,
        }))}
      />
      <Field
        label="One part is called"
        placeholder="episode, lesson…"
        maxLength={20}
        value={fields.unit}
        onChange={(event) => onChange({ unit: event.target.value })}
        error={errors.unit}
      />
    </fieldset>
  );
}
