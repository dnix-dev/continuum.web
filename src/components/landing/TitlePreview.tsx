import type { ReactNode } from "react";
import { DoneIcon } from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";
import { cn } from "@/lib/cn";
import { Bar, Cover, Mark, NextTag, PreviewCard } from "./PreviewCard";

/** A title's page in small: poster, how far you are, what is next, a list. */
export function TitlePreview({
  cover,
  poster,
  title,
  meta,
  percent,
  resumeLabel,
  resumeValue,
  children,
}: {
  /** A CSS background, seen if there is no poster. */
  cover: string;
  poster?: string;
  title: string;
  meta: string;
  percent: number;
  resumeLabel: string;
  resumeValue: string;
  children: ReactNode;
}) {
  return (
    <PreviewCard>
      <div className="grid grid-cols-[84px_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-3 gap-y-3 min-[720px]:grid-cols-[104px_minmax(0,1fr)] min-[720px]:gap-x-4">
        <Cover
          src={poster}
          colour={cover}
          className="row-span-2 min-h-[126px] w-[84px] rounded-[14px] min-[720px]:min-h-[156px] min-[720px]:w-[104px] min-[720px]:rounded-[16px]"
        />
        <div className="min-w-0">
          <Marquee className="text-[16px] leading-tight font-bold text-primary min-[720px]:text-[18px]">
            {title}
          </Marquee>
          <p className="mt-1 text-[13.5px] text-muted">{meta}</p>
          <div className="mt-2 flex items-center gap-2.5">
            <Bar percent={percent} className="flex-1" />
            <span className="text-[12.5px] font-bold text-primary">
              {percent}%
            </span>
          </div>
        </div>
        <div className="@container flex items-center gap-2 self-end rounded-[16px] bg-(--soft) py-2.5 pr-2.5 pl-3 shadow-[inset_0_0_0_1px_var(--bord)]">
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-bold tracking-[0.08em] whitespace-nowrap text-(--accent-strong) uppercase @max-[230px]:tracking-[0.02em]">
              {resumeLabel}
            </span>
            <span className="block origin-left truncate text-[17px] leading-tight font-bold text-primary transition-[scale,opacity] delay-[700ms] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none [[data-reveal=waiting]_&]:scale-90 [[data-reveal=waiting]_&]:opacity-0">
              {resumeValue}
            </span>
          </span>
          {/* Left out on phones, and wherever it would squeeze the words. */}
          <NextTag className="max-[719.98px]:hidden @max-[290px]:hidden" />
          <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[11px] bg-accent text-on-accent [&_svg]:size-[18px]">
            <DoneIcon />
          </span>
        </div>
      </div>
      <div className="@container mt-3 flex flex-col gap-1">{children}</div>
    </PreviewCard>
  );
}

/** One line of the list; the line that comes next is tinted. */
export function PreviewRow({
  done,
  label,
  trailing,
}: {
  done: boolean;
  label: string;
  trailing?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex h-11 items-center gap-3 rounded-[14px] px-2.5 text-[14.5px] min-[720px]:h-[46px]",
        done
          ? "text-secondary"
          : "bg-(--soft) font-bold text-primary shadow-[inset_0_0_0_1px_var(--bord)]",
      )}
    >
      <Mark done={done} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
    </div>
  );
}
