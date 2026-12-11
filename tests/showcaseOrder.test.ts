import assert from "node:assert/strict";
import { test } from "node:test";
import type { TrendingTitle } from "@/lib/landingData";
import { showcaseOrder, showcaseStatus } from "@/lib/showcaseOrder";

const title = (id: string, extra: Partial<TrendingTitle> = {}) =>
  ({ id, type: "series", released: true, ...extra }) as TrendingTitle;
const place = { next: "Chapter 5", unwatched: 5 };

test("the slider opens on where you left off", () => {
  const ordered = showcaseOrder([
    title("a"),
    title("b", { place }),
    title("c", { place, released: false }),
    title("d", { place }),
  ]);
  assert.equal(ordered.map((one) => one.id).join(""), "bdac");
  assert.equal(showcaseStatus(ordered[0], 0), "watching");
});

test("an unreleased title is never shown as seen", () => {
  assert.equal(showcaseStatus(title("a", { released: false }), 0), "new");
  assert.equal(showcaseStatus(title("a"), 0), "done");
  assert.equal(showcaseStatus(title("a"), 2), "new");
});

test("something watched and something read come first", () => {
  const ordered = showcaseOrder([
    title("a", { place }),
    title("b", { place }),
    title("c", { place, type: "manhwa" }),
  ]);
  assert.equal(ordered.map((one) => one.id).join(""), "acb");
});
