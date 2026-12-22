import { test } from "node:test";
import assert from "node:assert/strict";
import { versionedContentCache } from "./versioned-content-cache.ts";

test("reuses content for the same version and reloads after publication", async () => {
  let reads = 0;
  const load = versionedContentCache(async () => ++reads);
  assert.deepEqual(await Promise.all([load("1"), load("1")]), [1, 1]);
  assert.equal(await load("2"), 2);
  assert.equal(await load("2"), 2);
  assert.equal(await load(null), 3);
  assert.equal(await load(null), 4);
});

test("a failed query can be retried for the same version", async () => {
  let reads = 0;
  const load = versionedContentCache(async () => {
    if (++reads === 1) throw new Error("unavailable");
    return reads;
  });
  await assert.rejects(load("2"));
  assert.equal(await load("2"), 2);
});
