import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runGuard, REQUIRED_ALLOWLIST_FIELDS } from "../api-contract-guard.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOOD = path.join(__dirname, "..", "fixtures", "api-contract", "good");
const BAD = path.join(__dirname, "..", "fixtures", "api-contract", "bad");

const emptyAllowlist = { entries: [] };

function fixtureRoots(dir) {
  return { backendRoot: path.join(dir, "backend"), frontendRoot: path.join(dir, "frontend") };
}

// ---------------------------------------------------------------- known-good --

test("known-good fixture passes: exact GET match and parameterized route match", () => {
  const res = runGuard({ ...fixtureRoots(GOOD), allowlist: emptyAllowlist });
  assert.deepEqual(res.violations, [], `unexpected violations: ${JSON.stringify(res.violations, null, 2)}`);
  assert.equal(res.scanned, 2, "both WIDGET_ENDPOINTS keys should be inventoried");
});

// ----------------------------------------------------------------- known-bad --

test("known-bad fixture fails, and both gated shapes are caught", () => {
  const res = runGuard({ ...fixtureRoots(BAD), allowlist: emptyAllowlist });
  assert.equal(res.violations.length, 2, `expected exactly 2 violations, got ${JSON.stringify(res.violations, null, 2)}`);

  const mismatch = res.violations.find((v) => v.key === "CREATE");
  assert.ok(mismatch, "METHOD_MISMATCH for CREATE not caught");
  assert.equal(mismatch.status, "METHOD_MISMATCH");
  assert.equal(mismatch.method, "POST");
  assert.match(mismatch.detail, /only for: GET/);

  const missing = res.violations.find((v) => v.key === "MISSING");
  assert.ok(missing, "NO_BACKEND_ROUTE for MISSING not caught");
  assert.equal(missing.status, "NO_BACKEND_ROUTE");
  assert.equal(missing.method, "GET");
});

test("known-bad fixture: the still-matching LIST key is not flagged", () => {
  const res = runGuard({ ...fixtureRoots(BAD), allowlist: emptyAllowlist });
  assert.ok(
    !res.violations.some((v) => v.key === "LIST"),
    "LIST still resolves to a real GET route and must not be reported"
  );
});

// ---------------------------------------------------------------- allowlist ---

test("a complete allowlist entry suppresses exactly its own constant+key", () => {
  const allowlist = {
    entries: [
      {
        constant: "WIDGET_ENDPOINTS",
        key: "MISSING",
        classification: "dead-frontend-code",
        reason: "fixture: proves a complete entry suppresses one key only",
        owner: "recovery-fixture",
        removalCondition: "delete with the fixture",
      },
    ],
  };
  const res = runGuard({ ...fixtureRoots(BAD), allowlist });
  assert.equal(res.allowlistErrors.length, 0);
  assert.equal(res.allowed, 1);
  assert.equal(res.violations.filter((v) => v.key === "MISSING").length, 0);
  assert.equal(res.violations.length, 1, "the CREATE method-mismatch must still fail");
  assert.equal(res.violations[0].key, "CREATE");
});

test("an incomplete allowlist entry grants nothing and is itself reported", () => {
  for (const field of REQUIRED_ALLOWLIST_FIELDS) {
    const entry = {
      constant: "WIDGET_ENDPOINTS",
      key: "MISSING",
      classification: "dead-frontend-code",
      reason: "r",
      owner: "o",
    };
    delete entry[field];
    const res = runGuard({ ...fixtureRoots(BAD), allowlist: { entries: [entry] } });
    assert.equal(res.allowlistErrors.length, 1, `missing '${field}' should be reported`);
    assert.deepEqual(res.allowlistErrors[0].missing, [field]);
    assert.equal(res.allowed, 0);
    assert.ok(
      res.violations.some((v) => v.key === "MISSING"),
      `missing '${field}' must not suppress the site`
    );
  }
});

// ------------------------------------------------------------------ live repo --

test("the real repo's current allowlist has no invalid entries", () => {
  const res = runGuard();
  assert.deepEqual(
    res.allowlistErrors,
    [],
    `manifests/api-contract-allowlist.json has incomplete entries: ${JSON.stringify(res.allowlistErrors, null, 2)}`
  );
});
