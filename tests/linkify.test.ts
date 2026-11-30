import assert from "node:assert/strict";
import { test } from "node:test";
import { linkify } from "@/lib/linkify";

const links = (text: string) =>
  linkify(text).flatMap((part) => (part.href ? [part.href] : []));

test("only web addresses become links", () => {
  for (const text of [
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    '<a href="javascript:alert(1)">x</a>',
    "http://javascript:alert(1)",
  ]) {
    assert.deepEqual(links(text), [], text);
  }
});

test("a link stops before quotes and sentence punctuation", () => {
  assert.deepEqual(links('https://a.com/"onmouseover="x'), ["https://a.com/"]);
  assert.deepEqual(links("see (https://a.com/b)."), ["https://a.com/b"]);
  assert.deepEqual(links("www.a.com, ok"), ["https://www.a.com/"]);
});

test("no text is lost", () => {
  const text = "one https://a.com two\nthree";
  const joined = linkify(text)
    .map((part) => part.text)
    .join("");
  assert.equal(joined, text);
});
