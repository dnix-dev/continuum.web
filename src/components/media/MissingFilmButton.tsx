import { Button } from "@/components/ui/Button";
import { PlusIcon, RestoreIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** Brings one film back, or adds one you never had. */
export function MissingFilmButton({
  title,
  removed,
  pending,
  onAdd,
  className,
}: {
  title: string;
  removed: boolean;
  pending: boolean;
  onAdd: () => void;
  className?: string;
}) {
  const words = removed ? "Restore" : "Add";
  return (
    <Button
      variant="soft"
      aria-busy={pending || undefined}
      aria-label={`${words} ${title}`}
      onClick={onAdd}
      className={cn(
        "min-h-10 shrink-0 gap-1.5 rounded-[12px] bg-(--soft) px-4 text-[13.5px] font-semibold text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] outline-none hover:bg-(--soft2) focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4",
        className,
      )}
    >
      {pending ? (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
        />
      ) : removed ? (
        <RestoreIcon />
      ) : (
        <PlusIcon />
      )}
      {words}
    </Button>
  );
}
