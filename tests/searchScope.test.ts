import assert from "node:assert/strict";
import { test } from "node:test";
import { parseScope } from "@/lib/searchScope";

test("an unknown scope searches everything", () => {
  assert.equal(parseScope("read"), "read");
  assert.equal(parseScope("watch"), "watch");
  for (const bad of ["tv", "", null, undefined, 1, ["read"]]) {
    assert.equal(parseScope(bad), "all");
  }
});
