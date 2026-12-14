import assert from "node:assert/strict";
import { test } from "node:test";
import { spacedForms } from "@/lib/titleMatch";

test("a word typed as one finds the title written with a space", () => {
  assert.deepEqual(
    spacedForms("deathnote", [
      "Death Note",
      "Death Note: Relight",
      "Deathnote",
    ]),
    ["Death Note"],
  );
});

test("hyphens count as a break too, and a title is listed once", () => {
  assert.deepEqual(
    spacedForms("onepunchman", [
      "One-Punch Man",
      "one-punch man",
      "One Punch Man",
    ]),
    ["One-Punch Man", "One Punch Man"],
  );
});

test("a title with nothing to put back, or a typed space, gives none", () => {
  assert.deepEqual(spacedForms("naruto", ["Naruto"]), []);
  assert.deepEqual(spacedForms("death note", ["Death Note"]), []);
  assert.deepEqual(spacedForms("", ["Death Note"]), []);
});
