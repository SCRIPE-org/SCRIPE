import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runGuard, REQUIRED_ALLOWLIST_FIELDS } from "../pagination-dto-shape-guard.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOOD = path.join(__dirname, "..", "fixtures", "pagination-dto-shape", "good");
const BAD = path.join(__dirname, "..", "fixtures", "pagination-dto-shape", "bad");

const emptyAllowlist = { entries: [] };

// ---------------------------------------------------------------- known-good --

test("known-good fixture passes: correct wire types, a JSDoc-commented field, a legitimate page-named output type, and a correctly-named nested-generic wrapper", () => {
  const res = runGuard({ frontendRoot: GOOD, allowlist: emptyAllowlist });
  assert.deepEqual(res.violations, [], `unexpected violations: ${JSON.stringify(res.violations, null, 2)}`);
  assert.ok(res.scanned >= 4, "should have inventoried all 4 pagination-shaped interfaces in the fixture");
});

// ----------------------------------------------------------------- known-bad --

test("known-bad fixture fails: the plain, JSDoc-commented, AND nested-generic wrong wire types are all caught", () => {
  const res = runGuard({ frontendRoot: BAD, allowlist: emptyAllowlist });
  assert.equal(res.violations.length, 3, `expected exactly 3 violations, got ${JSON.stringify(res.violations, null, 2)}`);

  const plain = res.violations.find((v) => v.interfaceName === "GadgetListResponseJson");
  assert.ok(plain, "plain (no-comment) wrong wire type not caught");
  assert.ok(plain.wireUsageSites.length > 0, "wire usage site not recorded");

  const commented = res.violations.find((v) => v.interfaceName === "GadgetPagedResult");
  assert.ok(commented, "JSDoc-commented wrong wire type not caught — the comment-tolerant regex must still match");

  const wrapped = res.violations.find((v) => v.interfaceName === "GadgetPagedWrapper");
  assert.ok(
    wrapped,
    "nested-generic wire call (.get<GadgetPagedWrapper<GadgetJson>>) not caught — WIRE_CALL_RE must resolve the outer name through the nesting"
  );
  assert.ok(wrapped.wireUsageSites.length > 0, "nested-generic wire usage site not recorded");
});

// ---------------------------------------------------------------- allowlist ---

test("a complete allowlist entry suppresses exactly its own interface+file", () => {
  const badFile = "reports/system-recovery/tools/fixtures/pagination-dto-shape/bad/src/GadgetModel.ts";
  const allowlist = {
    entries: [
      {
        interfaceName: "GadgetListResponseJson",
        file: badFile,
        classification: "fixture",
        reason: "fixture: proves a complete entry suppresses one interface only",
        owner: "recovery-fixture",
      },
    ],
  };
  const res = runGuard({ frontendRoot: BAD, allowlist });
  assert.equal(res.allowlistErrors.length, 0);
  assert.equal(res.allowed, 1);
  assert.equal(res.violations.filter((v) => v.interfaceName === "GadgetListResponseJson").length, 0);
  assert.equal(res.violations.length, 2, "GadgetPagedResult and GadgetPagedWrapper must still fail");
  assert.deepEqual(
    res.violations.map((v) => v.interfaceName).sort(),
    ["GadgetPagedResult", "GadgetPagedWrapper"]
  );
});

test("an incomplete allowlist entry grants nothing and is itself reported", () => {
  const badFile = "reports/system-recovery/tools/fixtures/pagination-dto-shape/bad/src/GadgetModel.ts";
  for (const field of REQUIRED_ALLOWLIST_FIELDS) {
    const entry = {
      interfaceName: "GadgetListResponseJson",
      file: badFile,
      classification: "fixture",
      reason: "r",
      owner: "o",
    };
    delete entry[field];
    const res = runGuard({ frontendRoot: BAD, allowlist: { entries: [entry] } });
    assert.equal(res.allowlistErrors.length, 1, `missing '${field}' should be reported`);
    assert.deepEqual(res.allowlistErrors[0].missing, [field]);
    assert.equal(res.allowed, 0);
    assert.ok(
      res.violations.some((v) => v.interfaceName === "GadgetListResponseJson"),
      `missing '${field}' must not suppress the site`
    );
  }
});

// ------------------------------------------------------------------ live repo --

test("the real repo has zero unjustified page/pageNumber mismatches (F-21/F-22 fix stays fixed)", () => {
  const res = runGuard();
  assert.deepEqual(res.allowlistErrors, [], `invalid allowlist entries: ${JSON.stringify(res.allowlistErrors, null, 2)}`);
  assert.deepEqual(res.violations, [], `regression of F-21/F-22: ${JSON.stringify(res.violations, null, 2)}`);
});
