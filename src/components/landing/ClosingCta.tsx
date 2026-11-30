/** Sends readers who scrolled to the end back up to the form. */
export function ClosingCta() {
  return (
    <section
      aria-labelledby="closing"
      className="flex flex-col items-center gap-5 rounded-lg bg-accent-soft px-6 py-12 text-center lg:py-16"
    >
      <h2 id="closing" className="text-large-title font-semibold text-balance">
        Ready to keep your place?
      </h2>
      <a
        href="#get-started"
        className="inline-flex min-h-11 items-center rounded-md bg-accent px-6 font-medium text-on-accent transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-accent-hover"
      >
        Get started
      </a>
    </section>
  );
}
