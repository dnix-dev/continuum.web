import assert from "node:assert/strict";
import { test } from "node:test";
import { PAGE_SIZE, pageOf } from "@/server/admin/paging";

test("the page asked for is kept within what there is", () => {
  const total = PAGE_SIZE * 2 + 1;
  assert.deepEqual(
    [NaN, -4, 2, 99].map((wanted) => pageOf(total, wanted).page),
    [1, 1, 2, 3],
  );
  assert.equal(pageOf(total, 3).skip, PAGE_SIZE * 2);
  assert.equal(pageOf(0, 5).pages, 1);
});
