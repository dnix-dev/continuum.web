// Titles typed in with "Add your own" can go out with a shared group, if its
// owner switches that on. Only what makes the title itself goes: its name,
// type, year and how many episodes or chapters it has. Progress, notes, tags,
// links and the entries' own names stay private.
import { BUILT_IN, isCustomType, typeLabel } from "@/lib/mediaTypes";
import { MAX_ENTRIES } from "@/lib/customMedia";
import type { MediaType } from "@/types/media";

/**
 * A title typed in by hand. One of a type the person made goes too: the copy
 * gets that type, made for the viewer if they have none of that name.
 */
export function isShareableOwn(item: {
  custom?: boolean;
  type: MediaType | string;
}) {
  // A collection holds films of its own, so it can't be made from a count.
  return (
    Boolean(item.custom) &&
    item.type !== "collection" &&
    (Object.hasOwn(BUILT_IN, item.type) || isCustomType(item.type as MediaType))
  );
}

/** What a copy is made from: the same as typing the title in from scratch. */
export function ownTitleInput(item: {
  title: string;
  type: MediaType;
  year?: number;
  entries: number;
}) {
  return {
    title: item.title,
    type: item.type,
    ...(item.year ? { year: item.year } : {}),
    // A movie always has one entry; the others are numbered from 1.
    count:
      item.type === "movie"
        ? 1
        : Math.min(Math.max(Math.trunc(item.entries), 1), MAX_ENTRIES),
    done: 0,
  };
}

/**
 * Tells the same typed-in title apart, so a copy is never made twice. A type
 * the person made is told apart by its name, as their library does.
 */
export function ownTitleKey(item: {
  title: string;
  type: string;
  /** For a type the person made: its name, which stands for the type. */
  typeName?: string;
  year?: number | null;
}) {
  const type = item.typeName
    ? `custom:${item.typeName.toLowerCase()}`
    : item.type.toLowerCase();
  return `${type}|${item.year ?? ""}|${item.title.trim().toLowerCase()}`;
}

/**
 * How a title is told apart when a copied group is compared with the one it
 * was copied from: its source id, or, for one typed in, its key. Such a title
 * goes to a copy with the group, so it must not make the copy look changed.
 */
export function comparisonId(item: {
  sourceId?: string;
  custom?: boolean;
  title: string;
  type: MediaType;
  year?: number;
}) {
  if (item.sourceId) return item.sourceId;
  if (!isShareableOwn(item)) return undefined;
  return `own:${ownTitleKey({
    title: item.title,
    type: item.type,
    typeName: isCustomType(item.type) ? typeLabel(item.type) : undefined,
    year: item.year,
  })}`;
}
