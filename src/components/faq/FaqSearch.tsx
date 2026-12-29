import { useRef } from "react";
import { CloseIcon, SearchIcon } from "@/components/ui/icons";

export function FaqSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="mt-5 flex h-12 items-center gap-2.5 rounded-[14px] bg-surface px-4 shadow-[inset_0_0_0_1px_var(--border)] focus-within:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--ring)]">
      <span aria-hidden="true" className="text-muted [&_svg]:size-[18px]">
        <SearchIcon />
      </span>
      <input
        ref={input}
        type="search"
        aria-label="Search questions"
        placeholder="Search questions"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        // 16px on a phone, so iOS doesn't zoom in on it.
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted sm:text-[14.5px] [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            input.current?.focus();
          }}
          className="relative -mr-2 flex size-8 shrink-0 items-center justify-center rounded-[9px] text-muted outline-none after:absolute after:-inset-1.5 hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4"
        >
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
