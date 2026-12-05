import { StatusMark } from "@/components/ui/StatusMark";
import { CheckIcon, TrashIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { Status } from "@/lib/status";

/** A title's status as an icon alone, with no circle behind it. */
export function PickStatus({ status }: { status: Status }) {
  return (
    <span className="inline-flex size-8 shrink-0 items-center justify-center text-secondary">
      <StatusMark
        status={status}
        size="sm"
        className="bg-transparent text-secondary [&>span]:size-6 [&>span>svg]:size-4"
      />
    </span>
  );
}

/**
 * The pick on a title while titles are picked to leave the group: the round
 * checkbox, filled with a check once picked, and beside it a trash icon in its
 * own circle once picked.
 */
export function PickMark({
  picked,
  large = false,
}: {
  picked: boolean;
  /** The bigger pair, for a grid card. */
  large?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      {picked && (
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full text-danger",
            large ? "size-10 [&_svg]:size-5" : "size-8 [&_svg]:size-4",
          )}
        >
          <TrashIcon />
        </span>
      )}
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full transition-colors duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none",
          large ? "size-8 [&_svg]:size-4" : "size-6 [&_svg]:size-3.5",
          picked ? "bg-accent text-on-accent" : "bg-hover",
        )}
      >
        {picked && <CheckIcon />}
      </span>
    </span>
  );
}
