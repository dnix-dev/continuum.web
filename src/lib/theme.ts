export const MODES = ["light", "dark", "system"] as const;
// prettier-ignore
export const ACCENTS = ["blue", "purple", "orange", "pink", "maroon", "teal", "graphite"] as const;

export type Mode = (typeof MODES)[number];
export type Accent = (typeof ACCENTS)[number];

export const MODE_KEY = "continuum-mode";
export const ACCENT_KEY = "continuum-accent";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Runs before first paint so the saved theme never flashes. */
export const themeScript = `(function(){var m,a;try{m=localStorage.getItem("${MODE_KEY}");a=localStorage.getItem("${ACCENT_KEY}")}catch(e){}
var d=m==="dark"||(m!=="light"&&matchMedia("${DARK_QUERY}").matches);
var r=document.documentElement;r.setAttribute("data-mode",d?"dark":"light");
r.setAttribute("data-accent",${JSON.stringify(ACCENTS)}.indexOf(a)>-1?a:"blue")})()`;

/** The same choice, for where that script can't run. Browser only. */
export function savedTheme() {
  let mode: string | null = null;
  let accent: string | null = null;
  try {
    mode = localStorage.getItem(MODE_KEY);
    accent = localStorage.getItem(ACCENT_KEY);
  } catch {}
  const dark =
    mode === "dark" || (mode !== "light" && matchMedia(DARK_QUERY).matches);
  return {
    mode: dark ? "dark" : "light",
    accent: ACCENTS.find((one) => one === accent) ?? "blue",
  };
}
