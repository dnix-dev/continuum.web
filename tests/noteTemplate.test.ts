import assert from "node:assert/strict";
import { test } from "node:test";
import { fillNote } from "../src/lib/noteTemplate";
import type { Entry, MediaItem } from "../src/types/media";

const item = (entries: Partial<Entry>[]) =>
  ({
    entries: entries.map((entry, i) => ({
      id: String(i),
      title: "",
      watched: false,
      ...entry,
    })),
  }) as MediaItem;

const URL = "https://example.com/chapter-{{chapter}}";

test("fills in the next chapter", () => {
  const manga = item([{ number: 1, watched: true }, { number: 2 }]);
  assert.equal(fillNote(URL, manga), "https://example.com/chapter-2");
});

test("uses the last chapter once all are read", () => {
  const manga = item([{ number: 1, watched: true }]);
  assert.equal(fillNote(URL, manga), "https://example.com/chapter-1");
});

test("fills season and episode, spaces and capitals allowed", () => {
  const show = item([{ season: 2, number: 5 }]);
  assert.equal(fillNote("S{{ Season }}E{{EPISODE}}", show), "S2E5");
});

test("fills the number and name, hyphenated inside a link", () => {
  const manga = item([{ number: 7, title: "Luffy's Big Day!" }]);
  assert.equal(
    fillNote("{{chapter_number}}: {{chapter_name}}", manga),
    "7: Luffy's Big Day!",
  );
  assert.equal(
    fillNote("https://example.com/{{chapter_name}}", manga),
    "https://example.com/luffys-big-day",
  );
});

test("leaves a placeholder it has no number for", () => {
  assert.equal(fillNote(URL, item([])), URL);
});
