// How the Library and Monthly pages draw their controls below 1024px.

/** Segmented tabs: full width, 36px tall, in smaller type. */
export const SMALL_TABS =
  "max-lg:w-full max-lg:p-0.5 max-lg:rounded-[calc(var(--radius-md)+2px)] max-lg:[&>button]:rounded-md max-lg:[&>span]:rounded-md max-lg:[&>button]:flex-1 max-lg:[&>button]:h-8 max-lg:[&>button]:gap-1.5 max-lg:[&>button]:px-2.5 max-lg:[&>button]:text-[13px] max-lg:[&>button>span:last-child]:px-1.5 max-lg:[&>button>span:last-child]:text-[11px] max-lg:[&>button>span:last-child]:leading-4 max-lg:[&>span]:top-0.5 max-lg:[&>span]:bottom-0.5 max-lg:[&_svg]:size-3.5";

/** A dropdown: 28px tall, naming itself without its value. */
export const SMALL_SELECT =
  "max-lg:[&_[role=combobox]]:!h-7 max-lg:[&_[role=combobox]]:gap-1 max-lg:[&_[role=combobox]]:px-2 max-lg:[&_[role=combobox]]:text-[12px] max-lg:[&_[role=combobox]>span:first-child]:gap-1 max-lg:[&_[role=combobox]>span:first-child>span:last-child]:sr-only max-lg:[&_[role=combobox]_svg]:size-3 max-sm:[&_[role=combobox]>span:first-child>span[aria-hidden]]:hidden";

/** The list / grid switch: 28px tall. */
export const SMALL_TOGGLE =
  "max-lg:[&_button]:!size-6 max-lg:[&_button_svg]:!size-3";
