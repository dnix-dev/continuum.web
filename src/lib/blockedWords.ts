// A short list of words kept out of public listings (English and Filipino).
// Matched as whole words, so "Scunthorpe" or "assassin" pass. It catches the
// plain cases only; the report button is for the rest.

const WORDS = [
  // English
  "fuck",
  "motherfucker",
  "shit",
  "bullshit",
  "bitch",
  "cunt",
  "asshole",
  "whore",
  "slut",
  "nigger",
  "nigga",
  "faggot",
  "retard",
  "rapist",
  "porn",
  // Filipino
  "putangina",
  "putanginamo",
  "tangina",
  "tanginamo",
  "puta",
  "gago",
  "gaga",
  "tarantado",
  "pakyu",
  "pakshet",
  "kantot",
  "kantutan",
  "burat",
  "pekpek",
  "tite",
  "puki",
  "kupal",
];

/** Endings that still make it the same word. */
const ENDINGS = ["", "s", "es", "ed", "er", "ers", "ing"];

const LOOKS_LIKE: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
  "!": "i",
};

/** Lower case, no accents, look-alikes read as letters, long runs cut to one. */
function plain(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(
      /[013457@$!](?=[a-z@$])|(?<=[a-z])[013457@$!]/g,
      (c) => LOOKS_LIKE[c],
    )
    .replace(/([a-z])\1{2,}/g, "$1");
}

const BLOCKED = new Set(
  WORDS.flatMap((word) => ENDINGS.map((ending) => word + ending)),
);

export function hasBlockedWord(text: string): boolean {
  const words = plain(text)
    // "f u c k" and "f.u.c.k" are one word.
    .replace(/\b(?:[a-z][\s._*-]){2,}[a-z]\b/g, (run) =>
      run.replace(/[^a-z]/g, ""),
    )
    .split(/[^a-z]+/);
  return (
    words.some((word) => BLOCKED.has(word)) ||
    // "putang ina" is written as two or three words.
    /\bputang ?ina( ?mo)?\b/.test(words.join(" "))
  );
}
