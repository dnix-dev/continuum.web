import { InfoIcon } from "@/components/ui/icons";
import { viewToHash } from "@/lib/viewUrl";

/**
 * In place of the add button when the viewer has a group of this name that
 * holds all of these titles but was not added from this link: adding would
 * change nothing, and the group they would land in is not this one.
 */
export function HoldsNote({ group }: { group: { id: string; name: string } }) {
  return (
    <div className="flex flex-col gap-2 sm:items-start">
      <p className="flex items-start gap-2 text-[13px] leading-[1.45] text-muted [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0">
        <InfoIcon />
        <span>
          You already have all of these titles in your “{group.name}” group. It
          wasn’t added from this link, so it won’t get this creator’s updates.
        </span>
      </p>
      {/* A full load, as after adding. */}
      <a
        href={`/app${viewToHash({ name: "group", id: group.id })}`}
        className="flex h-12 w-full items-center justify-center rounded-[12px] bg-(--cover-wash) px-[22px] text-[15px] font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)] transition-[background-color,translate] duration-(--dur-fast) ease-(--ease) outline-none hover:-translate-y-px hover:bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:h-10 sm:w-auto sm:text-[14px]"
      >
        Open your “{group.name}” group
      </a>
    </div>
  );
}
