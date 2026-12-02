import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { libraryRows } from "@/lib/group";
import { matchingRelease, searchLibrary } from "@/lib/librarySearch";
import { typeLabel } from "@/lib/mediaTypes";
import { statusOf } from "@/lib/status";
import { LibraryItem } from "./LibraryItem";
import { NoMatch } from "./NoMatch";

/** Your titles and groups, or only those matching `term`. */
export function LibraryList({
  term,
  collapsed = false,
  onNavigate,
  onAdd,
  limit,
}: {
  term: string;
  collapsed?: boolean;
  onNavigate?: () => void;
  /** Offered when nothing matches. */
  onAdd: (words: string) => void;
  /** Show only this many, for a short "recent" list. Searching shows every match. */
  limit?: number;
}) {
  const { library, groups } = useLibrary();
  const { view, showView } = useView();
  // Matches are listed one by one, so a title inside a group can be found.
  const rows = term
    ? searchLibrary(library, groups, term).map((item) => ({
        kind: "item" as const,
        item,
      }))
    : libraryRows(library, groups).slice(0, limit);

  return (
    <nav
      aria-label="Library"
      className={cn(
        "relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3",
        // Still scrolls; a bar would crowd the narrow strip.
        collapsed && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      )}
    >
      <ul className="flex flex-col gap-1 py-1">
        {rows.map((row) => {
          const id = row.kind === "item" ? row.item.id : row.id;
          const { title, detail } =
            row.kind === "item"
              ? {
                  title: row.item.title,
                  detail: [
                    // First, so it is still there when the line is cut short.
                    term && matchingRelease(row.item, term),
                    typeLabel(row.item.type),
                    row.item.year,
                    term && row.item.groupId && groups[row.item.groupId],
                  ]
                    .filter(Boolean)
                    .join(" · "),
                }
              : {
                  title: row.name,
                  detail: `Group · ${row.members.length} ${row.members.length === 1 ? "title" : "titles"}`,
                };
          const open = () => {
            showView(
              row.kind === "item"
                ? { name: "media", id }
                : { name: "group", id },
            );
            onNavigate?.();
          };
          const active =
            row.kind === "item"
              ? view.name === "media" && view.id === id
              : (view.name === "group" && view.id === id) ||
                (view.name === "media" &&
                  row.members.some((member) => member.id === view.id));

          return (
            <li key={id}>
              <LibraryItem
                posterId={id}
                posterUrl={
                  row.kind === "item"
                    ? row.item.posterUrl
                    : row.members.find((m) => m.posterUrl)?.posterUrl
                }
                title={title}
                detail={detail}
                status={statusOf(
                  row.kind === "item"
                    ? row.item.entries
                    : row.members.flatMap((member) => member.entries),
                )}
                active={active}
                collapsed={collapsed}
                onSelect={open}
              />
            </li>
          );
        })}
      </ul>
      {term && !rows.length && (
        <NoMatch query={term} onAdd={() => onAdd(term)} />
      )}
    </nav>
  );
}
