import { MailIcon } from "@/components/ui/icons";
import { SUPPORT_LINK } from "@/lib/support";

/** The way to write in, for what the questions above don't answer. */
export function FaqSupport() {
  return (
    <div className="mt-[30px] flex flex-wrap items-center gap-3.5 rounded-[18px] bg-(--soft) py-3.5 pr-3.5 pl-4 shadow-[inset_0_0_0_1px_var(--bord)]">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-surface text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-[18px]"
      >
        <MailIcon />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14.5px] font-bold">Still have a question?</p>
        <p className="text-[13px] text-secondary">
          Email support and we’ll get back to you.
        </p>
      </div>
      <a
        href={SUPPORT_LINK}
        className="flex h-12 w-full items-center justify-center rounded-[12px] bg-accent px-4 text-[14px] font-semibold text-on-accent shadow-[0_6px_16px_-4px_var(--glow)] outline-none hover:bg-accent-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:h-10 sm:w-auto"
      >
        Contact support
      </a>
    </div>
  );
}
