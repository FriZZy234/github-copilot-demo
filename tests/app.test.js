import test from "node:test";
import assert from "node:assert/strict";

import {
  CAPABILITIES,
  buildWorkflow,
  calculateWorkflowProgress,
  filterCapabilities,
  loadWorkflowProgress,
  normalizeCompletedSteps,
  saveWorkflowProgress,
} from "../src/app.js";

function createMemoryStorage() {
  const values = new Map();

  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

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

test("normalizes completed workflow steps", () => {
  assert.deepEqual(normalizeCompletedSteps([4, 1, 4], 6), [1, 4]);
  assert.throws(
    () => normalizeCompletedSteps([6], 6),
    /in afara fluxului/,
  );
  assert.throws(
    () => normalizeCompletedSteps({}, 6),
    /trebuie sa fie iterabili/,
  );
});

test("calculates workflow completion progress", () => {
  assert.deepEqual(calculateWorkflowProgress([0, 2, 5], 6), {
    completedCount: 3,
    totalCount: 6,
    percentage: 50,
  });
  assert.deepEqual(calculateWorkflowProgress([], 0), {
    completedCount: 0,
    totalCount: 0,
    percentage: 0,
  });
});

test("persists progress independently for each workflow scenario", () => {
  const storage = createMemoryStorage();

  assert.deepEqual(
    saveWorkflowProgress(storage, "feature", new Set([3, 1, 3])),
    [1, 3],
  );
  saveWorkflowProgress(storage, "bugfix", [0]);

  assert.deepEqual(loadWorkflowProgress(storage, "feature"), [1, 3]);
  assert.deepEqual(loadWorkflowProgress(storage, "bugfix"), [0]);
  assert.deepEqual(loadWorkflowProgress(storage, "documentation"), []);
});

test("rejects malformed persisted progress", () => {
  assert.throws(
    () =>
      loadWorkflowProgress(
        {
          getItem() {
            return "{not-json";
          },
        },
        "feature",
      ),
    /nu este JSON valid/,
  );
  assert.throws(
    () =>
      loadWorkflowProgress(
        {
          getItem() {
            return "[6]";
          },
        },
        "feature",
      ),
    /contine pasi invalizi/,
  );
});
