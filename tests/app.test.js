import test from "node:test";
import assert from "node:assert/strict";

import { CAPABILITIES, filterCapabilities } from "../src/app.js";

test("returns every capability for an empty query", () => {
  assert.deepEqual(filterCapabilities(""), CAPABILITIES);
  assert.deepEqual(filterCapabilities("   "), CAPABILITIES);
});

test("matches titles without depending on letter casing", () => {
  const results = filterCapabilities("TESTE");

  assert.equal(results.length, 1);
  assert.equal(results[0].title, "Adauga teste");
});

test("matches tags and descriptions", () => {
  assert.equal(filterCapabilities("pull request").length, 1);
  assert.equal(filterCapabilities("cazurile limita").length, 1);
});

test("requires every search term to match the same capability", () => {
  assert.equal(filterCapabilities("git documentate").length, 1);
  assert.equal(filterCapabilities("git architecture").length, 0);
});
