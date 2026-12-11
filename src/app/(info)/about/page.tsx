import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";
import { External, InfoPage, List, Section } from "@/components/info/InfoPage";
import { SUPPORT_EMAIL, SUPPORT_LINK } from "@/lib/support";

export const metadata: Metadata = pageMeta({
  title: "About · Continuum",
  description:
    "Continuum remembers where you left off: the last episode of a series, the last chapter of a comic or novel, or whether you already finished a movie.",
  path: "/about",
});

export default function About() {
  return (
    <InfoPage
      title="About Continuum"
      intro="Continuum remembers where you left off: the last episode of a series, the last chapter of a comic or novel, or whether you already finished a movie."
    >
      <Section heading="Not a streaming or reading site">
        <p>
          Continuum only tracks your progress. It doesn&apos;t host, stream or
          link to any shows, movies, comics or books, so you can&apos;t watch or
          read anything here.
        </p>
      </Section>
      <Section heading="What you can do">
        <List
          items={[
            "Track TV series, movies, anime, manga, manhwa, manhua, novels and types you name yourself.",
            "Tick off episodes and chapters, one at a time or in bulk, and see what comes next.",
            "Search for TV series, movies, anime, manga, manhwa, manhua and Asian novels, or add anything else yourself.",
            "Group related titles, keep notes and add tags.",
          ]}
        />
      </Section>
      <Section heading="Where the information comes from">
        {/* TMDB's terms ask for its logo with the notice below. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/tmdb-logo.svg"
          alt="TMDB"
          width={154}
          height={20}
          className="self-start"
        />
        <p>
          This product uses TMDB and the TMDB APIs but is not endorsed,
          certified, or otherwise approved by TMDB. Titles, episode lists and
          posters come from{" "}
          <External href="https://www.themoviedb.org/">TMDB</External>. Some TV
          information comes from{" "}
          <External href="https://www.tvmaze.com/">TVmaze</External>, licensed{" "}
          <External href="https://creativecommons.org/licenses/by-sa/4.0/">
            CC BY-SA
          </External>
          . Manga, manhwa, manhua and novel information comes from{" "}
          <External href="https://www.mangaupdates.com/">MangaUpdates</External>
          . Book covers you search for come from{" "}
          <External href="https://openlibrary.org/">Open Library</External>.
        </p>
        <p>
          Posters and titles belong to their owners. The information can be
          incomplete or wrong, so you can rename, add and remove entries in your
          own library.
        </p>
      </Section>
      <Section heading="Contact support">
        <p>
          Something not working, or a question or idea? Write to{" "}
          <a
            href={SUPPORT_LINK}
            className="rounded-sm break-all text-accent underline underline-offset-2"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </Section>
    </InfoPage>
  );
}
