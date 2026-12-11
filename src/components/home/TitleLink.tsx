import { Poster } from "@/components/media/Poster";
import { ChevronIcon } from "@/components/ui/icons";
import { StatusMark } from "@/components/ui/StatusMark";
import type { Status } from "@/lib/status";
import { Marquee } from "@/components/ui/Marquee";

/** Poster, name and an optional line of detail. */
export function TitleLink({
  posterId,
  posterUrl,
  title,
  detail,
  status,
  onOpen,
}: {
  posterId: string;
  posterUrl?: string;
  title: string;
  detail?: string;
  status?: Status;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-14 w-full items-center gap-3 rounded-md p-2 text-left transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover"
    >
      <Poster id={posterId} title={title} src={posterUrl} />
      <span className="min-w-0 flex-1">
        <span className="block min-w-0 font-medium">
          <Marquee>{title}</Marquee>
        </span>
        {detail && (
          <span className="block text-caption text-secondary">{detail}</span>
        )}
      </span>
      {status && <StatusMark status={status} size="sm" />}
      {/* The whole row is the target, so phones go without the arrow. */}
      <span className="hidden lg:contents">
        <ChevronIcon />
      </span>
    </button>
  );
}
