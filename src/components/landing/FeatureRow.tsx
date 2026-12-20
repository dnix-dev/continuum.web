import type { ReactNode } from "react";
import { CuteBookmark } from "./CuteBookmark";
import { CuteCloud } from "./CuteCloud";
import { CuteProgress } from "./CuteProgress";

const FEATURES: { icon: ReactNode; text: string }[] = [
  { icon: <CuteProgress />, text: "Track your progress" },
  { icon: <CuteBookmark />, text: "Pick up right where you left off" },
  // The library belongs to the account, so any device you sign in on has it.
  { icon: <CuteCloud />, text: "Sign in on any device" },
];

/** Three short promises under the headline: an icon beside each, one per line. */
export function FeatureRow() {
  return (
    <ul className="flex flex-col gap-1.5 max-lg:mx-auto max-lg:w-fit max-sm:hidden">
      {FEATURES.map(({ icon, text }) => (
        <li key={text} className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] border border-(--tile-glass-line) bg-(--tile-glass) text-accent lg:size-10 lg:rounded-[12px] [&_svg]:size-[22px] lg:[&_svg]:size-7">
            {icon}
          </span>
          <span className="text-body font-medium text-primary">{text}</span>
        </li>
      ))}
    </ul>
  );
}
