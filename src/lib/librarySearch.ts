import type { Groups } from "@/lib/group";
import type { MediaItem } from "@/types/media";

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Your titles whose name, group name or note contains the words. No requests. */
export function searchLibrary(
  library: MediaItem[],
  groups: Groups,
  query: string,
) {
  const term = plain(query.trim());
  if (!term) return [];
  return library.filter((item) =>
    [
      item.title,
      item.groupId ? groups[item.groupId] : "",
      item.notes ?? "",
    ].some((text) => plain(text).includes(term)),
  );
}
