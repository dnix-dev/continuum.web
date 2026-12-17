import { PlusIcon } from "@/components/ui/icons";

/** The empty notes box: a dashed card that opens the editor. */
export function NotesStrip({ onAdd }: { onAdd: () => void }) {
  return (
    <button
      type="button"
      data-tour="title-note"
      onClick={onAdd}
      className="flex w-full items-center gap-3.5 rounded-[16px] border-[1.5px] border-dashed border-(--bord) bg-(--soft) px-4 py-3.5 text-left transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:border-solid hover:bg-(--soft2) focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none sm:min-h-[84px]"
    >
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-surface text-accent shadow-sm [&_svg]:size-[18px]"
      >
        <PlusIcon />
      </span>
      <span className="min-w-0">
        <span className="block text-[14.5px] font-bold text-accent-hover">
          Add a note
        </span>
        <span className="block text-[12.5px] leading-snug text-secondary">
          Reminders, thoughts or a related link
        </span>
      </span>
    </button>
  );
}
