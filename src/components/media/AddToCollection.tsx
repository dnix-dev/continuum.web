"use client";

import { PlusIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { useEntryEditing } from "./EntryEditing";

/**
 * "Add missing or unlisted" at the foot of a collection: the strip goes
 * straight to the Add screen, where what you add joins this collection as a
 * film.
 */
export function AddToCollection() {
  const editing = useEntryEditing();
  const { library } = useLibrary();
  const { showView } = useView();
  if (!editing) return null;
  // While films are picked to delete, there is nothing to add.
  if (editing.selection) return null;

  const name =
    library.find((item) => item.id === editing.itemId)?.title ??
    "this collection";

  return (
    <div className="px-0 pt-2.5 pb-1">
      <button
        type="button"
        onClick={() =>
          showView({ name: "search", collectionId: editing.itemId })
        }
        className="flex min-h-18 w-full items-center justify-center gap-3.5 rounded-[20px] border-[1.5px] border-dashed border-accent/30 bg-transparent px-4 py-4 text-left transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-accent-soft focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none min-[720px]:min-h-[104px]"
      >
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-accent-soft text-accent-hover [&_svg]:size-5"
        >
          <PlusIcon />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-accent-hover">
            Add missing or unlisted
          </span>
          <span className="block truncate text-[12.5px] text-secondary max-[480px]:hidden">
            Link a film that isn&apos;t listed to {name}
          </span>
        </span>
      </button>
    </div>
  );
}
