import { CheckIcon, TrashIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * The pick on a title while titles are picked to leave the group: the round
 * checkbox, filled with a check once picked, and after it a trash icon once
 * picked.
 */
export function PickMark({
  picked,
  large = false,
  trash = true,
}: {
  picked: boolean;
  /** The bigger pair, for a grid card. */
  large?: boolean;
  /** Draw the trash here, after the check; a row draws its own, at its end. */
  trash?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full transition-colors duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none",
          large ? "size-8 [&_svg]:size-4" : "size-6 [&_svg]:size-3.5",
          picked ? "bg-pick text-on-pick" : "bg-hover",
        )}
      >
        {picked && <CheckIcon />}
      </span>
      {picked && trash && <PickTrash large={large} />}
    </span>
  );
}

/** The trash shown on a picked title, to say it will be deleted. */
export function PickTrash({ large = false }: { large?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full text-pick",
        large ? "size-10 [&_svg]:size-5" : "size-8 [&_svg]:size-4",
      )}
    >
      <TrashIcon />
    </span>
  );
}
