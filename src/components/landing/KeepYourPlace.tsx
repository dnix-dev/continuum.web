const REASONS = [
  {
    title: "Removed from your streaming service?",
    text: "You were halfway through, and months later it's gone from the platform. Your progress is saved here, not there, so when you find it again you know where to pick up.",
  },
  {
    title: "Watching or reading downloads?",
    text: "Saved files don't always remember where you stopped. Tick off each episode or chapter and you'll always know the last one you finished.",
  },
];

/** Why keep your place here rather than where you watch or read. */
export function KeepYourPlace() {
  return (
    <section aria-labelledby="keep-your-place">
      <h2
        id="keep-your-place"
        className="text-large-title font-semibold text-balance lg:text-center"
      >
        Your place stays with you
      </h2>
      <ul className="mt-8 grid gap-4 lg:mt-12 lg:grid-cols-2 lg:gap-8">
        {REASONS.map((reason) => (
          <li
            key={reason.title}
            className="rounded-lg bg-surface p-5 shadow-md"
          >
            <h3 className="text-title font-semibold text-balance">
              {reason.title}
            </h3>
            <p className="mt-3 text-pretty text-secondary">{reason.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
