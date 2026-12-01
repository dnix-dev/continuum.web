const SHOTS = [
  { mode: "light", hide: "[[data-mode=dark]_&]:hidden" },
  { mode: "dark", hide: "[[data-mode=light]_&]:hidden" },
];

/** The app itself, in the reader's own light or dark. */
export function AppPicture() {
  return (
    <section aria-labelledby="app-picture">
      <h2
        id="app-picture"
        className="text-large-title font-semibold text-balance lg:text-center"
      >
        One library for what you watch and read
      </h2>
      <div className="mt-8 flex justify-center lg:mt-12">
        {SHOTS.map(({ mode, hide }) => (
          // A hidden one is never downloaded, being lazy.
          <picture key={mode} className={hide}>
            <source
              media="(min-width: 640px)"
              srcSet={`/screens/dashboard-${mode}.jpg`}
              width={1280}
              height={800}
            />
            {/* Our own screenshot, already sized and compressed. */}
            <img
              src={`/screens/phone-${mode}.jpg`}
              alt="The Continuum dashboard: each title with what you last watched or read and where to continue."
              width={390}
              height={780}
              loading="lazy"
              className="h-auto w-full max-w-xs rounded-lg border border-border shadow-md sm:max-w-4xl"
            />
          </picture>
        ))}
      </div>
    </section>
  );
}
