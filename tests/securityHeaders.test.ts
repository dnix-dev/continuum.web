import assert from "node:assert/strict";
import { test } from "node:test";
import { IMAGE_HOSTS } from "@/lib/imageHosts";
import { contentPolicy, securityHeaders } from "@/lib/securityHeaders";

test("every picture source is allowed to load", () => {
  const policy = contentPolicy(false);
  for (const host of IMAGE_HOSTS) {
    assert.ok(policy.includes(`https://${host}`), host);
  }
});

test("the live site is stricter than development", () => {
  assert.ok(!contentPolicy(false).includes("unsafe-eval"));
  assert.ok(contentPolicy(true).includes("unsafe-eval"));
  assert.ok(contentPolicy(false).includes("frame-ancestors 'none'"));
  const names = (development: boolean) =>
    securityHeaders(development).map((header) => header.key);
  assert.ok(names(false).includes("Strict-Transport-Security"));
  assert.ok(!names(true).includes("Strict-Transport-Security"));
});
