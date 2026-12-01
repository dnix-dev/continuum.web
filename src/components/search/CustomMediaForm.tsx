"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { TagField } from "@/components/ui/TagField";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { countNoun, entryNoun } from "@/lib/customMedia";
import { progressWords } from "@/lib/entries";
import { BUILT_IN, isCustomType, typeLabel } from "@/lib/mediaTypes";
import { CustomTypeFields } from "./CustomTypeFields";
import {
  effectiveType,
  NEW_TYPE,
  validateCustom,
  type CustomErrors,
  type CustomFields,
} from "./validateCustom";

const BUILT_IN_OPTIONS = Object.entries(BUILT_IN).map(([value, info]) => ({
  value,
  label: info.label,
}));

export function CustomMediaForm({
  initialTitle,
  groupId,
  onCancel,
}: {
  initialTitle: string;
  groupId?: string;
  onCancel: () => void;
}) {
  const { library, addCustom, addToGroup } = useLibrary();
  const { showView } = useView();
  const [tag, setTag] = useState<string | null>("");
  const [errors, setErrors] = useState<CustomErrors>({});
  const [fields, setFields] = useState<CustomFields>({
    title: initialTitle,
    type: "series",
    typeName: "",
    action: "watch",
    unit: "episode",
    year: "",
    count: "",
    done: "",
    fromZero: false,
    finished: false,
    notes: "",
  });

  const set = (changes: Partial<CustomFields>) =>
    setFields((current) => ({ ...current, ...changes }));
  const type = effectiveType(fields);
  const { done } = progressWords(type);
  const isMovie = type === "movie";
  // Types you've made before stay available while a title uses them.
  const ownTypes = [...new Set(library.map((item) => item.type))].filter(
    isCustomType,
  );
  const options = [
    ...BUILT_IN_OPTIONS,
    ...ownTypes.map((value) => ({ value, label: typeLabel(value) })),
    { value: NEW_TYPE, label: "Custom type…" },
  ];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const title = fields.title.trim();
    const next = validateCustom(fields, ownTypes.map(typeLabel));
    const duplicate = library.some(
      (item) =>
        item.type === type &&
        // A live-action or fan-made one can share a name.
        (item.tag ?? "") === (tag?.trim() ?? "") &&
        item.title.toLowerCase() === title.toLowerCase(),
    );
    if (duplicate) next.title = "That's already in your library.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const id = addCustom({
      title,
      type,
      year: fields.year ? Number(fields.year) : undefined,
      count: isMovie ? 1 : Number(fields.count),
      fromZero: !isMovie && fields.fromZero,
      done: isMovie ? Number(fields.finished) : Number(fields.done),
      notes: fields.notes.trim() || undefined,
      tag: tag?.trim() || undefined,
    });
    if (groupId) addToGroup(groupId, [id]);
    showView({ name: "media", id });
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      aria-label="Add your own"
      className="flex flex-col gap-4 rounded-lg bg-surface p-4 shadow-sm sm:p-6"
    >
      <Field
        label="Title"
        maxLength={120}
        value={fields.title}
        onChange={(event) => set({ title: event.target.value })}
        error={errors.title}
        autoFocus
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Type"
          options={options}
          value={fields.type}
          onChange={(event) =>
            set({ type: event.target.value as CustomFields["type"] })
          }
        />
        <Field
          label="Year (optional)"
          inputMode="numeric"
          value={fields.year}
          onChange={(event) => set({ year: event.target.value.trim() })}
          error={errors.year}
        />
        {fields.type === NEW_TYPE && (
          <CustomTypeFields fields={fields} errors={errors} onChange={set} />
        )}
        {!isMovie && (
          <>
            <Field
              label={`Number of ${countNoun(type)} so far`}
              inputMode="numeric"
              value={fields.count}
              onChange={(event) => set({ count: event.target.value.trim() })}
              error={errors.count}
            />
            <Field
              label={`How many have you ${done}? (optional)`}
              inputMode="numeric"
              value={fields.done}
              onChange={(event) => set({ done: event.target.value.trim() })}
              error={errors.done}
            />
          </>
        )}
      </div>
      {!isMovie && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <Checkbox
            checked={fields.fromZero}
            onChange={(event) => set({ fromZero: event.target.checked })}
          />
          Start at {entryNoun(type)} 0
        </label>
      )}
      {isMovie && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <Checkbox
            checked={fields.finished}
            onChange={(event) => set({ finished: event.target.checked })}
          />
          I&apos;ve already watched it
        </label>
      )}
      <TagField value={tag} onChange={setTag} />
      <Textarea
        label="Notes (optional)"
        placeholder="Where you saw it, who recommended it…"
        value={fields.notes}
        onChange={(event) => set({ notes: event.target.value })}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Back to search
        </Button>
        <Button type="submit">Add to library</Button>
      </div>
    </form>
  );
}
