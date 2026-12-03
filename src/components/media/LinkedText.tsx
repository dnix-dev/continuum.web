import { cn } from "@/lib/cn";
import { linkify } from "@/lib/linkify";

/** User text with clickable web links. Never uses raw HTML. */
export function LinkedText({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  return (
    <p
      className={cn("[overflow-wrap:anywhere] whitespace-pre-wrap", className)}
    >
      {linkify(value).map((part, index) =>
        part.href ? (
          <a
            key={index}
            href={part.href}
            target="_blank"
            // The other site gets no handle on this page and no address.
            rel="noopener noreferrer nofollow"
            referrerPolicy="no-referrer"
            className="text-accent underline underline-offset-2 hover:text-accent-hover"
          >
            {part.text}
          </a>
        ) : (
          part.text
        ),
      )}
    </p>
  );
}
