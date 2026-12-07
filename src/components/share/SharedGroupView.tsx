import Link from "next/link";
import { typeLabel } from "@/lib/mediaTypes";
import type { SharedGroup } from "@/server/sharing/shared";
import { ImportGroup } from "@/components/share/ImportGroup";

/** A shared group as a signed-in visitor sees it: titles only, no progress. */
export function SharedGroupView({
  token,
  group,
}: {
  token: string;
  group: SharedGroup;
}) {
  const { sharer, titles } = group;
  const count = `${titles.length} ${titles.length === 1 ? "title" : "titles"}`;
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-5 px-4 pt-6 pb-16 min-[720px]:pt-10">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5 text-[13px] text-secondary">
          {sharer.picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={sharer.picture.src}
              alt=""
              className="size-7 rounded-full bg-hover object-cover"
            />
          ) : (
            <span className="size-7 rounded-full bg-hover" aria-hidden />
          )}
          <span>
            Shared by{" "}
            <span className="font-semibold text-primary">{sharer.name}</span>
          </span>
        </div>
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-primary min-[720px]:text-[30px]">
          {group.name}
        </h1>
        <p className="text-sm text-secondary">{count}</p>
        {group.mine ? (
          <p className="text-sm text-secondary">
            You shared this group, so it is already in your library.
          </p>
        ) : (
          titles.length > 0 && (
            <ImportGroup
              token={token}
              name={group.name}
              count={titles.length}
            />
          )
        )}
      </header>

      {titles.length === 0 ? (
        <p className="rounded-[14px] bg-tint p-4 text-sm text-secondary">
          Nothing is shared in this group.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {titles.map((title) => (
            <li
              key={title.id}
              className="flex items-center gap-3 rounded-[14px] bg-tint p-2.5"
            >
              {title.posterUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={title.posterUrl}
                  alt=""
                  loading="lazy"
                  className="h-16 w-11 flex-none rounded-[8px] bg-hover object-cover"
                />
              ) : (
                <span
                  className="h-16 w-11 flex-none rounded-[8px] bg-hover"
                  aria-hidden
                />
              )}
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-primary">
                  {title.title}
                </p>
                <p className="text-[12.5px] text-secondary">
                  {[typeLabel(title.type), title.year]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="text-[12.5px] text-muted">
        <Link href="/app" className="underline underline-offset-2">
          Open Continuum
        </Link>{" "}
        to track these titles yourself.
      </p>
    </main>
  );
}
