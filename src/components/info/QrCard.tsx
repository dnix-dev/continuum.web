import { QrPicture } from "./QrPicture";

/** A way to give: its code to scan, and a way to keep the picture. */
export function QrCard({
  id,
  name,
  hint,
  src,
}: {
  id: string;
  name: string;
  hint: string;
  /** Left out until the picture has been added. */
  src?: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col items-center gap-3 rounded-[20px] border border-border bg-surface p-5 text-center"
    >
      <h2 id={id} className="text-[17px] font-bold">
        {name}
      </h2>
      <p className="text-[14.5px] text-secondary">{hint}</p>
      {src ? (
        <>
          <QrPicture name={name} src={src} />
          <a
            href={src}
            download={`continuum-${src.split("/").pop()}`}
            className="inline-flex h-12 w-full items-center justify-center rounded-[12px] bg-hover px-4 text-[14px] font-semibold text-primary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:h-10 sm:w-auto"
          >
            Save {name} code
          </a>
        </>
      ) : (
        <p className="flex aspect-square w-full max-w-[280px] items-center justify-center rounded-md border border-dashed border-border text-[14px] text-muted">
          Coming soon
        </p>
      )}
    </section>
  );
}
