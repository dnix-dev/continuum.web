import type { ReactNode, Ref } from "react";
import { SearchIcon } from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";

export function SearchBox({
  value,
  onChange,
  onEnter,
  placeholder,
  ref,
  end,
}: {
  /** A control inside the field, at its right end. */
  end?: ReactNode;
  ref?: Ref<HTMLInputElement>;
  value: string;
  onChange: (value: string) => void;
  /** Enter, or the phone keyboard's search key. */
  onEnter: () => void;
  placeholder: string;
}) {
  return (
    // One field around the words and what sits at their end.
    <div className="relative flex h-[52px] min-w-0 items-center gap-2.5 rounded-[14px] border border-transparent bg-hover pr-[7px] pl-[13px] transition-[background-color,border-color,box-shadow] duration-150 focus-within:border-accent focus-within:bg-surface focus-within:shadow-(--shadow-field-focus) hover:not-focus-within:bg-selected motion-reduce:transition-none sm:h-12">
      <span
        aria-hidden="true"
        className="flex shrink-0 text-muted [&_svg]:size-[17px]"
      >
        <SearchIcon />
      </span>
      <div className="relative h-full min-w-0 flex-1">
        <input
          ref={ref}
          // The mobile drawer hands focus here as it closes.
          data-search-input
          type="search"
          aria-label="Find a title to add"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            // Not while an input method is still composing characters.
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              onEnter();
              // A phone's keyboard folds away, so the results can be seen.
              if (window.matchMedia("(pointer: coarse)").matches)
                event.currentTarget.blur();
            }
          }}
          enterKeyHint="search"
          className="h-full w-full bg-transparent text-body text-primary outline-none"
        />
        {/* Drawn here instead of natively, so a long hint can be cut short on
            a phone and slide on wider screens. */}
        {!value && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center text-body text-muted"
          >
            <span className="w-full truncate sm:hidden">{placeholder}</span>
            <span className="w-full min-w-0 max-sm:hidden">
              <Marquee className="w-full">{placeholder}</Marquee>
            </span>
          </span>
        )}
      </div>
      {end}
    </div>
  );
}
