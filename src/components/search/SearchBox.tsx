import type { Ref } from "react";
import { Input } from "@/components/ui/Input";

export function SearchBox({
  value,
  onChange,
  ref,
}: {
  ref?: Ref<HTMLInputElement>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      ref={ref}
      // The mobile drawer hands focus here as it closes.
      data-search-input
      type="search"
      aria-label="Find a title to add"
      placeholder="Find TV series, movies, anime"
      autoComplete="off"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
