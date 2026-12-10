import assert from "node:assert/strict";
import { test } from "node:test";
import {
  basedOn,
  listedInstead,
  repeats,
  type SharedEntry,
} from "@/lib/originals";

const group = (
  token: string,
  userId: string,
  sharedAt: number,
  titles: string[],
  from?: string,
): SharedEntry => ({
  token,
  userId,
  creator: userId,
  sharedAt,
  titles,
  from,
});
const map = (...entries: SharedEntry[]) =>
  new Map(entries.map((entry) => [entry.token, entry]));

test("a copy of a copy is credited to the first", () => {
  const c = group("c", "cat", 3, ["1"], "b");
  const all = map(
    group("a", "ann", 1, ["1"]),
    group("b", "bo", 2, ["1"], "a"),
    c,
  );
  assert.equal(basedOn(c, all)?.token, "a");
});

test("no credit once the original link is gone, or for your own", () => {
  const copy = group("b", "bo", 2, ["1"], "gone");
  assert.equal(basedOn(copy, map(copy)), undefined);
  const own = group("b", "ann", 2, ["1"], "a");
  assert.equal(basedOn(own, map(group("a", "ann", 1, ["1"]), own)), undefined);
});

test("identical groups show once: the original, however late re-shared", () => {
  const all = map(
    group("a", "ann", 9, ["1", "2"]),
    group("b", "bo", 2, ["2", "1"], "a"),
  );
  assert.deepEqual([...repeats(all)], ["b"]);
});

test("without a record, the one shared first shows", () => {
  const all = map(
    group("a", "ann", 5, ["1"]),
    group("b", "bo", 2, ["1"]),
    group("c", "cat", 1, ["1", "2"]),
  );
  assert.deepEqual([...repeats(all)], ["a"]);
});

test("following each other, only the later one is credited", () => {
  const a = group("a", "ann", 1, ["1"], "b");
  const b = group("b", "bo", 2, ["1"], "a");
  const all = map(a, b);
  assert.equal(basedOn(a, all), undefined);
  assert.equal(basedOn(b, all)?.token, "a");
});

test("what is listed instead, shared already or not yet", () => {
  const first = group("a", "ann", 1, ["1", "2"]);
  const all = map(first);
  assert.equal(
    listedInstead(group("new", "bo", 9, ["2", "1"]), all)?.token,
    "a",
  );
  assert.equal(listedInstead(group("new", "bo", 9, ["1"]), all), undefined);
  assert.equal(listedInstead(first, all), undefined);
});

test("a group reached by link only neither shows nor hides another", () => {
  const all = map(
    { ...group("a", "ann", 1, ["1"]), linkOnly: true },
    group("b", "bo", 2, ["1"]),
  );
  assert.deepEqual([...repeats(all)], []);
});
