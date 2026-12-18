import type { Ref } from "react";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { SkipIcon } from "@/components/ui/icons";

/**
 * A group title's ⋮ menu: skip it, or take that back. `openRef` lets holding
 * the row or card down open it.
 */
export function SkipMenu({
  title,
  skipped,
  onSkip,
  openRef,
  className,
  label = `Options: ${title}`,
}: {
  title: string;
  skipped: boolean;
  onSkip: (skipped: boolean) => void;
  openRef: Ref<() => void>;
  className?: string;
  label?: string;
}) {
  return (
    <ActionMenu
      label={label}
      openRef={openRef}
      className={className}
      actions={[
        {
          label: skipped ? "Unskip" : "Skip",
          icon: <SkipIcon />,
          onSelect: () => onSkip(!skipped),
        },
      ]}
    />
  );
}
