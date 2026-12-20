import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

// Left to itself, a formatter follows the browser's language, and the page
// comes out half translated.
const BROWSERS_LANGUAGE =
  /toLocale(Date|Time)?String\(\s*(\)|undefined|\[\])|Intl\.(RelativeTimeFormat|DateTimeFormat|NumberFormat|PluralRules)\(\s*(\)|undefined|\[\])/;

test("no date or number follows the browser's language", () => {
  const found = readdirSync("src", { recursive: true, encoding: "utf8" })
    .filter((path) => /\.tsx?$/.test(path) && !path.includes("generated"))
    .filter((path) =>
      BROWSERS_LANGUAGE.test(readFileSync(join("src", path), "utf8")),
    );
  assert.deepEqual(found, []);
});
