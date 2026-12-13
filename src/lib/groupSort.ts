/** How shared groups are ordered when adding titles. */
export const GROUP_SORTS = ["imports", "hearts", "newest", "name"] as const;
export type GroupSort = (typeof GROUP_SORTS)[number];

export const GROUP_SORT_LABELS: Record<GroupSort, string> = {
  imports: "Most imported",
  hearts: "Most hearted",
  newest: "Newest",
  name: "Name A–Z",
};

export const isGroupSort = (value: unknown): value is GroupSort =>
  typeof value === "string" &&
  (GROUP_SORTS as readonly string[]).includes(value);
