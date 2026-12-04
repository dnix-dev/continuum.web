import { PlusIcon } from "@/components/ui/icons";

/** The empty notes box: a dashed strip that opens the editor. */
export function NotesStrip({ onAdd }: { onAdd: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className="flex h-14 w-full items-center justify-center gap-2.5 rounded-[16px] border-[1.5px] border-dashed border-accent/30 bg-transparent px-3 text-[14.5px] transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-accent-soft focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 items-center justify-center rounded-[9px] bg-accent-soft text-accent-hover [&_svg]:size-4"
      >
        <PlusIcon />
      </span>
      <span className="font-semibold text-accent-hover">Add a note</span>
      <span className="hidden text-[13px] font-medium text-muted min-[720px]:inline">
        · reminders, thoughts or save a related link 
      </span>
    </button>
  );
}
