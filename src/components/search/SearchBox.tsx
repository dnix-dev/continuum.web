import type { Ref } from "react";
import { Input } from "@/components/ui/Input";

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
    <Input
      ref={ref}
      // The mobile drawer hands focus here as it closes.
      data-search-input
      type="search"
      aria-label="Find a title to add"
      placeholder={placeholder}
      autoComplete="off"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        // Not while an input method is still composing characters.
        if (event.key === "Enter" && !event.nativeEvent.isComposing) onEnter();
      }}
      enterKeyHint="search"
      // As tall as the tabs beside it: 48px, and 36px below 1024px where they are smaller.
      className="h-12 max-lg:h-9"
    />
  );
}
