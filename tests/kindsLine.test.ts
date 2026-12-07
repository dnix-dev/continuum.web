import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { kindsLine } from "@/lib/kindsLine";

describe("the kinds line on a shared group", () => {
  test("counts each kind, most first, with plurals", () => {
    assert.equal(
      kindsLine([
        { type: "manga", count: 1 },
        { type: "anime", count: 1 },
        { type: "movie", count: 3 },
      ]),
      "3 movies · 1 anime · 1 manga",
    );
  });

  test("a single title is singular; series keep their word", () => {
    assert.equal(kindsLine([{ type: "movie", count: 1 }]), "1 movie");
    assert.equal(kindsLine([{ type: "series", count: 2 }]), "2 TV series");
  });

  test("an empty group says nothing", () => {
    assert.equal(kindsLine([]), "");
  });
});
