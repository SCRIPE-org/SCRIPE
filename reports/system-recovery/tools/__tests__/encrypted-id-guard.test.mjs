import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runGuard, REQUIRED_ALLOWLIST_FIELDS } from "../encrypted-id-guard.mjs";
import { scanBackend } from "../scan-encrypted-id-boundaries.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOOD = path.join(__dirname, "..", "fixtures", "encrypted-id", "good");
const BAD = path.join(__dirname, "..", "fixtures", "encrypted-id", "bad");

const emptyAllowlist = { entries: [] };

// ---------------------------------------------------------------- known-good --

test("known-good fixture passes: TryDecrypt, string literals, comments, foreign receivers", () => {
  const res = runGuard({ backendRoot: GOOD, allowlist: emptyAllowlist });
  assert.deepEqual(res.violations, [], `unexpected violations: ${JSON.stringify(res.violations, null, 2)}`);
});

test("false positive: a throwing decode inside a test project is not a guarded boundary", () => {
  const rows = scanBackend(GOOD, ["tests"]);
  assert.equal(rows.length, 1, "the test-project decode should still be inventoried");
  assert.equal(rows[0].layer, "test");
  assert.equal(rows[0].disposition, "TEST_TOOLING");
  const res = runGuard({ backendRoot: GOOD, subdirs: ["tests"], allowlist: emptyAllowlist });
  assert.deepEqual(res.violations, []);
});

test("false positive: TryDecrypt is never reported", () => {
  const rows = scanBackend(GOOD, ["src"]);
  assert.equal(rows.filter((r) => r.argExpression === "id" && r.decoder === "Decrypt").length, 0);
});

// ----------------------------------------------------------------- known-bad --

test("known-bad fixture fails, and every modelled defect shape is caught", () => {
  const res = runGuard({ backendRoot: BAD, allowlist: emptyAllowlist });
  const at = (file, arg) => res.violations.find((v) => v.file.endsWith(file) && v.arg.replace(/\s+/g, "") === arg);

  assert.ok(res.violations.length >= 9, `expected >= 9 violations, got ${res.violations.length}`);

  // controller layer
  assert.ok(at("BadController.cs", "id"), "route parameter decode not caught");
  assert.ok(at("BadController.cs", "tenantId"), "aliased receiver (_enc) decode not caught");
  assert.ok(at("BadController.cs", "request.ParentId"), "body DTO decode not caught");
  assert.ok(at("BadController.cs", "x"), "bulk collection element decode not caught");

  // application layer
  assert.ok(at("UpdateFixtureCommandHandler.cs", "request.Id"), "command field decode not caught");
  assert.ok(at("UpdateFixtureCommandHandler.cs", "request.ParentId"), "nested reference decode not caught");

  // background layer, persisted value
  assert.ok(at("FixtureReconcileJob.cs", "row.EncryptedOwnerId"), "background persisted decode not caught");
});

test("false negative: multi-line invocation is caught", () => {
  const rows = scanBackend(BAD, ["src"]);
  const multiline = rows.find((r) => r.file.endsWith("BadController.cs") && r.containingMethod === "Update");
  assert.ok(multiline, "multi-line Decrypt( was not inventoried");
  assert.equal(multiline.argExpression, "request.ParentId", "argument must be recovered across the line break");
  assert.equal(multiline.inputSource, "request DTO");
});

test("false negative: `this.`-qualified receiver is caught", () => {
  const res = runGuard({ backendRoot: BAD, allowlist: emptyAllowlist });
  const del = res.violations.find((v) => v.member === "BadController.Delete");
  assert.ok(del, "this._idEncryption.Decrypt(id) was not caught");
  assert.equal(del.operationType, "delete");
});

test("controller input source and operation type are derived, not guessed", () => {
  const rows = scanBackend(BAD, ["src"]);
  const get = rows.find((r) => r.containingMethod === "Get" && r.argExpression === "id");
  assert.equal(get.inputSource, "route");
  assert.equal(get.operationType, "read");
  const search = rows.find((r) => r.containingMethod === "Search");
  assert.equal(search.inputSource, "query");
  const create = rows.find((r) => r.containingMethod === "Create");
  assert.equal(create.inputSource, "request DTO");
  assert.equal(create.mutatesState, true);
});

// ---------------------------------------------------------------- allowlist ---

test("a complete allowlist entry suppresses exactly its own member", () => {
  const allowlist = {
    entries: [
      {
        file: "src/Modules/Fixture/Fixture.Infrastructure/BackgroundJobs/FixtureReconcileJob.cs",
        member: "FixtureReconcileJob.RunAsync",
        reason: "fixture: proves a complete entry suppresses one member only",
        trustedSource: "values written by this module's own writer path",
        invariant: "rows are re-encrypted during key rotation before the job runs",
        owner: "recovery-fixture",
        removalCondition: "delete with the fixture",
      },
    ],
  };
  const res = runGuard({ backendRoot: BAD, allowlist });
  assert.equal(res.allowlistErrors.length, 0);
  assert.equal(res.allowed, 1);
  assert.equal(res.violations.filter((v) => v.file.endsWith("FixtureReconcileJob.cs")).length, 0);
  assert.ok(res.violations.length > 0, "other members must still fail");
});

test("an incomplete allowlist entry grants nothing and is itself reported", () => {
  for (const field of REQUIRED_ALLOWLIST_FIELDS) {
    const entry = {
      file: "src/Modules/Fixture/Fixture.Infrastructure/BackgroundJobs/FixtureReconcileJob.cs",
      member: "FixtureReconcileJob.RunAsync",
      reason: "r", trustedSource: "t", invariant: "i", owner: "o",
    };
    delete entry[field];
    const res = runGuard({ backendRoot: BAD, allowlist: { entries: [entry] } });
    assert.equal(res.allowlistErrors.length, 1, `missing '${field}' should be reported`);
    assert.deepEqual(res.allowlistErrors[0].missing, [field]);
    assert.equal(res.allowed, 0);
    assert.ok(
      res.violations.some((v) => v.file.endsWith("FixtureReconcileJob.cs")),
      `missing '${field}' must not suppress the site`
    );
  }
});
