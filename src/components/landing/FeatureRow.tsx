import type { ReactNode } from "react";
import { BarsIcon, CloudIcon, HistoryIcon } from "@/components/ui/icons";

const FEATURES: { icon: ReactNode; text: string }[] = [
  { icon: <HistoryIcon />, text: "Track your progress" },
  { icon: <BarsIcon />, text: "Pick up right where you left off" },
  // The library belongs to the account, so any device you sign in on has it.
  { icon: <CloudIcon />, text: "Sign in on any device" },
];

/** Three short promises under the headline: an icon beside each, in a row that wraps. */
export function FeatureRow() {
  return (
    <ul className="flex flex-wrap gap-x-8 gap-y-4 max-[1025px]:justify-center">
      {FEATURES.map(({ icon, text }) => (
        <li key={text} className="flex items-center gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-sm border border-(--tile-glass-line) bg-(--tile-glass) text-accent min-[1025px]:size-11 min-[1025px]:rounded-md [&_svg]:size-3.5 [&_svg]:stroke-[2.5] min-[1025px]:[&_svg]:size-6">
            {icon}
          </span>
          <span className="text-body font-medium text-primary">{text}</span>
        </li>
      ))}
    </ul>
  );
}
