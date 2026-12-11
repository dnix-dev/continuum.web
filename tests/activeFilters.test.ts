import assert from "node:assert/strict";
import { test } from "node:test";
import {
  activeFilters,
  withoutFilter,
  withoutFilters,
} from "@/components/library/use-active-filters";
import { NO_FILTER } from "@/lib/libraryFilter";

test("nothing is active at the defaults, and sorting alone never counts", () => {
  assert.deepEqual(activeFilters(NO_FILTER), []);
  assert.deepEqual(activeFilters({ ...NO_FILTER, sort: "az" }), []);
});

test("lists each filter that is set, in toolbar order, with its words", () => {
  const found = activeFilters({
    status: "done",
    type: "series",
    year: "2015",
    group: "all",
    sort: "az",
  });
  assert.deepEqual(
    found.map((f) => [f.key, f.label, f.valueLabel]),
    [
      ["status", "Status", "Done"],
      ["type", "Type", "TV Series"],
      ["year", "Year", "2015"],
    ],
  );
});

test("clearing one leaves the rest; clearing all keeps the sort", () => {
  const all = {
    status: "done",
    type: "series",
    year: "2015",
    group: "all",
    sort: "za",
  } as const;
  assert.deepEqual(withoutFilter(all, "type"), { ...all, type: "all" });
  assert.deepEqual(withoutFilters(all), { ...NO_FILTER, sort: "za" });
});

test("a group filter shows the group's name, or Any group", () => {
  const groups = { g1: "Star Wars" };
  const named = activeFilters({ ...NO_FILTER, group: "g1" }, groups);
  assert.deepEqual(
    named.map((f) => [f.key, f.label, f.valueLabel]),
    [["group", "Group", "Star Wars"]],
  );
  const any = activeFilters({ ...NO_FILTER, group: "any" }, groups);
  assert.equal(any[0].valueLabel, "Any group");
});
