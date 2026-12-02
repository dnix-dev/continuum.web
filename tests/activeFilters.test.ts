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
    sort: "za",
  } as const;
  assert.deepEqual(withoutFilter(all, "type"), { ...all, type: "all" });
  assert.deepEqual(withoutFilters(all), { ...NO_FILTER, sort: "za" });
});
