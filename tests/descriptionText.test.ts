import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  descriptionParagraphs,
  flowDescription,
  tidyDescription,
} from "@/lib/descriptionText";

describe("description text", () => {
  test("collapses runs of blank lines and trailing spaces", () => {
    assert.equal(tidyDescription("  a  \r\n\r\n\r\n\r\nb \n"), "a\n\nb");
    assert.equal(tidyDescription("a\n \n \nb"), "a\n\nb");
  });

  test("the clamped view is one paragraph", () => {
    assert.equal(flowDescription(tidyDescription("a\n\n\nb\nc")), "a b c");
  });

  test("the open view keeps paragraphs and single breaks", () => {
    assert.deepEqual(descriptionParagraphs(tidyDescription("a\nb\n\n\n\nc")), [
      ["a", "b"],
      ["c"],
    ]);
  });
});
