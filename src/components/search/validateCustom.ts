import { countNoun, MAX_ENTRIES } from "@/lib/customMedia";
import { BUILT_IN, makeCustomType } from "@/lib/mediaTypes";
import type { MediaType, TypeAction } from "@/types/media";

/** The dropdown value for making a type of your own. */
export const NEW_TYPE = "new";

export interface CustomFields {
  title: string;
  type: MediaType | typeof NEW_TYPE;
  /** Only used while `type` is NEW_TYPE. */
  typeName: string;
  action: TypeAction;
  unit: string;
  year: string;
  count: string;
  done: string;
  fromZero: boolean;
  finished: boolean;
  notes: string;
}

export type CustomErrors = Partial<
  Record<"title" | "year" | "count" | "done" | "typeName" | "unit", string>
>;

const isWhole = (value: string, min: number, max: number) =>
  /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max;

/** The fields that can also be edited later. */
export function validateDetails(title: string, year: string) {
  const errors: Pick<CustomErrors, "title" | "year"> = {};
  if (!title.trim()) errors.title = "Enter a title to continue.";
  if (year && !isWhole(year, 1880, 2100)) {
    errors.year = "Enter a year from 1880 to 2100, or leave it empty.";
  }
  return errors;
}

/** The type the form describes, with stand-ins while a new one is half typed. */
export const effectiveType = ({
  type,
  action,
  unit,
  typeName,
}: CustomFields): MediaType =>
  type === NEW_TYPE
    ? makeCustomType(action, unit.trim() || "part", typeName.trim())
    : type;

export function validateCustom(
  fields: CustomFields,
  typeNames: string[],
): CustomErrors {
  const { title, year, count, done, fromZero } = fields;
  const type = effectiveType(fields);
  const errors: CustomErrors = validateDetails(title, year);

  if (fields.type === NEW_TYPE) {
    const name = fields.typeName.trim().toLowerCase();
    const taken = [
      ...Object.values(BUILT_IN).map((info) => info.label),
      ...typeNames,
    ].some((label) => label.toLowerCase() === name);
    if (!name) errors.typeName = "Name your type.";
    else if (taken)
      errors.typeName = "That type exists. Pick it from the list.";
    if (!/^[\p{L}][\p{L} -]*$/u.test(fields.unit.trim())) {
      errors.unit = "Enter one word for it, in letters.";
    }
  }
  if (type === "movie") return errors;

  // With a number 0 there is one more entry than the last number.
  const extra = fromZero ? 1 : 0;
  const [min, max] = [1 - extra, MAX_ENTRIES - extra];
  if (!isWhole(count, min, max)) {
    errors.count = `Enter how many ${countNoun(type)}, from ${min} to ${max}.`;
  } else if (done && !isWhole(done, 0, Number(count) + extra)) {
    errors.done = `Enter a number from 0 to ${Number(count) + extra}, or leave it empty.`;
  }
  return errors;
}
