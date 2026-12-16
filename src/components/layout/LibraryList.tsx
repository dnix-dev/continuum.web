import { cn } from "@/lib/cn";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import {
  libraryRows,
  newlyAddedRows,
  recentRows,
  inGroupOrder,
} from "@/lib/group";
import { matchingRelease, searchLibrary } from "@/lib/librarySearch";
import { typeLabel } from "@/lib/mediaTypes";
import { groupStatus, titleStatus } from "@/lib/status";
import { NoMatch } from "./NoMatch";
import { SidebarRow } from "./SidebarRow";

/** Your titles and groups, or only those matching `term`. */
export function LibraryList({
  term,
  collapsed = false,
  onNavigate,
  onAdd,
  limit,
  mode = "all",
  now = 0,
  bare = false,
}: {
  term: string;
  collapsed?: boolean;
  onNavigate?: () => void;
  /** Offered when nothing matches. */
  onAdd: (words: string) => void;
  /** Show only this many, for a short "recent" list. Searching shows every match. */
  limit?: number;
  /**
   * Which titles: every one; "recent", the ones you have marked something in,
   * latest first; or "added", the ones you haven't marked yet, newest first.
   */
  mode?: "all" | "recent" | "added";
  /** The time, for "added" to tell what is recent. */
  now?: number;
  /**
   * Just the rows, for a section of the sidebar that has its own heading and
   * its own scrolling; otherwise a navigation that scrolls by itself.
   */
  bare?: boolean;
}) {
  const { library, groups, shares, follows, orders } = useLibrary();
  const { view, showView } = useView();
  // Matches are listed one by one, so a title inside a group can be found.
  const rows = term
    ? searchLibrary(library, groups, term).map((item) => ({
        kind: "item" as const,
        item,
      }))
    : {
        all: () => libraryRows(library, groups),
        recent: () => recentRows(library, groups),
        added: () => newlyAddedRows(library, groups, now),
      }
        [mode]()
        .slice(0, limit);

  // Opened directly, a title in several groups lights only the first one listed.
  const firstGroupWith = (itemId: string) => {
    for (const row of rows) {
      if (
        row.kind === "group" &&
        row.members.some((member) => member.id === itemId)
      )
        return row.id;
    }
    return undefined;
  };

  const list = (
    // Rows are 56px apart whether opened or in the rail, so a title keeps its
    // height when the peek opens under the pointer.
    <ul className="flex flex-col">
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
            row.kind === "item" ? { name: "media", id } : { name: "group", id },
          );
          onNavigate?.();
        };
        const active =
          row.kind === "item"
            ? view.name === "media" && view.id === id
            : (view.name === "group" && view.id === id) ||
              // A title in several groups lights only the one it was opened from.
              (view.name === "media" &&
                (view.from
                  ? view.from === id
                  : id === firstGroupWith(view.id)));

        // A group's covers, in its own order.
        const members =
          row.kind === "group"
            ? inGroupOrder(row.members, orders[row.id]?.order)
            : [];

        return (
          <li key={id}>
            <SidebarRow
              posterId={id}
              posterUrl={
                row.kind === "item"
                  ? row.item.posterUrl
                  : members.find((m) => m.posterUrl)?.posterUrl
              }
              covers={
                row.kind === "item"
                  ? undefined
                  : members.slice(0, 3).map((member) => ({
                      // Three at most in the sidebar; the group's own page shows more.
                      id: member.id,
                      title: member.title,
                      posterUrl: member.posterUrl,
                    }))
              }
              title={title}
              detail={detail}
              status={
                row.kind === "item"
                  ? titleStatus(row.item)
                  : groupStatus(row.members)
              }
              active={active}
              collapsed={collapsed}
              share={
                row.kind === "group"
                  ? shares[id]
                    ? "shared"
                    : follows[id]
                      ? "copied"
                      : undefined
                  : undefined
              }
              onSelect={open}
            />
          </li>
        );
      })}
    </ul>
  );

  if (bare) return rows.length ? list : null;

  return (
    <nav
      aria-label="Library"
      className={cn(
        "relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3",
        // Still scrolls; a bar would crowd the narrow strip.
        collapsed && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      )}
    >
      {list}
      {term && !rows.length && (
        <NoMatch query={term} onAdd={() => onAdd(term)} />
      )}
    </nav>
  );
}
