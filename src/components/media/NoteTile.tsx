import { FileTextIcon } from "@/components/ui/icons";

/** The note's icon tile, the same wherever a note is shown or written. */
export function NoteTile() {
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-hover [&_svg]:size-4"
    >
      <FileTextIcon />
    </span>
  );
}
