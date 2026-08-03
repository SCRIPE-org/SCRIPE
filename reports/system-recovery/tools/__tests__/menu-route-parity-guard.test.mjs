import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runGuard, REQUIRED_ALLOWLIST_FIELDS } from "../menu-route-parity-guard.mjs";
import { resolveFrontendPageRoutes } from "../scan-menu-route-parity.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOOD = path.join(__dirname, "..", "fixtures", "menu-route-parity", "good");
const BAD = path.join(__dirname, "..", "fixtures", "menu-route-parity", "bad");

const emptyAllowlist = { entries: [] };

function fixtureRoots(dir) {
  return { backendRoot: path.join(dir, "backend"), frontendRoot: path.join(dir, "frontend") };
}

test("known-good fixture passes: workspace HomeRoute and menu item Route both resolve to real pages", () => {
  const res = runGuard({ ...fixtureRoots(GOOD), allowlist: emptyAllowlist });
  assert.deepEqual(res.violations, [], `unexpected violations: ${JSON.stringify(res.violations, null, 2)}`);
});

test("route-group parenthetical folders are stripped when resolving frontend pages", () => {
  const routes = resolveFrontendPageRoutes(path.join(GOOD, "frontend"));
  assert.ok(routes.has("/widgets/settings"), "expected (modules)/(workspace-widgets) to be stripped from the URL");
  assert.ok(!routes.has("/(modules)/(workspace-widgets)/widgets/settings"), "route groups must not leak into the resolved URL");
});

test("known-bad fixture fails: declared routes with no matching page are caught", () => {
  const res = runGuard({ ...fixtureRoots(BAD), allowlist: emptyAllowlist });
  const routes = res.violations.map((v) => v.route).sort();
  assert.deepEqual(routes, ["/gadgets", "/gadgets/list"]);
});

test("a complete allowlist entry suppresses exactly its own route", () => {
  const allowlist = {
    entries: [
      {
        route: "/gadgets/list",
        classification: "fixture",
        reason: "fixture: proves a complete entry suppresses one route only",
        owner: "recovery-fixture",
      },
    ],
  };
  const res = runGuard({ ...fixtureRoots(BAD), allowlist });
  assert.equal(res.allowlistErrors.length, 0);
  assert.equal(res.allowed, 1);
  assert.equal(res.violations.length, 1);
  assert.equal(res.violations[0].route, "/gadgets");
});

test("an incomplete allowlist entry grants nothing and is itself reported", () => {
  for (const field of REQUIRED_ALLOWLIST_FIELDS) {
    const entry = {
      route: "/gadgets/list",
      classification: "fixture",
      reason: "r",
      owner: "o",
    };
    delete entry[field];
    const res = runGuard({ ...fixtureRoots(BAD), allowlist: { entries: [entry] } });
    assert.equal(res.allowlistErrors.length, 1, `missing '${field}' should be reported`);
    assert.deepEqual(res.allowlistErrors[0].missing, [field]);
    assert.equal(res.allowed, 0);
    assert.ok(res.violations.some((v) => v.route === "/gadgets/list"));
  }
});

test("the real repo's current allowlist has no invalid entries and no unjustified violations", () => {
  const res = runGuard();
  assert.deepEqual(res.allowlistErrors, [], `invalid allowlist entries: ${JSON.stringify(res.allowlistErrors, null, 2)}`);
  assert.deepEqual(res.violations, [], `unjustified menu/workspace routes missing a page: ${JSON.stringify(res.violations, null, 2)}`);
});
