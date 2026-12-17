import assert from "node:assert/strict";
import { test } from "node:test";
import { linkVerb, sharedSource } from "../src/lib/sharedSource";

test("a link goes out with the name it was given", () => {
  assert.deepEqual(
    sharedSource({
      key: "other",
      name: "MangaDex",
      url: "https://mangadex.org/x",
    }),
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
  assert.equal(
    sharedSource({ name: "x", url: "javascript:alert(1)" }),
    undefined,
  );
  assert.equal(
    sharedSource({ name: "x", url: "data:text/html,hi" }),
    undefined,
  );
  assert.equal(
    sharedSource({ name: "Site", url: "example.com/a" })?.url,
    "https://example.com/a",
  );
});

test("the words say watch or read by the kind of title", () => {
  assert.equal(linkVerb("anime"), "Watch on");
  assert.equal(linkVerb("manga"), "Read on");
});

import { openNoteLink, shareableLink } from "../src/lib/sharedSource";
import { cleanUrl } from "../src/lib/sources";

test("a source link is shared as it is, never one from a note", () => {
  assert.deepEqual(
    shareableLink({ name: "MangaDex", url: "https://mangadex.org/t" }),
    { label: "MangaDex", template: "https://mangadex.org/t" },
  );
  assert.equal(shareableLink({ name: "No link" }), undefined);
  assert.equal(shareableLink(undefined), undefined);
});

test("a chapter placeholder stays readable in a saved link", () => {
  assert.equal(
    cleanUrl("example.org/manga/one-piece-chapter-{{chapter}}"),
    "https://example.org/manga/one-piece-chapter-{{chapter}}",
  );
  assert.equal(
    cleanUrl("example.org/{{nonsense}}"),
    "https://example.org/%7B%7Bnonsense%7D%7D",
  );
  assert.equal(
    shareableLink({ name: "Site", url: "example.org/ch-{{chapter}}" })
      ?.template,
    "https://example.org/ch-{{chapter}}",
  );
});

test("a link opens at the viewer's chapter, or the first", () => {
  const template = "https://example.org/ch-{{chapter}}";
  assert.equal(
    openNoteLink(template, { number: 7 }),
    "https://example.org/ch-7",
  );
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
