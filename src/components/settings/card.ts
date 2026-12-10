/** The shared look of a Settings card. */
export const CARD =
  "rounded-lg border border-border bg-surface p-5 sm:px-7 sm:py-6 max-lg:p-4 max-lg:[&_h2]:text-[15px] max-lg:[&_h2+p]:text-[12.5px]";

/** A 36px quiet button for a row's action. */
export const ROW_ACTION =
  "inline-flex min-h-9 shrink-0 max-lg:min-h-8 max-lg:px-3 max-lg:text-[12.5px] items-center justify-center rounded-md bg-hover px-3.5 text-[0.84375rem] font-semibold text-primary transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-selected focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none";

/** A panel's button: 48px and full width on a phone, 40px beside others. */
export const PANEL_ACTION =
  "inline-flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-4 text-[14px] font-semibold whitespace-nowrap transition-colors duration-(--dur-fast) ease-(--ease) outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] disabled:cursor-default motion-reduce:transition-none @min-[500px]:h-10 @min-[500px]:w-auto [&_svg]:size-[18px]";
