"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { GearIcon, LogoutIcon, ShieldIcon } from "@/components/ui/icons";
import { LogoutDialog } from "@/components/ui/LogoutDialog";
import { useAuth } from "@/context/AuthProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/initials";
import { viewToHash } from "@/lib/viewUrl";
import { Marquee } from "@/components/ui/Marquee";

/**
 * The foot of the sidebar: your account, which is a link to Settings (theme,
 * accent and account all live there, so no menu), and Sign out as its own
 * quiet icon button that turns red only when it is the one pointed at.
 */
export function SidebarFooter({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const { view, showView } = useView();
  const { user } = useAuth();
  const { isAdmin } = useLibrary();
  const [leaving, setLeaving] = useState(false);
  // On the Settings page this row is the one active item.
  const active = view.name === "settings";
  const name = user?.name ?? "Account";

  // The labels only fade in. Both rows keep a 40px icon slot at the same spot
  // in the rail, the peek and the open sidebar, so nothing moves under the pointer.
  const label = cn(
    "min-w-0 flex-1 text-left transition-opacity duration-(--dur-fast) motion-reduce:transition-none",
    collapsed ? "opacity-0" : "opacity-100",
  );

  // Only admins have it; the page itself turns everyone else away.
  const admin = isAdmin && (
    <Link
      href="/admin"
      aria-label="Admin"
      className={cn(
        "group flex h-12 items-center rounded-md text-secondary transition-colors duration-150 outline-none focus-visible:shadow-(--shadow-add-focus) motion-reduce:transition-none",
        collapsed
          ? "w-full"
          : "-ml-1.5 w-[calc(100%+6px)] gap-3.5 pr-3 pl-1.5 hover:bg-hover",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-md [&_svg]:size-5",
          collapsed && "group-hover:bg-hover",
        )}
      >
        <ShieldIcon />
      </span>
      <span
        aria-hidden="true"
        className={cn(label, "min-w-0 text-sm font-semibold")}
      >
        <Marquee>Admin</Marquee>
      </span>
    </Link>
  );

  const signOut = (
    <button
      type="button"
      aria-label="Sign out"
      onClick={() => setLeaving(true)}
      className={cn(
        "group flex h-12 items-center rounded-md text-pick transition-colors duration-150 outline-none motion-reduce:transition-none",
        // Open: the row is the highlight, 6px wider to the left than its icon
        // (as the account row is). The rail highlights only the 40px slot.
        collapsed
          ? "w-full"
          : "-ml-1.5 w-[calc(100%+6px)] gap-3.5 pr-3 pl-1.5 hover:bg-pick/10 focus-visible:bg-pick/10 focus-visible:shadow-(--shadow-add-focus)",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-md transition-colors duration-150 motion-reduce:transition-none [&_svg]:size-5",
          collapsed &&
            "group-hover:bg-pick/10 group-focus-visible:bg-pick/10 group-focus-visible:shadow-(--shadow-add-focus)",
        )}
      >
        <LogoutIcon />
      </span>
      <span
        aria-hidden="true"
        className={cn(label, "min-w-0 text-sm font-semibold text-pick")}
      >
        <Marquee>Sign out</Marquee>
      </span>
    </button>
  );

  const account = (
    <a
      href={viewToHash({ name: "settings" })}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        showView({ name: "settings" });
        onNavigate?.();
      }}
      aria-label={
        user ? `Account settings, signed in as ${name}` : "Account settings"
      }
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-12 items-center rounded-md transition-colors duration-150 outline-none motion-reduce:transition-none",
        collapsed
          ? "w-full"
          : cn(
              "-ml-1.5 w-[calc(100%+6px)] gap-3.5 pr-3 pl-1.5 focus-visible:shadow-(--shadow-add-focus)",
              active ? "bg-accent-soft" : "hover:bg-hover",
            ),
      )}
    >
      <span
        className={cn(
          "relative flex size-10 shrink-0 items-center justify-center rounded-md",
          // The rail has no row background: a ring hugs the tile instead.
          collapsed &&
            (active
              ? "outline-2 outline-offset-2 outline-accent"
              : "outline-2 outline-offset-2 outline-transparent group-hover:outline-accent/30 group-focus-visible:outline-accent/30"),
        )}
      >
        {user?.image ? (
          <Avatar
            name={user.name}
            image={user.image}
            className="size-10 rounded-md"
          />
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              "flex size-10 items-center justify-center rounded-md bg-accent-soft text-sm font-bold text-accent-hover",
              !collapsed && active && "ring-2 ring-accent",
            )}
          >
            {initials(name)}
          </span>
        )}
        {/* A small gear: this tile leads to settings. */}
        <span
          aria-hidden="true"
          className="absolute -right-[3px] -bottom-[3px] flex size-[18px] items-center justify-center rounded-full border border-border bg-surface text-secondary [&_svg]:size-2.5"
        >
          <GearIcon />
        </span>
      </span>
      <span aria-hidden="true" className={cn(label, "min-w-0")}>
        <span className="block min-w-0 text-sm leading-tight font-semibold text-primary">
          <Marquee>{name}</Marquee>
        </span>
        <span className="block min-w-0 text-xs leading-tight text-muted">
          <Marquee>Account settings</Marquee>
        </span>
      </span>
    </a>
  );

  return (
    <div className="flex flex-col gap-[5px] overflow-hidden border-t border-border px-4 py-3">
      {admin}
      {signOut}
      {account}
      {leaving && <LogoutDialog onCancel={() => setLeaving(false)} />}
    </div>
  );
}
