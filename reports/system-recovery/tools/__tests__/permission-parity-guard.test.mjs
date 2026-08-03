import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runGuard, REQUIRED_ALLOWLIST_FIELDS } from "../permission-parity-guard.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOOD = path.join(__dirname, "..", "fixtures", "permission-parity", "good");
const BAD = path.join(__dirname, "..", "fixtures", "permission-parity", "bad");

const emptyAllowlist = { entries: [] };

function fixtureRoots(dir) {
  return { backendRoot: path.join(dir, "backend"), frontendRoot: path.join(dir, "frontend") };
}

test("known-good fixture passes: the only enforced permission has a frontend constant", () => {
  const res = runGuard({ ...fixtureRoots(GOOD), allowlist: emptyAllowlist });
  assert.deepEqual(res.violations, [], `unexpected violations: ${JSON.stringify(res.violations, null, 2)}`);
});

test("known-bad fixture fails: widgets.delete has no frontend constant", () => {
  const res = runGuard({ ...fixtureRoots(BAD), allowlist: emptyAllowlist });
  assert.equal(res.violations.length, 1, `expected exactly 1 violation, got ${JSON.stringify(res.violations, null, 2)}`);
  assert.equal(res.violations[0].permission, "widgets.delete");
  assert.ok(res.violations[0].backendSites.length > 0, "backend site not recorded");
});

test("known-bad fixture: widgets.view is not flagged (it has a frontend constant)", () => {
  const res = runGuard({ ...fixtureRoots(BAD), allowlist: emptyAllowlist });
  assert.ok(!res.violations.some((v) => v.permission === "widgets.view"));
});

test("a complete allowlist entry suppresses exactly its own permission", () => {
  const allowlist = {
    entries: [
      {
        permission: "widgets.delete",
        classification: "fixture",
        reason: "fixture: proves a complete entry suppresses one permission only",
        owner: "recovery-fixture",
      },
    ],
  };
  const res = runGuard({ ...fixtureRoots(BAD), allowlist });
  assert.equal(res.allowlistErrors.length, 0);
  assert.equal(res.allowed, 1);
  assert.equal(res.violations.length, 0);
});

test("an incomplete allowlist entry grants nothing and is itself reported", () => {
  for (const field of REQUIRED_ALLOWLIST_FIELDS) {
    const entry = {
      permission: "widgets.delete",
      classification: "fixture",
      reason: "r",
      owner: "o",
    };
    delete entry[field];
    const res = runGuard({ ...fixtureRoots(BAD), allowlist: { entries: [entry] } });
    assert.equal(res.allowlistErrors.length, 1, `missing '${field}' should be reported`);
    assert.deepEqual(res.allowlistErrors[0].missing, [field]);
    assert.equal(res.allowed, 0);
    assert.ok(res.violations.some((v) => v.permission === "widgets.delete"));
  }
});

// ------------------------------------------------------------------ live repo --

test("the real repo's current allowlist has no invalid entries and no unjustified violations", () => {
  const res = runGuard();
  assert.deepEqual(res.allowlistErrors, [], `invalid allowlist entries: ${JSON.stringify(res.allowlistErrors, null, 2)}`);
  assert.deepEqual(res.violations, [], `unjustified missing frontend permission constants: ${JSON.stringify(res.violations, null, 2)}`);
});
