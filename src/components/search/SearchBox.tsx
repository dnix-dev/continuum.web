import type { Ref } from "react";
import { Input } from "@/components/ui/Input";
import { Marquee } from "@/components/ui/Marquee";

export function SearchBox({
  value,
  onChange,
  onEnter,
  placeholder,
  ref,
}: {
  ref?: Ref<HTMLInputElement>;
  value: string;
  onChange: (value: string) => void;
  /** Enter, or the phone keyboard's search key. */
  onEnter: () => void;
  placeholder: string;
}) {
  return (
    <div className="relative min-w-0">
      <Input
        ref={ref}
        // The mobile drawer hands focus here as it closes.
        data-search-input
        type="search"
        aria-label="Find a title to add"
        // Drawn below instead, so a long hint can slide when it doesn't fit.
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          // Not while an input method is still composing characters.
          if (event.key === "Enter" && !event.nativeEvent.isComposing)
            onEnter();
        }}
        enterKeyHint="search"
        // As tall as the tabs beside it: 48px, and 36px below 1024px where they are smaller.
        className="h-12 max-lg:h-9"
      />
      {!value && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3 left-10 flex items-center text-body text-muted"
        >
          <Marquee className="w-full">{placeholder}</Marquee>
        </span>
      )}
    </div>
  );
}
