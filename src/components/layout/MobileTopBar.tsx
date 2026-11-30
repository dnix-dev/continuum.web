"use client";

import { MenuIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { useViewTitle } from "./useViewTitle";

export function MobileTopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const title = useViewTitle();

  return (
    <header className="flex items-center gap-2 border-b border-border bg-glass px-2 pt-[env(safe-area-inset-top)] backdrop-blur-glass lg:hidden">
      <div className="flex min-h-14 min-w-0 flex-1 items-center gap-2">
        <IconButton label="Open menu" onClick={onOpenMenu}>
          <MenuIcon />
        </IconButton>
        <p className="min-w-0 flex-1 truncate font-semibold">{title}</p>
      </div>
    </header>
  );
}
