import type { ReactNode } from "react";
import { BarsIcon, CloudIcon, HistoryIcon } from "@/components/ui/icons";

const FEATURES: { icon: ReactNode; text: string }[] = [
  { icon: <HistoryIcon />, text: "Track your progress" },
  { icon: <BarsIcon />, text: "Pick up right where you left off" },
  // The library belongs to the account, so any device you sign in on has it.
  { icon: <CloudIcon />, text: "Sign in on any device" },
];

/** Three short promises under the headline, divided by thin lines. */
export function FeatureRow() {
  return (
    <ul className="grid grid-cols-3 divide-x divide-border">
      {FEATURES.map(({ icon, text }) => (
        <li
          key={text}
          className="flex flex-col items-start gap-2 px-3 first:pl-0 last:pr-0 sm:px-4"
        >
          <span className="flex size-11 items-center justify-center rounded-md bg-accent-soft text-accent [&_svg]:size-5">
            {icon}
          </span>
          <span className="text-caption font-medium text-balance text-primary sm:text-body">
            {text}
          </span>
        </li>
      ))}
    </ul>
  );
}
