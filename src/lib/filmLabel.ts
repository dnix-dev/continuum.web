import { isShortRuntime } from "@/lib/shortFilm";

/** What to call a film: "Short film" once its length says so, else "Movie". */
export const filmLabel = (runtime?: number) =>
  isShortRuntime(runtime) ? "Short film" : "Movie";
