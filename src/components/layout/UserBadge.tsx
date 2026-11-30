import { Avatar } from "@/components/ui/Avatar";
import type { User } from "@/types/media";

export function UserBadge({
  user,
  collapsed,
}: {
  user: User;
  collapsed: boolean;
}) {
  return (
    <div className="relative flex min-w-0 flex-1 items-center gap-3">
      <Avatar name={user.name} image={user.image} />
      <span className={collapsed ? "sr-only" : "truncate font-medium"}>
        {user.name}
      </span>
    </div>
  );
}
