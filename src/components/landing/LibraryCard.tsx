"use client";

import { useState } from "react";
import { Poster } from "@/components/media/Poster";
import { CheckIcon, SearchIcon } from "@/components/ui/icons";
import type { LandingData } from "@/lib/landingData";
import { AccentPill, DemoCard } from "./DemoCard";

/** The watched-movies example, with a search box that really filters it. */
export function LibraryCard({ movies }: { movies: LandingData["movies"] }) {
  const [query, setQuery] = useState("");
  const shown = movies.filter((movie) =>
    movie.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <DemoCard label="Your library">
      <p className="text-title font-semibold tracking-tight">Your library</p>
      <p className="text-caption text-muted">{movies.length} movies watched</p>
      <label className="mt-3 flex h-10 items-center gap-2 rounded-md border border-transparent bg-hover px-3 text-muted transition-[background-color,border-color,box-shadow] duration-150 focus-within:border-accent focus-within:bg-surface focus-within:text-accent focus-within:shadow-(--shadow-field-focus) hover:bg-selected">
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search your watched list"
          placeholder="Search your watched list"
          className="min-w-0 flex-1 bg-transparent text-body text-primary outline-hidden placeholder:text-muted"
        />
      </label>
      {shown.length === 0 ? (
        <p className="mt-3 py-3 text-caption text-muted">
          Nothing in your watched list matches that.
        </p>
      ) : (
        <ul aria-label="Watched movies" className="mt-1 divide-y divide-border">
          {shown.map((movie) => (
            <li key={movie.id} className="flex items-center gap-3 py-2.5">
              <Poster
                id={movie.id}
                title={movie.title}
                src={movie.posterUrl}
                eager
                className="aspect-auto h-[54px] w-9 rounded-sm"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">
                  {movie.title}
                </span>
                <span className="block text-caption text-muted">
                  {movie.year ? `Movie · ${movie.year}` : "Movie"}
                </span>
              </span>
              <AccentPill>
                <span
                  aria-hidden="true"
                  className="[&_svg]:size-3 [&_svg]:stroke-[3]"
                >
                  <CheckIcon />
                </span>
                Watched
              </AccentPill>
            </li>
          ))}
        </ul>
      )}
    </DemoCard>
  );
}
