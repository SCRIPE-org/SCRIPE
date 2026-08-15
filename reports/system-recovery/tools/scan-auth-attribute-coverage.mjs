#!/usr/bin/env node
/**
 * SCRIPE System Recovery — backend controller auth-attribute-coverage scanner.
 *
 * Finds every Host API controller action (same `src/Host/API/Controllers/**\/*.cs`
 * scope as generate-manifests.mjs's parseControllers) that carries NEITHER an
 * `[Authorize]`-family attribute NOR `[AllowAnonymous]`, at class or method
 * level.
 *
 * Why this is a real gap and not a style nit: this backend registers
 * authorization with `services.AddAuthorization()` and NO `FallbackPolicy`
 * (confirmed by direct read of `Identity.Infrastructure/DependencyInjection.cs`
 * and `DynamicPermissionPolicyProvider.GetFallbackPolicyAsync`, which delegates
 * straight to the framework's own `DefaultAuthorizationPolicyProvider` with no
 * override), and the only global MVC filters registered
 * (`Host/API/Extensions/ServiceExtensions.cs`) are `RestrictedFieldsAuthorizationFilter`
 * (field-level redaction) and `InternalServiceOnlyFilter` (opt-in, keyed off
 * `[InternalServiceOnly]` itself). So an action with no `[Authorize]`-family
 * attribute and no `[AllowAnonymous]` is not "undocumented" — it is genuinely
 * anonymous-reachable at runtime, ASP.NET Core's own default when nothing
 * says otherwise.
 *
 * Independently re-implements generate-manifests.mjs's parseControllers walk
 * (same multi-line attribute-block accumulation by bracket depth — see that
 * file's own comment for why a naive line scan silently drops actions) rather
 * than importing it, because parseControllers' own `authorize`/`allowAnonymous`
 * fields only recognize literal class-level `[Authorize]` text and
 * class-or-method `[AllowAnonymous]` — they do not recognize
 * `[AdminOnly]`/`[UserOnly]`/`[Authenticated]`/`[PermissionRequired(...)]` as
 * satisfying "has an auth decision", even though all four are real
 * `AuthorizeAttribute` subclasses (confirmed: `Core.Application.Authorization
 * .AuthorizationAttributes.cs` is the complete, only, set of `AuthorizeAttribute`
 * subclasses in the backend — repo-wide grep for `: AuthorizeAttribute` finds
 * no others). Reusing those fields as-is would make every action guarded by
 * one of those four attributes a false positive here.
 *
 * `[InternalServiceOnly]` itself is not in the recognized set below: it is not
 * an `AuthorizeAttribute` and every real usage in this codebase (confirmed by
 * grep) already pairs it with `[AllowAnonymous]`, so `[AllowAnonymous]` alone
 * already covers those actions without special-casing it.
 *
 * Usage:  node reports/system-recovery/tools/scan-auth-attribute-coverage.mjs
 */

import fs from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
export const BACKEND = path.join(ROOT, "SCRIPE-Backend");

const SKIP_DIRS = new Set(["node_modules", "bin", "obj", ".next", ".git", "dist", "coverage"]);

function walk(dir, filter, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) walk(path.join(dir, e.name), filter, acc);
    } else if (filter(e.name)) {
      acc.push(path.join(dir, e.name));
    }
  }
  return acc;
}

/**
 * Every attribute name that, applied at class or method level, records an
 * explicit auth decision (protected, one way or another). Kept in sync with
 * Core.Application.Authorization.AuthorizationAttributes.cs — see file doc
 * comment above for how that sync was verified.
 */
export const AUTHORIZE_FAMILY = ["Authorize", "AdminOnly", "UserOnly", "Authenticated", "PermissionRequired"];
export const ALLOW_ANONYMOUS = "AllowAnonymous";

/** Matches `[Name`, `[Name(...)]`, or `, Name` (a non-first attribute sharing
 *  one bracket) for any of the given attribute names, anchored so it can't
 *  match a longer identifier that merely starts with the same word
 *  (`\b` after the name rejects `[AuthorizeSomethingElse]`). */
function hasAnyAttr(text, names) {
  const re = new RegExp(`[[,]\\s*(${names.join("|")})\\b`);
  return re.test(text);
}

/**
 * Walks every controller class exactly like generate-manifests.mjs's
 * parseControllers (see that file's comment for why bracket-depth tracking is
 * required to keep multi-line attributes attached to the action they precede),
 * emitting one row per HTTP-verb-attributed public action.
 */
export function scanControllerActions(backendRoot = BACKEND) {
  const controllersRoot = path.join(backendRoot, "src/Host/API/Controllers");
  const files = walk(controllersRoot, (n) => n.endsWith(".cs"));
  const actions = [];

  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    const relFile = path.relative(backendRoot, file).replace(/\\/g, "/");

    const classIdx = lines.findIndex((l) => /^\s*(public|internal)\s+(sealed\s+)?(partial\s+)?class\s+\w+/.test(l));
    if (classIdx === -1) continue;
    const header = lines.slice(0, classIdx).join("\n");

    const controller = (lines[classIdx].match(/class\s+(\w+)/) || [])[1] || path.basename(file, ".cs");
    const module = (header.match(/\[BelongsToModule\(\s*"([^"]+)"\s*\)\]/) || [])[1] || null;
    const classHasAuthorize = hasAnyAttr(header, AUTHORIZE_FAMILY);
    const classHasAllowAnonymous = hasAnyAttr(header, [ALLOW_ANONYMOUS]);

    let pending = [];
    let attrDepth = 0;
    for (let i = classIdx + 1; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      const delta = (line.match(/[[(]/g) || []).length - (line.match(/[\])]/g) || []).length;

      if (attrDepth > 0) {
        pending.push({ text: trimmed, line: i + 1 });
        attrDepth += delta;
        if (attrDepth < 0) attrDepth = 0;
        continue;
      }

      if (trimmed.startsWith("[")) {
        pending.push({ text: trimmed, line: i + 1 });
        if (delta > 0) attrDepth = delta; // attribute continues on following lines
        continue;
      }

      const sig = trimmed.match(
        /^public\s+(?:async\s+)?(?:Task<[^>]*>|Task|IActionResult|ActionResult(?:<[^>]*>)?|void|\w+)\s+(\w+)\s*\(/
      );
      if (!sig) {
        if (trimmed !== "" && !trimmed.startsWith("//") && !trimmed.startsWith("///") && !trimmed.startsWith("*")) pending = [];
        continue;
      }

      const attrs = pending.map((p) => p.text).join("\n");
      const verbMatch = attrs.match(/\[Http(Get|Post|Put|Patch|Delete|Head|Options)(?:\(\s*"([^"]*)"\s*\))?(?:\(\s*\))?\]/);
      if (!verbMatch) { pending = []; continue; }

      const methodHasAuthorize = hasAnyAttr(attrs, AUTHORIZE_FAMILY);
      const methodHasAllowAnonymous = hasAnyAttr(attrs, [ALLOW_ANONYMOUS]);
      const allowAnonymous = classHasAllowAnonymous || methodHasAllowAnonymous;
      const hasAuthorize = classHasAuthorize || methodHasAuthorize;

      actions.push({
        module,
        controller,
        action: sig[1],
        httpMethod: verbMatch[1].toUpperCase(),
        hasAuthAttribute: hasAuthorize || allowAnonymous,
        allowAnonymous,
        file: relFile,
        line: pending[0]?.line ?? i + 1,
      });
      pending = [];
    }
  }
  return actions;
}

/** @returns {Array} every action with neither an Authorize-family attribute nor AllowAnonymous. */
export function scanAuthAttributeCoverage(backendRoot = BACKEND) {
  return scanControllerActions(backendRoot).filter((a) => !a.hasAuthAttribute);
}

// --------------------------------------------------------------------- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const all = scanControllerActions();
  const missing = all.filter((a) => !a.hasAuthAttribute);
  console.log(`auth-attribute-coverage scan: ${all.length} controller actions, ${missing.length} with no [Authorize]-family or [AllowAnonymous] attribute`);
  for (const m of missing) {
    console.log(`    ${m.module ?? "?"}/${m.controller}.${m.action}  [${m.httpMethod}]  (${m.file}:${m.line})`);
  }
}
