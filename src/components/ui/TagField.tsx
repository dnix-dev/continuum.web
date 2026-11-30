import { TAGS } from "@/lib/group";
import { Field } from "./Field";
import { Select } from "./Select";

const OTHER = "other";

/**
 * The tag: none, a preset, or your own words. `null` means "Other" is
 * chosen but nothing is typed yet.
 */
export function TagField({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const custom = value === null || (value !== "" && !TAGS.includes(value));

  return (
    <div className="flex flex-col gap-4">
      <Select
        label="Tag (optional)"
        value={custom ? OTHER : value}
        onChange={(event) =>
          onChange(event.target.value === OTHER ? null : event.target.value)
        }
        options={[
          { value: "", label: "None" },
          ...TAGS.map((tag) => ({ value: tag, label: tag })),
          { value: OTHER, label: "Other…" },
        ]}
      />
      {custom && (
        <Field
          label="Your own tag"
          maxLength={40}
          autoFocus
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value || null)}
        />
      )}
    </div>
  );
}
