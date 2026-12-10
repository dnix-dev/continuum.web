"use client";

import type { ReactNode } from "react";
import { ViewToggle } from "@/components/ui/view-toggle";
import {
  useLayoutChoice,
  type LibraryLayout,
} from "@/components/views/useLibraryLayout";
import type { AdminGroup } from "@/server/admin/groups";
import { AdminGroupCard } from "./AdminGroupCard";
import { AdminGroupRow } from "./AdminGroupRow";
import { plural } from "./groupText";

/** Shared groups as a grid or a list, following the app's own choice. */
export function AdminGroups({
  groups,
  total,
  drawn,
  listOnly = false,
  sortBy,
}: {
  groups: AdminGroup[];
  /** Across every page. */
  total: number;
  drawn?: LibraryLayout;
  /** Reports are read one under another, so they offer no grid. */
  listOnly?: boolean;
  /** Beside the count, in place of the grid and list buttons. */
  sortBy?: ReactNode;
}) {
  const [layout, setLayout] = useLayoutChoice("shared", drawn);

  return (
    <>
      <div className="mt-[18px] flex items-center justify-between gap-3">
        <p className="text-[12.5px] font-semibold text-muted">
          {plural(total, "group")}
        </p>
        {listOnly ? (
          sortBy
        ) : (
          <ViewToggle value={layout} onValueChange={setLayout} />
        )}
      </div>
      {layout === "grid" && !listOnly ? (
        <ul className="mt-3 grid grid-cols-2 items-start gap-x-3.5 gap-y-5 sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))] sm:gap-x-[22px] sm:gap-y-7">
          {groups.map((group) => (
            <AdminGroupCard key={group.id} group={group} />
          ))}
        </ul>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {groups.map((group) => (
            <AdminGroupRow key={group.id} group={group} />
          ))}
        </ul>
      )}
    </>
  );
}
