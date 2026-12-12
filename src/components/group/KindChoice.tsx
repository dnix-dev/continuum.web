"use client";

import { useId } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Switch } from "@/components/ui/Switch";
import type { GroupKind } from "@/lib/listOrder";

const OPTIONS = [
  { value: "group", label: "Group" },
  { value: "list", label: "List" },
] as const;

/**
 * Whether a new one is a group (one thing in several forms) or a list (picks
 * in an order you choose), and for a list whether the order is numbered.
 */
export function KindChoice({
  kind,
  onKind,
  ranked,
  onRanked,
}: {
  kind: GroupKind;
  onKind: (kind: GroupKind) => void;
  ranked: boolean;
  onRanked: (ranked: boolean) => void;
}) {
  const label = useId();
  const rankLabel = useId();
  return (
    <div className="mt-4 flex flex-col gap-2">
      <p id={label} className="text-sm font-semibold text-primary">
        What is it?
      </p>
      <SegmentedControl
        name="new-group-kind"
        aria-labelledby={label}
        options={OPTIONS}
        value={kind}
        onChange={onKind}
      />
      <p className="text-[13px] leading-[1.45] text-secondary">
        {kind === "list"
          ? "Your picks, in an order you choose, like a top 10."
          : "One thing in several forms, like an anime and its manga."}
      </p>
      {kind === "list" && (
        <div className="mt-1 flex items-center gap-3 rounded-md bg-hover px-3.5 py-3">
          <div className="min-w-0 flex-1">
            <p id={rankLabel} className="text-sm font-semibold text-primary">
              Number the titles
            </p>
            <p className="text-[13px] text-secondary">
              Show 1, 2, 3… beside each one.
            </p>
          </div>
          <Switch
            aria-labelledby={rankLabel}
            checked={ranked}
            onCheckedChange={onRanked}
          />
        </div>
      )}
    </div>
  );
}
