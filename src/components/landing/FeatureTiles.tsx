import type { ReactNode } from "react";
import { BookmarkIcon, DevicesIcon, TrendIcon } from "@/components/ui/icons";

const FEATURES: { icon: ReactNode; text: string }[] = [
  { icon: <TrendIcon />, text: "Track your progress" },
  { icon: <BookmarkIcon />, text: "Resume where you left off" },
  { icon: <DevicesIcon />, text: "Sync on any device" },
];

/** The three promises on a phone: side by side, so they take one short band. */
export function FeatureTiles() {
  return (
    <ul className="grid grid-cols-3 gap-2">
      {FEATURES.map(({ icon, text }) => (
        <li
          key={text}
          className="flex flex-col items-center gap-[7px] rounded-[16px] bg-(--tile-glass) px-1.5 py-3 shadow-[inset_0_0_0_1px_var(--tile-glass-line),0_0_0_1px_var(--border)]"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[11px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-4">
            {icon}
          </span>
          <span className="text-center text-[12.5px] leading-[1.25] font-semibold text-primary">
            {text}
          </span>
        </li>
      ))}
    </ul>
  );
}
