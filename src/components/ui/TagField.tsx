import { TAGS } from "@/lib/group";
import { Field } from "./Field";
import { FORM_INPUT, FORM_LABEL } from "./FieldLabel";
import { Select } from "./Select";

const OTHER = "other";

/**
 * The tag: none, a preset, or your own words. `null` means "Other" is
 * chosen but nothing is typed yet.
 */
export function TagField({
  value,
  onChange,
  field = false,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
  /** The form look: a 46px control, "Optional" at the right of the label. */
  field?: boolean;
}) {
  const custom = value === null || (value !== "" && !TAGS.includes(value));

  return (
    <div className="flex flex-col gap-4">
      <Select
        label={field ? "Tag" : "Tag (optional)"}
        optional={field || undefined}
        size={field ? "field" : undefined}
        labelClassName={field ? FORM_LABEL : undefined}
        value={custom ? OTHER : value}
        onValueChange={(next) => onChange(next === OTHER ? null : next)}
        options={[
          { value: "", label: "None" },
          ...TAGS.map((tag) => ({ value: tag, label: tag })),
          { value: OTHER, label: "Other…" },
        ]}
      />
      {custom && (
        <Field
          label="Your own tag"
          labelClassName={field ? FORM_LABEL : undefined}
          className={field ? FORM_INPUT : undefined}
          maxLength={40}
          autoFocus
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value || null)}
        />
      )}
    </div>
  );
}
