import { MailIcon } from "@/components/ui/icons";
import { SUPPORT_EMAIL, SUPPORT_LINK } from "@/lib/support";

/**
 * The footer's way to write in: a button on a phone, and from 640px a chip that
 * shows the address. Plain links, so they open the mail app and go nowhere else.
 */
export function ContactSupport() {
  return (
    <>
      <a
        href={SUPPORT_LINK}
        className="flex h-12 items-center justify-center rounded-[12px] text-[15px] font-semibold text-primary shadow-[inset_0_0_0_1px_var(--border)] outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:hidden"
      >
        Contact support
      </a>
      <a
        href={SUPPORT_LINK}
        className="hidden w-max max-w-full items-center gap-3 rounded-[14px] bg-surface py-1 pr-3 pl-1.5 shadow-[inset_0_0_0_1px_var(--border)] outline-none hover:bg-(--soft) focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:flex"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-4"
        >
          <MailIcon />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-[13.5px] leading-[15px] font-bold text-(--accent-strong)">
            Contact support
          </span>
          <span className="text-[12.5px] leading-[14px] break-all text-secondary">
            {SUPPORT_EMAIL}
          </span>
        </span>
      </a>
    </>
  );
}
