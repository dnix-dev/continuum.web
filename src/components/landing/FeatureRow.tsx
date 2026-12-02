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
    <ul className="flex flex-wrap gap-x-8 gap-y-4">
      {FEATURES.map(({ icon, text }) => (
        <li key={text} className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-(--tile-glass-line) bg-(--tile-glass) text-accent backdrop-blur-md [&_svg]:size-6 [&_svg]:stroke-[2.5]">
            {icon}
          </span>
          <span className="text-body font-medium text-primary">{text}</span>
        </li>
      ))}
    </ul>
  );
}
