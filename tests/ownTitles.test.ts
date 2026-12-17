import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  comparisonId,
  isShareableOwn,
  ownTitleInput,
  ownTitleKey,
} from "@/lib/ownTitles";
import { MAX_ENTRIES } from "@/lib/customMedia";

describe("ownTitles", () => {
  it("shares only typed-in titles of a built-in type, not a collection", () => {
    assert.equal(isShareableOwn({ custom: true, type: "anime" }), true);
    assert.equal(isShareableOwn({ custom: true, type: "movie" }), true);
    assert.equal(isShareableOwn({ custom: true, type: "collection" }), false);
    // A type the person made goes with the title.
    assert.equal(
      isShareableOwn({ custom: true, type: "custom:listen:episodes:Podcast" }),
      true,
    );
    // A title from search is shared the usual way.
    assert.equal(isShareableOwn({ custom: false, type: "anime" }), false);
    assert.equal(isShareableOwn({ type: "anime" }), false);
  });

  it("makes a copy from the name, type, year and number of entries only", () => {
    const input = ownTitleInput({
      title: "My show",
      type: "series",
      year: 2020,
      entries: 12,
    });
    assert.deepEqual(input, {
      title: "My show",
      type: "series",
      year: 2020,
      count: 12,
      done: 0,
    });
    // Nothing of the sharer's progress or notes can be in it.
    assert.equal("notes" in input, false);
    assert.equal("tag" in input, false);
  });

  it("keeps a copy's size sensible", () => {
    const base = { title: "A", type: "manga" as const };
    assert.equal(ownTitleInput({ ...base, entries: 0 }).count, 1);
    assert.equal(ownTitleInput({ ...base, entries: 5.9 }).count, 5);
    assert.equal(
      ownTitleInput({ ...base, entries: MAX_ENTRIES + 500 }).count,
      MAX_ENTRIES,
    );
    // A movie has one entry however many the sharer typed in.
    assert.equal(
      ownTitleInput({ title: "A", type: "movie", entries: 9 }).count,
      1,
    );
    assert.equal("year" in ownTitleInput({ ...base, entries: 3 }), false);
  });

  it("tells the same title apart by name, type and year, ignoring case", () => {
    const a = ownTitleKey({ title: " My Show ", type: "series", year: 2020 });
    assert.equal(
      a,
      ownTitleKey({ title: "my show", type: "series", year: 2020 }),
    );
    assert.notEqual(
      a,
      ownTitleKey({ title: "my show", type: "anime", year: 2020 }),
    );
    assert.notEqual(
      a,
      ownTitleKey({ title: "my show", type: "series", year: 2021 }),
    );
    assert.notEqual(a, ownTitleKey({ title: "my show", type: "series" }));
  });

  it("tells a type the person made by its name, whatever its unit", () => {
    const a = ownTitleKey({
      title: "Show",
      type: "custom",
      typeName: "Podcast",
      year: 2020,
    });
    assert.equal(
      a,
      ownTitleKey({
        title: "show",
        type: "custom",
        typeName: "podcast",
        year: 2020,
      }),
    );
    assert.notEqual(
      a,
      ownTitleKey({ title: "show", type: "custom", year: 2020 }),
    );
  });

  it("compares a typed-in title by its key, so a copy of a group is not 'changed'", () => {
    const mine = comparisonId({
      custom: true,
      title: "My show",
      type: "series",
      year: 2020,
    });
    assert.equal(
      mine,
      `own:${ownTitleKey({ title: "My show", type: "series", year: 2020 })}`,
    );
    // A title from search keeps its source id; a collection has none.
    assert.equal(
      comparisonId({ sourceId: "tmdb:tv:1", title: "A", type: "series" }),
      "tmdb:tv:1",
    );
    assert.equal(
      comparisonId({ custom: true, title: "C", type: "collection" }),
      undefined,
    );
    // A type the person made is told by its name.
    assert.equal(
      comparisonId({
        custom: true,
        title: "Ep",
        type: "custom:listen:episodes:Podcast",
      }),
      `own:${ownTitleKey({ title: "Ep", type: "x", typeName: "Podcast" })}`,
    );
  });
});
