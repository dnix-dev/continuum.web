import type { MediaItem } from "@/types/media";

/** Every group a title is in. A title can be in several. */
export const groupsOf = (item: MediaItem): string[] =>
  item.groupIds ?? (item.groupId ? [item.groupId] : []);

export const inGroup = (item: MediaItem, groupId: string) =>
  groupsOf(item).includes(groupId);

/** The title with its groups set; `groupId` stays the first of them. */
export const withGroups = (item: MediaItem, groupIds: string[]): MediaItem => ({
  ...item,
  groupIds,
  groupId: groupIds[0],
});

/** "A", "A and B", "A, B and C". */
export function listNames(names: string[]) {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
