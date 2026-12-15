"use client";

import { useToast } from "@/components/ui/toast/ToastProvider";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { FORM_INPUT, FORM_LABEL } from "@/components/ui/FieldLabel";
import { PlusIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Switch } from "@/components/ui/Switch";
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

const TITLE_REQUIRED = "Enter a title to continue.";

// The built-in types by what you do with them, in their own order.
const builtIn = (action: "watch" | "read") =>
  Object.entries(BUILT_IN)
    .filter(([, info]) => info.action === action)
    .map(([value, info]) => ({ value, label: info.label }));

export function CustomMediaForm({
  initialTitle,
  joinGroup,
  onCancel,
}: {
  initialTitle: string;
  /** Puts the new title in the group being built. */
  joinGroup?: (id: string) => void;
  onCancel: () => void;
}) {
  const { library, addCustom } = useLibrary();
  const { show } = useToast();
  const { showView } = useView();
  const [tag, setTag] = useState<string | null>("");
  const [errors, setErrors] = useState<CustomErrors>({});
  // The title's error shows once it has been left empty, not while it is typed.
  const [titleLeft, setTitleLeft] = useState(false);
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
  const groups = [
    { label: "Video", options: builtIn("watch") },
    { label: "Reading", options: builtIn("read") },
    ...(ownTypes.length
      ? [
          {
            label: "Your types",
            options: ownTypes.map((value) => ({
              value,
              label: typeLabel(value),
            })),
          },
        ]
      : []),
    {
      options: [
        {
          value: NEW_TYPE,
          label: "Custom type…",
          icon: <PlusIcon />,
          tone: "accent" as const,
        },
      ],
    },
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
    joinGroup?.(id);
    if (!joinGroup)
      show({
        variant: "success",
        title: "Added to library",
        description: title,
      });
    showView({ name: "media", id });
  };

  const titleError =
    errors.title ??
    (titleLeft && !fields.title.trim() ? TITLE_REQUIRED : undefined);
  const labelProps = { labelClassName: FORM_LABEL, className: FORM_INPUT };

  return (
    <form
      noValidate
      onSubmit={submit}
      aria-label="Add your own"
      className="flex flex-col rounded-[20px] bg-surface p-4 shadow-sm min-[720px]:p-6"
    >
      <Section label="Details" first>
        <Field
          label="Title"
          required
          maxLength={120}
          value={fields.title}
          onChange={(event) => set({ title: event.target.value })}
          onBlur={() => setTitleLeft(true)}
          error={titleError}
          placeholder="What is it called?"
          autoFocus
          {...labelProps}
        />
        <div className="grid items-start gap-4 min-[720px]:grid-cols-2">
          <Select
            label="Type"
            size="field"
            labelClassName={FORM_LABEL}
            groups={groups}
            sheet
            value={fields.type}
            onValueChange={(next) =>
              set({ type: next as CustomFields["type"] })
            }
          />
          <Field
            label="Year"
            optional
            inputMode="numeric"
            placeholder="e.g. 2024"
            value={fields.year}
            onChange={(event) => set({ year: event.target.value.trim() })}
            error={errors.year}
            {...labelProps}
          />
          {fields.type === NEW_TYPE && (
            <CustomTypeFields fields={fields} errors={errors} onChange={set} />
          )}
        </div>
      </Section>

      <Section label="Progress">
        {!isMovie && (
          <div className="grid items-start gap-4 min-[720px]:grid-cols-2">
            <Field
              label={`Number of ${countNoun(type)} so far`}
              inputMode="numeric"
              placeholder="e.g. 24"
              value={fields.count}
              onChange={(event) => set({ count: event.target.value.trim() })}
              error={errors.count}
              {...labelProps}
            />
            <Field
              label={`How many have you ${done}?`}
              optional
              inputMode="numeric"
              placeholder="0"
              value={fields.done}
              onChange={(event) => set({ done: event.target.value.trim() })}
              error={errors.done}
              {...labelProps}
            />
          </div>
        )}
        {!isMovie && (
          <SwitchRow
            label={`Start at ${entryNoun(type)} 0`}
            description="Numbering begins at 0 instead of 1."
            checked={fields.fromZero}
            onChange={(next) => set({ fromZero: next })}
          />
        )}
        {isMovie && (
          <SwitchRow
            label="I've already watched it"
            description="It is added as watched."
            checked={fields.finished}
            onChange={(next) => set({ finished: next })}
          />
        )}
      </Section>

      <Section label="Extras">
        <TagField field value={tag} onChange={setTag} />
        <Textarea
          label="Notes"
          optional
          showCount
          placeholder="Where you saw it, who recommended it…"
          value={fields.notes}
          onChange={(event) => set({ notes: event.target.value })}
          labelClassName={FORM_LABEL}
          className="min-h-24"
        />
      </Section>

      <div className="mt-6 flex flex-col-reverse gap-2 min-[720px]:flex-row min-[720px]:justify-end">
        <Button
          variant="secondary"
          onClick={onCancel}
          className="min-h-12 rounded-[12px] min-[720px]:min-h-10"
        >
          Back to search
        </Button>
        <Button
          type="submit"
          disabled={!fields.title.trim()}
          className="min-h-12 gap-2 rounded-[12px] disabled:bg-selected disabled:text-muted disabled:opacity-100 min-[720px]:min-h-10"
        >
          <PlusIcon />
          Add to library
        </Button>
      </div>
    </form>
  );
}

/** A labelled part of the form, set off from the one above by a rule. */
function Section({
  label,
  first = false,
  children,
}: {
  label: string;
  first?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className={
        first ? undefined : "mt-[22px] border-t border-border pt-[22px]"
      }
    >
      <h2
        aria-hidden="true"
        className="mb-3 text-[11.5px] font-bold tracking-[0.08em] text-muted uppercase"
      >
        {label}
      </h2>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

/** A bordered row with a name, a line of help and a switch at the right. */
function SwitchRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 rounded-[14px] border border-border px-3.5 py-3">
      <div className="min-w-0">
        <p id={`${id}-label`} className="text-[14.5px] font-bold">
          {label}
        </p>
        <p id={`${id}-help`} className="text-[12.5px] text-muted">
          {description}
        </p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onChange}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-help`}
      />
    </div>
  );
}
