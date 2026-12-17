import assert from "node:assert/strict";
import { test } from "node:test";
import { linkVerb, sharedSource } from "../src/lib/sharedSource";

test("a link goes out with the name it was given", () => {
  assert.deepEqual(
    sharedSource({ key: "other", name: "MangaDex", url: "https://mangadex.org/x" }),
    { label: "MangaDex", url: "https://mangadex.org/x" },
  );
});

test("a known service uses its own name", () => {
  assert.equal(
    sharedSource({ key: "netflix", url: "https://netflix.com/title/1" })?.label,
    "Netflix",
  );
});

test("a bare link is named by its site", () => {
  assert.equal(
    sharedSource({ url: "https://www.example.com/read/1" })?.label,
    "example.com",
  );
});

test("no link, no sharing: a name alone stays private", () => {
  assert.equal(sharedSource({ key: "netflix" }), undefined);
  assert.equal(sharedSource({ name: "My shelf" }), undefined);
  assert.equal(sharedSource(undefined), undefined);
});

test("only http and https links are passed on", () => {
  assert.equal(sharedSource({ name: "x", url: "javascript:alert(1)" }), undefined);
  assert.equal(sharedSource({ name: "x", url: "data:text/html,hi" }), undefined);
  assert.equal(
    sharedSource({ name: "Site", url: "example.com/a" })?.url,
    "https://example.com/a",
  );
});

test("the words say watch or read by the kind of title", () => {
  assert.equal(linkVerb("anime"), "Watch on");
  assert.equal(linkVerb("manga"), "Read on");
});

import { noteLink, openNoteLink, shareableLink } from "../src/lib/sharedSource";

const NOTE =
  "Next to read {{chapter_name}} at https://www.example.org/manga/one-piece-chapter-{{chapter}}";

test("only the address in a note is taken, not the words around it", () => {
  assert.deepEqual(noteLink(NOTE), {
    label: "example.org",
    template: "https://www.example.org/manga/one-piece-chapter-{{chapter}}",
  });
  assert.equal(noteLink("nothing to see here"), undefined);
  assert.equal(noteLink("javascript:alert(1)"), undefined);
});

test("a source link comes before one in the note", () => {
  const link = shareableLink(
    { name: "MangaDex", url: "https://mangadex.org/t" },
    NOTE,
  );
  assert.equal(link?.from, "source");
  assert.equal(shareableLink({ name: "No link" }, NOTE)?.from, "note");
  assert.equal(shareableLink(undefined, "plain note"), undefined);
});

test("a note link opens at the viewer's chapter, or the first", () => {
  const template = "https://example.org/ch-{{chapter}}";
  assert.equal(openNoteLink(template, { number: 7 }), "https://example.org/ch-7");
  assert.equal(openNoteLink(template), "https://example.org/ch-1");
});

test("a chapter's name can't be guessed for someone without the title", () => {
  const template = "https://example.org/{{chapter_name}}";
  assert.equal(openNoteLink(template), undefined);
  assert.equal(
    openNoteLink(template, { number: 3, title: "The Great War" }),
    "https://example.org/the-great-war",
  );
});
