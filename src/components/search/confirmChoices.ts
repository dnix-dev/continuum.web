import type { ChapterFields } from "./useChapterFields";

/** What the check on an unusual total says and does, in either of its layouts. */
export function confirmChoices(
  fields: ChapterFields,
  onAdd: (chapters: number, read?: number) => void,
) {
  const { number } = fields;
  const count = fields.count ?? 0;
  const lower = number < count;
  // A lower number with nothing read is usually where someone has got to.
  const read = Number(fields.read) || (lower ? number : undefined);
  const one = number + 1 === count;
  const range = one ? `${count}` : `${number + 1}–${count}`;
  const hidden = `${one ? "chapter" : "chapters"} ${range}`;

  const keep = () => {
    if (!read || read <= count) return onAdd(count, read);
    // What was read no longer fits, so back to the numbers to fix it.
    fields.setValue(String(count));
    fields.setConfirming(false);
  };

  return {
    number,
    count,
    lower,
    read,
    hidden,
    keep,
    add: () => onAdd(...fields.answer),
    question: lower
      ? `Only ${number} of ${count} chapters?`
      : `${number} chapters, not ${count}?`,
    keepWords: {
      label: lower ? `Keep ${count}` : `Use ${count}`,
      detail: lower ? `I've read ${read}` : "As listed",
      "aria-label": lower ? `Keep ${count}, I've read ${read}` : undefined,
    },
    addWords: {
      label: `Add with ${number}`,
      detail: lower ? `Hides ${hidden}` : `${number - count} more than listed`,
      "aria-label": lower
        ? `Add with ${number}, hides ${one ? `chapter ${count}` : `chapters ${number + 1} to ${count}`}`
        : undefined,
    },
  };
}
