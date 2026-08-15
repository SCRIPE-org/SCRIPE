import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runGuard, REQUIRED_ALLOWLIST_FIELDS } from "../crud-action-wiring-guard.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOOD = path.join(__dirname, "..", "fixtures", "crud-action-wiring", "good");
const BAD = path.join(__dirname, "..", "fixtures", "crud-action-wiring", "bad");

const emptyAllowlist = { entries: [] };

test("known-good fixture passes: getActions, renderActions, a direct actions prop, and a legitimate read-only view are all accepted", () => {
  const res = runGuard({ frontendRoot: GOOD, allowlist: emptyAllowlist });
  assert.deepEqual(res.violations, [], `unexpected violations: ${JSON.stringify(res.violations, null, 2)}`);
});

test("known-bad fixture fails: createFields/editFields with no wiring at all is caught", () => {
  const res = runGuard({ frontendRoot: BAD, allowlist: emptyAllowlist });
  assert.equal(res.violations.length, 1, `expected exactly 1 violation, got ${JSON.stringify(res.violations, null, 2)}`);
  assert.match(res.violations[0].file, /GadgetListView\.tsx$/);
});

test("a complete allowlist entry suppresses exactly its own file", () => {
  const res = runGuard({
    frontendRoot: BAD,
    allowlist: {
      entries: [
        {
          file: "bad/src/GadgetListView.tsx",
          classification: "fixture",
          reason: "fixture: proves a complete entry suppresses one file only",
          owner: "recovery-fixture",
        },
      ],
    },
  });
  assert.equal(res.allowlistErrors.length, 0);
  assert.equal(res.allowed, 1);
  assert.equal(res.violations.length, 0);
});

test("an incomplete allowlist entry grants nothing and is itself reported", () => {
  for (const field of REQUIRED_ALLOWLIST_FIELDS) {
    const entry = {
      file: "bad/src/GadgetListView.tsx",
      classification: "fixture",
      reason: "r",
      owner: "o",
    };
    delete entry[field];
    const res = runGuard({ frontendRoot: BAD, allowlist: { entries: [entry] } });
    assert.equal(res.allowlistErrors.length, 1, `missing '${field}' should be reported`);
    assert.deepEqual(res.allowlistErrors[0].missing, [field]);
    assert.equal(res.allowed, 0);
    assert.equal(res.violations.length, 1);
  }
});

test("the real repo has zero unjustified files missing action wiring (F-23 fix stays fixed)", () => {
  const res = runGuard();
  assert.deepEqual(res.allowlistErrors, [], `invalid allowlist entries: ${JSON.stringify(res.allowlistErrors, null, 2)}`);
  assert.deepEqual(res.violations, [], `regression of F-23: ${JSON.stringify(res.violations, null, 2)}`);
});
