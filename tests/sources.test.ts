import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanUrl, hostOf, sourceKind, sourceLabel } from "@/lib/sources";

test("a bare address gets https", () => {
  assert.equal(cleanUrl("example.com/read"), "https://example.com/read");
});

test("http and https addresses are kept", () => {
  assert.equal(cleanUrl("http://example.com/"), "http://example.com/");
  assert.equal(
    cleanUrl("https://example.com/a?b=1"),
    "https://example.com/a?b=1",
  );
});

test("other schemes are refused", () => {
  for (const bad of [
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "data:text/html,hi",
    "ftp://example.com",
  ]) {
    assert.equal(cleanUrl(bad), undefined, bad);
  }
});

test("words, spaces, nothing and very long addresses are refused", () => {
  assert.equal(cleanUrl("hello"), undefined);
  assert.equal(cleanUrl("exa mple.com"), undefined);
  assert.equal(cleanUrl("   "), undefined);
  assert.equal(cleanUrl(`example.com/${"a".repeat(600)}`), undefined);
});

test("a source is named by its service, its typed name or its site", () => {
  assert.equal(sourceLabel({ key: "netflix" }), "Netflix");
  assert.equal(sourceLabel({ key: "other", name: "Plex" }), "Plex");
  assert.equal(
    sourceLabel({ key: "other", url: "https://www.mangadex.org/x" }),
    "mangadex.org",
  );
  assert.equal(sourceLabel({}), undefined);
  assert.equal(hostOf("https://www.example.com/a"), "example.com");
});

test("what is watched or read has a source; the rest has none", () => {
  assert.equal(sourceKind("movie"), "watch");
  assert.equal(sourceKind("anime"), "watch");
  assert.equal(sourceKind("manga"), "read");
  assert.equal(sourceKind("novel"), "read");
});
