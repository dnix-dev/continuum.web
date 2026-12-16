import { Fragment } from "react";
import { viewToHash } from "@/lib/viewUrl";
import type { Entry, MediaItem } from "@/types/media";

export type Copy = { item: MediaItem; entry: Entry };

/** A plain address link: toasts are drawn outside the screen's provider. */
function TitleLink({ item }: { item: MediaItem }) {
  return (
    <a
      href={viewToHash({ name: "media", id: item.id })}
      className="rounded-sm text-accent-hover underline underline-offset-2 outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
    >
      {item.title}
    </a>
  );
}

/**
 * Where else a mark landed: "Alien (1979) in Alien Collection", with the
 * collection in the accent colour, or the movie alone, its title in it. The
 * accented name opens that title.
 */
export function CopyNames({ copies }: { copies: Copy[] }) {
  return copies.map(({ item, entry }, index) => {
    const year = entry.releaseDate?.slice(0, 4);
    return (
      <Fragment key={entry.id}>
        {index > 0 && (index === copies.length - 1 ? " and " : ", ")}
        {item.type === "collection" ? (
          <>
            <b className="font-semibold text-primary">
              {entry.title}
              {year && ` (${year})`}
            </b>
            {" in "}
            <b className="font-semibold">
              <TitleLink item={item} />
            </b>
          </>
        ) : (
          <b className="font-semibold text-primary">
            <TitleLink item={item} />
            {item.year && ` (${item.year})`}
          </b>
        )}
      </Fragment>
    );
  });
}
