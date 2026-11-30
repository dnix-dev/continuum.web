import { linkify } from "@/lib/linkify";

/** User text with clickable web links. Never uses raw HTML. */
export function LinkedText({ value }: { value: string }) {
  return (
    <p className="[overflow-wrap:anywhere] whitespace-pre-wrap">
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
