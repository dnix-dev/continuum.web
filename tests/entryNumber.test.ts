import assert from "node:assert/strict";
import { test } from "node:test";
import { insertByNumber } from "@/lib/customMedia";
import { numberAfter, readEntryNumber } from "@/lib/entryNumber";
import { parseOp } from "@/server/library/validate";
import type { Entry } from "@/types/media";

test("decimal chapter numbers are read, to two places", () => {
  assert.equal(readEntryNumber("552.1"), 552.1);
  assert.equal(readEntryNumber(" 552,2 "), 552.2);
  assert.equal(readEntryNumber("0"), 0);
  for (const bad of ["", ".5", "5.", "1.234", "-1", "1e3", "100000", "a"]) {
    assert.equal(readEntryNumber(bad), undefined, bad);
  }
});

test("the next one offered follows the same kind", () => {
  assert.equal(numberAfter(552), 553);
  assert.equal(numberAfter(552.1), 552.2);
  assert.equal(numberAfter(552.9), 553);
  assert.equal(numberAfter(10.05), 10.06);
});

test("a decimal sits between its neighbours", () => {
  const entry = (number: number) => ({ id: `${number}`, number }) as Entry;
  let list = [entry(552), entry(553)];
  for (const number of [552.2, 552.1]) {
    list = insertByNumber(list, entry(number));
  }
  assert.deepEqual(
    list.map((one) => one.number),
    [552, 552.1, 552.2, 553],
  );
});

test("the server takes decimals but not finer ones", () => {
  const add = (number: number) =>
    parseOp({ type: "addEntry", itemId: "i", entryId: "e", number, title: "" });
  assert.doesNotThrow(() => add(552.1));
  assert.throws(() => add(552.123));
  assert.throws(() => add(-0.1));
});
