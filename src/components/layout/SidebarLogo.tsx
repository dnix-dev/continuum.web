import { Wordmark } from "@/components/brand/logo";
import { LogoMark } from "@/components/brand/logo-mark";
import { cn } from "@/lib/cn";

/**
 * The app's logo and name at the top of the sidebar. Only the mark in the icon
 * strip. Not a link: the Dashboard has its own button in the top bar.
 */
export function SidebarLogo({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        "flex min-h-11 items-center gap-2.5 px-2",
        // The mark sits at the same place whether or not the name shows.
        collapsed && "w-11",
      )}
    >
      <LogoMark size={32} />
      {!collapsed && <Wordmark size="md" />}
    </div>
  );
}
