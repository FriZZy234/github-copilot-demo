import test from "node:test";
import assert from "node:assert/strict";

import {
  CAPABILITIES,
  buildWorkflow,
  filterCapabilities,
} from "../src/app.js";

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

test("builds a complete workflow for each supported scenario", () => {
  for (const scenario of ["feature", "bugfix", "documentation"]) {
    const workflow = buildWorkflow(scenario);

    assert.ok(workflow.label);
    assert.equal(workflow.steps.length, 6);
    assert.match(workflow.steps.join(" "), /branch/i);
    assert.match(workflow.steps.join(" "), /commit/i);
    assert.match(workflow.steps.join(" "), /Pull Request/i);
  }
});

test("returns a defensive copy of workflow steps", () => {
  const firstResult = buildWorkflow("feature");
  firstResult.steps.pop();

  assert.equal(buildWorkflow("feature").steps.length, 6);
});

test("rejects unsupported workflow scenarios", () => {
  assert.throws(
    () => buildWorkflow("deployment"),
    /Scenariul "deployment" nu este suportat/,
  );
});
