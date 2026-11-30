const link = "underline underline-offset-2 hover:text-primary";

/** The credit TMDB's terms and TVmaze's licence ask for. */
export function SourceCredits() {
  return (
    <p className="text-center text-caption text-muted">
      Data from{" "}
      <a
        className={link}
        href="https://www.themoviedb.org"
        target="_blank"
        rel="noopener noreferrer"
      >
        TMDB
      </a>{" "}
      and{" "}
      <a
        className={link}
        href="https://www.tvmaze.com"
        target="_blank"
        rel="noopener noreferrer"
      >
        TVmaze
      </a>{" "}
      (CC BY-SA). This product uses TMDB and the TMDB APIs but is not endorsed,
      certified, or otherwise approved by TMDB.
    </p>
  );
}
