import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { PlusIcon, SearchIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";

/**
 * Two separate jobs: the box filters your own library without any request, and
 * ＋ opens the Add screen, the only place that searches online.
 */
export function SidebarSearch({
  collapsed,
  value,
  onChange,
  autoFocus,
  onFocus,
  onExpand,
  adding,
  onAdd,
}: {
  collapsed: boolean;
  value: string;
  onChange: (value: string) => void;
  autoFocus: boolean;
  onFocus: () => void;
  /** Collapsed has no room for the box, so this widens the sidebar. */
  onExpand: () => void;
  /** The Add screen is showing. */
  adding: boolean;
  onAdd: () => void;
}) {
  const add = (
    <IconButton
      label="Add title"
      aria-current={adding ? "page" : undefined}
      className="border border-border bg-surface aria-[current=page]:border-accent aria-[current=page]:text-primary"
      onClick={onAdd}
    >
      <PlusIcon />
    </IconButton>
  );

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-2 px-3">
        <IconButton label="Search library" onClick={onExpand}>
          <SearchIcon />
        </IconButton>
        {add}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3">
      <div role="search" className="relative min-w-0 flex-1">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
          <SearchIcon />
        </span>
        <Input
          type="search"
          aria-label="Search your library"
          placeholder="Search library"
          autoComplete="off"
          className="pr-2 pl-10"
          autoFocus={autoFocus}
          onFocus={onFocus}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      {add}
    </div>
  );
}

/** Shown when the filter finds nothing: carry the words over to Add. */
export function NoMatch({
  query,
  onAdd,
}: {
  query: string;
  onAdd: () => void;
}) {
  return (
    <div className="flex flex-col items-start gap-2 px-1 py-2">
      <p role="status" className="text-caption text-secondary">
        Nothing in your library matches.
      </p>
      <Button
        variant="secondary"
        className="max-w-full px-3 text-caption"
        onClick={onAdd}
      >
        <span className="truncate">Add “{query}”</span>
      </Button>
    </div>
  );
}
