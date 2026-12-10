import type { ReactNode } from "react";

const LINK = "rounded-sm text-accent underline underline-offset-2";

export function InfoPage({
  title,
  intro,
  draft,
  children,
}: {
  title: string;
  intro: string;
  /** Marks text that has had no legal review. */
  draft?: boolean;
  children: ReactNode;
}) {
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <h1 className="text-[22px] leading-tight font-semibold text-balance min-[720px]:text-[26px]">
          {title}
        </h1>
        <p className="text-secondary">{intro}</p>
        {draft && (
          <p className="rounded-md border border-border bg-surface px-4 py-3 text-caption text-secondary">
            <strong className="font-semibold text-primary">Draft.</strong> Last
            updated 1 December 2026. Not yet reviewed by a lawyer.
          </p>
        )}
      </header>
      {children}
    </article>
  );
}

export function Section({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[18px] leading-7 font-semibold">{heading}</h2>
      {children}
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

/** Where to write about your data, once the host sets CONTACT_EMAIL. */
export function Contact() {
  const address = process.env.CONTACT_EMAIL;
  return address ? (
    <>
      For requests, write to{" "}
      <a className={LINK} href={`mailto:${address}`}>
        {address}
      </a>
      .
    </>
  ) : (
    "There is no contact address for requests yet."
  );
}

export function External({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
      {children}
    </a>
  );
}
