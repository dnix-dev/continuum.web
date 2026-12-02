import assert from "node:assert/strict";
import { test } from "node:test";
import type { View } from "@/context/ViewProvider";
import { hashToView, viewToHash } from "@/lib/viewUrl";

const views: View[] = [
  { name: "home" },
  { name: "library" },
  { name: "library", type: "series" },
  { name: "library", type: "custom:watch:episode:My: Show" },
  { name: "library", group: "any" },
  { name: "library", type: "series", group: "g 1" },
  { name: "categories" },
  { name: "monthly" },
  { name: "settings" },
  { name: "search" },
  { name: "search", groupId: "g1", query: "breaking bad & more" },
  { name: "group", id: "abc123" },
  { name: "media", id: "xyz789" },
];

test("every screen survives being written to the address and read back", () => {
  for (const view of views) {
    const read = hashToView(viewToHash(view));
    // Missing options read back as undefined, which means the same.
    assert.deepEqual(JSON.parse(JSON.stringify(read)), view);
  }
});

test("the Dashboard has an empty address", () => {
  assert.equal(viewToHash({ name: "home" }), "");
});

test("an unknown or damaged address is the Dashboard", () => {
  for (const hash of [
    "",
    "#",
    "#/",
    "#/nope",
    "#/title/",
    "#/title/%E0%A4%A",
  ]) {
    assert.deepEqual(hashToView(hash), { name: "home" });
  }
});
