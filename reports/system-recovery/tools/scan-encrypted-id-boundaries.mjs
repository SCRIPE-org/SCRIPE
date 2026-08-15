#!/usr/bin/env node
/**
 * SCRIPE System Recovery — encrypted-id boundary scanner.
 *
 * Emits a deterministic, machine-readable manifest of every *throwing* id-decode
 * call site in the backend (`IIdEncryptionService.Decrypt` / `.DecryptInt` /
 * `.DecryptString` — the non-`Try` overloads, which throw
 * `CryptographicException`/`FormatException` on malformed, tampered, stale or
 * foreign-key-encrypted input).
 *
 * Output: reports/system-recovery/manifests/encrypted-id-boundaries.json
 *
 * Rules of this tool:
 *  - It never guesses silently. Every field it cannot mechanically prove is
 *    emitted as "unknown"/"UNCERTAIN" and must be resolved by a curated entry in
 *    manifests/encrypted-id-dispositions.json.
 *  - Curated entries are merged on top of the mechanical rows, keyed by
 *    "<file>:<line>:<argExpression>" so a row that moves lines is *not* silently
 *    carried forward with a stale classification — it reverts to UNCERTAIN.
 *
 * Usage:  node reports/system-recovery/tools/scan-encrypted-id-boundaries.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..", "..");
const BACKEND = path.join(ROOT, "SCRIPE-Backend");
const OUT_DIR = path.join(ROOT, "reports", "system-recovery", "manifests");
const OUT_FILE = path.join(OUT_DIR, "encrypted-id-boundaries.json");
const OVERRIDES_FILE = path.join(OUT_DIR, "encrypted-id-dispositions.json");

const DECODERS = ["Decrypt", "DecryptInt", "DecryptString"];

// ---------------------------------------------------------------- file walk --
function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "bin" || e.name === "obj" || e.name === "node_modules" || e.name === ".git") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith(".cs")) acc.push(p);
  }
  return acc;
}

// ------------------------------------------------------- comment/string strip --
/** Returns a per-line array with string literals and comments blanked out
 *  (length preserved) so brace counting and regex matching are safe. */
function blankNoise(lines) {
  const out = [];
  let inBlockComment = false;
  let inVerbatim = false;
  for (const raw of lines) {
    let res = "";
    let i = 0;
    while (i < raw.length) {
      const c = raw[i];
      const c2 = raw[i + 1];
      if (inBlockComment) {
        if (c === "*" && c2 === "/") { inBlockComment = false; res += "  "; i += 2; }
        else { res += " "; i += 1; }
        continue;
      }
      if (inVerbatim) {
        if (c === '"' && c2 === '"') { res += "  "; i += 2; continue; }
        if (c === '"') { inVerbatim = false; res += " "; i += 1; continue; }
        res += " "; i += 1; continue;
      }
      if (c === "/" && c2 === "/") { res += " ".repeat(raw.length - i); break; }
      if (c === "/" && c2 === "*") { inBlockComment = true; res += "  "; i += 2; continue; }
      if (c === "@" && c2 === '"') { inVerbatim = true; res += "  "; i += 2; continue; }
      if (c === '$' && c2 === '"') { // interpolated: blank contents, keep braces out
        res += "  "; i += 2;
        while (i < raw.length && raw[i] !== '"') { res += " "; i += 1; }
        if (i < raw.length) { res += " "; i += 1; }
        continue;
      }
      if (c === '"') {
        res += " "; i += 1;
        while (i < raw.length) {
          if (raw[i] === "\\") { res += "  "; i += 2; continue; }
          if (raw[i] === '"') { res += " "; i += 1; break; }
          res += " "; i += 1;
        }
        continue;
      }
      if (c === "'") {
        res += " "; i += 1;
        while (i < raw.length) {
          if (raw[i] === "\\") { res += "  "; i += 2; continue; }
          if (raw[i] === "'") { res += " "; i += 1; break; }
          res += " "; i += 1;
        }
        continue;
      }
      res += c; i += 1;
    }
    out.push(res.padEnd(raw.length, " "));
  }
  return out;
}

// ------------------------------------------------------------ member tracking --
const TYPE_RE = /\b(class|record|struct|interface|enum)\s+([A-Za-z_][A-Za-z0-9_]*)/;
const METHOD_RE = /^\s*(?:\[[^\]]*\]\s*)*(?:public|private|protected|internal|static|async|override|virtual|sealed|partial|new|extern|unsafe|\s)*[A-Za-z_][A-Za-z0-9_<>,\.\[\]\?\s]*\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?:<[^>(]*>)?\s*\(/;

/** Builds, for each line index, the enclosing { type, method } scope. */
function buildScopes(blank) {
  const scopeAt = new Array(blank.length).fill(null);
  const stack = [];
  let pendingDecl = null; // { kind, name } waiting for its '{'
  for (let i = 0; i < blank.length; i++) {
    const line = blank[i];
    // record scope BEFORE processing this line's braces (the call site sits
    // inside whatever is currently open)
    scopeAt[i] = {
      type: [...stack].reverse().find((s) => s.kind === "type")?.name ?? null,
      method: [...stack].reverse().find((s) => s.kind === "method")?.name ?? null,
    };
    const trimmed = line.trim();
    if (trimmed.length) {
      const tm = TYPE_RE.exec(line);
      if (tm && !/\bnew\s+$/.test(line.slice(0, tm.index))) pendingDecl = { kind: "type", name: tm[2] };
      else {
        const mm = METHOD_RE.exec(line);
        if (mm && !/\b(if|for|foreach|while|switch|catch|using|lock|return|fixed)\s*\($/.test(trimmed) &&
            !/^\s*(if|for|foreach|while|switch|catch|using|lock|return|fixed)\b/.test(line)) {
          pendingDecl = { kind: "method", name: mm[1] };
        }
      }
    }
    for (const ch of line) {
      if (ch === "{") {
        stack.push(pendingDecl ?? { kind: "block", name: null });
        pendingDecl = null;
      } else if (ch === "}") {
        stack.pop();
      }
    }
    if (/;\s*$/.test(trimmed)) pendingDecl = null;
  }
  return scopeAt;
}

// ------------------------------------------------------------- layer / module --
function classifyLayer(rel) {
  const p = rel.replace(/\\/g, "/");
  if (/^tests\//.test(p) || /\.Tests\//.test(p)) return "test";
  if (/\/(BackgroundJobs|Jobs)\//.test(p)) return "background";
  if (/^src\/Host\/API\/Controllers\//.test(p)) return "controller";
  if (/^src\/Host\//.test(p)) return "host";
  if (/\.Application\//.test(p)) return "application";
  if (/\.Infrastructure\//.test(p)) return "infrastructure";
  if (/\.Domain\//.test(p)) return "domain";
  if (/^tools\//.test(p)) return "tooling";
  return "unknown";
}

function classifyModule(rel) {
  const p = rel.replace(/\\/g, "/");
  let m = /^src\/Modules\/([^/]+)\//.exec(p);
  if (m) return m[1];
  m = /^src\/Host\/API\/Controllers\/([^/]+)\//.exec(p);
  if (m) return m[1] === "System" ? "Host.System" : m[1];
  if (/^src\/Host\//.test(p)) return "Host";
  if (/^src\/Core\//.test(p)) return "Core";
  if (/^tests\/([^/]+)/.test(p)) return /^tests\/([^/]+)/.exec(p)[1];
  return "Unknown";
}

// -------------------------------------------------------- argument extraction --
function extractArg(rawLines, lineIdx, openParenIdx, maxLines = 8) {
  let depth = 0;
  let out = "";
  for (let l = lineIdx; l < Math.min(lineIdx + maxLines, rawLines.length); l++) {
    const raw = rawLines[l];
    const start = l === lineIdx ? openParenIdx : 0;
    for (let i = start; i < raw.length; i++) {
      if (raw[i] === "(") {
        depth++;
        if (depth === 1) continue; // skip the opening paren itself
      } else if (raw[i] === ")") {
        depth--;
        if (depth === 0) return out.replace(/\s+/g, " ").trim();
      }
      if (depth >= 1) out += raw[i];
    }
    out += " ";
  }
  return out.replace(/\s+/g, " ").trim();
}

// ------------------------------------------------- controller parameter source --
/** Finds the action signature + HTTP attribute for a controller method. */
function controllerActionInfo(rawLines, blank, lineIdx, methodName) {
  if (!methodName) return null;
  // walk back to the signature line for this method
  let sigIdx = -1;
  for (let i = lineIdx; i >= 0; i--) {
    const m = METHOD_RE.exec(blank[i]);
    if (m && m[1] === methodName) { sigIdx = i; break; }
  }
  if (sigIdx < 0) return null;
  // gather the signature text (may span lines until the closing paren)
  let sig = "";
  let depth = 0, started = false;
  for (let i = sigIdx; i < Math.min(sigIdx + 12, rawLines.length); i++) {
    for (const ch of rawLines[i]) {
      if (ch === "(") { depth++; started = true; }
      if (started) sig += ch;
      if (ch === ")") { depth--; }
    }
    sig += " ";
    if (started && depth === 0) break;
  }
  // http attributes immediately above
  let verb = null, template = "";
  for (let i = sigIdx - 1; i >= Math.max(0, sigIdx - 12); i--) {
    const t = rawLines[i].trim();
    if (!t.startsWith("[") && t.length) break;
    const hm = /\[Http(Get|Post|Put|Delete|Patch)(?:\("([^"]*)"\))?\]/.exec(t);
    if (hm) { verb = hm[1].toUpperCase(); template = hm[2] ?? ""; }
  }
  return { signature: sig.replace(/\s+/g, " ").trim(), verb, template };
}

function paramBinding(action, ident) {
  if (!action || !ident) return null;
  const re = new RegExp(`(\\[[^\\]]*\\]\\s*)*[A-Za-z0-9_<>,\\.\\?\\[\\]]+\\s+${ident}\\b`);
  const m = re.exec(action.signature);
  if (!m) return null;
  const attrs = m[1] ?? "";
  if (/FromRoute/.test(attrs)) return "route";
  if (/FromQuery/.test(attrs)) return "query";
  if (/FromHeader/.test(attrs)) return "header";
  if (/FromBody|FromForm/.test(attrs)) return "request DTO";
  if (action.template && new RegExp(`\\{${ident}(:[^}]*)?\\}`, "i").test(action.template)) return "route";
  return "query";
}

// -------------------------------------------------------------- heuristic maps --
/**
 * Resolves the origin of a local identifier by walking backwards through the
 * enclosing method for the binding that introduced it: a `foreach` iteration
 * variable, a `var x = ...` assignment, or a LINQ lambda parameter. Purely
 * mechanical — returns the source expression it was bound from, so the caller
 * can re-classify that instead of guessing.
 */
function resolveBinding(rawLines, ident, callLine, limit = 60) {
  const from = Math.max(0, callLine - limit);
  for (let i = callLine; i >= from; i--) {
    const l = rawLines[i];
    let m = new RegExp(`foreach\\s*\\(\\s*(?:var|[A-Za-z0-9_<>,\\.\\?\\[\\]]+)\\s+${ident}\\s+in\\s+([^)]+)\\)`).exec(l);
    if (m) return m[1].trim();
    m = new RegExp(`(?:^|[^.\\w])(?:var|[A-Za-z0-9_<>,\\.\\?\\[\\]]+)\\s+${ident}\\s*=\\s*(.+?);`).exec(l);
    if (m) return m[1].trim();
    m = new RegExp(`([A-Za-z0-9_\\.\\(\\)]*)\\s*\\.\\s*(?:Select|Where|Any|All|SelectMany|ForEach|First|FirstOrDefault|Sum|Count)\\s*\\(\\s*${ident}\\s*=>`).exec(l);
    if (m) {
      let recv = m[1].trim();
      // fluent chain split across lines: `var x = request` / `    .Items.Select(i => …)`
      for (let j = i - 1; recv.startsWith(".") && j >= from; j--) {
        const prev = rawLines[j].trim();
        if (!prev) continue;
        const tail = /([A-Za-z0-9_\.\(\)]+)\s*$/.exec(prev)?.[1] ?? "";
        recv = tail + recv;
        if (!/^\./.test(recv)) break;
      }
      if (recv && !recv.startsWith(".")) return recv;
    }
  }
  return null;
}

function classifyInputSource({ layer, arg, action, rawLines, callLine, decoder }, depth = 0) {
  const a = arg.replace(/\s+/g, "");
  if (/^(request|command|query|cmd|req|dto)\./i.test(a)) return layer === "controller" ? "request DTO" : "command";
  if (/^_?currentUser\./i.test(a) || /EffectiveTenantId|ContextTenantId|ClaimTenantId/.test(a)) return "internal generated value";
  if (/^_?config(uration)?[\.\[]/i.test(a) || /Configuration\[/.test(a)) return "configuration";
  // persisted secrets / persisted encrypted references (key-rotation exposure)
  if (decoder === "DecryptString" && /Encrypted/i.test(a)) return "persisted value";

  const root = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(a)?.[1];
  if (root && depth < 3 && rawLines) {
    const bound = resolveBinding(rawLines, root, callLine);
    if (bound && bound !== a) {
      const resolved = classifyInputSource(
        { layer, arg: bound, action, rawLines, callLine, decoder }, depth + 1);
      if (resolved !== "unknown") return resolved;
    }
  }
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(a)) {
    if (layer === "controller") return paramBinding(action, a) ?? "unknown";
    return "command"; // bare local in a handler: provenance must be proven manually
  }
  if (/^(entity|item|row|record|existing|db|model)\./i.test(a)) return "persisted value";
  return "unknown";
}

function classifyOperation({ layer, type, method, action }) {
  const name = `${type ?? ""} ${method ?? ""}`;
  if (layer === "background") return "background";
  if (layer === "controller" && action?.verb) {
    if (/Bulk/i.test(name)) return "bulk";
    return { GET: "read", POST: "create", PUT: "update", PATCH: "update", DELETE: "delete" }[action.verb] ?? "unknown";
  }
  if (/Bulk/i.test(name)) return "bulk";
  if (/^Delete|Remove|Revoke|Uninstall/i.test(type ?? "")) return "delete";
  if (/^Create|Add|Install|Register|Invite|Send|Request|Generate/i.test(type ?? "")) return "create";
  if (/^(Update|Set|Assign|Transfer|Apply|Publish|Cancel|Approve|Reject|Reset|Change|Sync|Refresh|Move|Merge|Enable|Disable|Activate|Deactivate|Reorder|Grant)/i.test(type ?? "")) return "update";
  if (/^(Get|List|Search|Export|Check|Validate|Verify|Count)/i.test(type ?? "")) return /Authorize|Permission|Access/i.test(name) ? "authorization" : "read";
  return "unknown";
}

const MUTATING = new Set(["create", "update", "delete", "bulk"]);

function provisionalDisposition({ layer, inputSource }) {
  if (layer === "test" || layer === "tooling") return "TEST_TOOLING";
  if (["route", "query", "header", "request DTO", "command"].includes(inputSource)) return "UNSAFE_EXTERNAL";
  return "UNCERTAIN"; // internal / persisted / configuration / unknown all need proof
}

// --------------------------------------------------------------------- scan ---
/**
 * Scans a backend root and returns one row per throwing decode call site.
 * Exported so the drift guard and the manifest generator can never disagree
 * about what a call site is.
 */
export function scanBackend(backendRoot = BACKEND, subdirs = ["src", "tests"]) {
const BACKEND = backendRoot;
const roots = subdirs.map((d) => path.join(backendRoot, d)).filter((d) => fs.existsSync(d));
const files = roots.flatMap((r) => walk(r));
const rows = [];

for (const file of files.sort()) {
  const raw = fs.readFileSync(file, "utf8");
  if (!DECODERS.some((d) => raw.includes(`.${d}(`))) continue;
  const rawLines = raw.split(/\r?\n/);
  const blank = blankNoise(rawLines);
  const scopes = buildScopes(blank);
  const rel = path.relative(BACKEND, file).replace(/\\/g, "/");
  const layer = classifyLayer(rel);
  const module = classifyModule(rel);

  // Receivers are resolved from actual declarations of the id-encryption
  // abstraction in this file (field, ctor parameter, primary-ctor parameter,
  // local) — never from name heuristics, so `_enc`/`idEnc`/`x` are all caught
  // and unrelated `.Decrypt(` receivers (e.g. AesGcm inside the implementation)
  // are not.
  const receivers = new Set();
  for (const m of raw.matchAll(/\bI?IdEncryptionService\s+([A-Za-z_][A-Za-z0-9_]*)/g)) receivers.add(m[1]);
  for (const m of raw.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([A-Za-z_][A-Za-z0-9_]*)\s*;/g)) {
    if (receivers.has(m[2])) receivers.add(m[1]);
  }
  // Substitute.For<IIdEncryptionService>() and mock assignments in tests
  for (const m of raw.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*=\s*Substitute\.For<I?IdEncryptionService>/g)) receivers.add(m[1]);

  for (let i = 0; i < blank.length; i++) {
    const line = blank[i];
    for (const decoder of DECODERS) {
      const needle = `.${decoder}(`;
      let idx = -1;
      while ((idx = line.indexOf(needle, idx + 1)) !== -1) {
        // exclude TryDecrypt / TryDecryptInt
        const before = line.slice(0, idx + 1);
        if (/Try$/.test(line.slice(0, idx).replace(/.*[^A-Za-z0-9_]/, "") + "")) { /* noop */ }
        const prefixWord = /([A-Za-z0-9_]*)$/.exec(line.slice(0, idx))?.[1] ?? "";
        void before; void prefixWord;
        // the char sequence immediately after '.' is the decoder name; ensure the
        // full member name is exactly the decoder (not TryDecrypt, which has no '.')
        const memberStart = idx + 1;
        const memberName = /^[A-Za-z0-9_]+/.exec(line.slice(memberStart))?.[0];
        if (memberName !== decoder) continue;
        // receiver must be a declared IIdEncryptionService reference in this file
        const receiver = /([A-Za-z0-9_\.]+)$/.exec(line.slice(0, idx))?.[1] ?? "";
        const receiverRoot = receiver.replace(/^this\./, "").split(".").pop() ?? receiver;
        if (!receivers.has(receiverRoot) && !receivers.has(receiver)) continue;
        const scope = scopes[i] ?? { type: null, method: null };
        const action = layer === "controller" ? controllerActionInfo(rawLines, blank, i, scope.method) : null;
        // `blank` preserves character offsets, so `idx` is valid in `rawLines[i]` too
        const arg = extractArg(rawLines, i, idx + needle.length - 1);
        const inputSource = classifyInputSource({ layer, arg, action, rawLines, callLine: i, decoder });
        const operationType = classifyOperation({ layer, type: scope.type, method: scope.method, action });
        rows.push({
          repository: "SCRIPE-Backend",
          module,
          file: rel,
          line: i + 1,
          containingType: scope.type,
          containingMethod: scope.method,
          layer,
          decoder,
          argExpression: arg,
          httpVerb: action?.verb ?? null,
          routeTemplate: action?.template ?? null,
          inputSource,
          operationType,
          mutatesState: MUTATING.has(operationType),
          trustClassification: null,
          malformedInputUserTriggerable: null,
          staleEncryptedDataPossible: null,
          tenantOrOwnershipDependent: null,
          currentThrownException: "CryptographicException | FormatException",
          currentOutcome: layer === "controller" || layer === "application"
            ? "HTTP 500 (GlobalExceptionMiddleware default arm)"
            : "unhandled exception",
          expectedTypedOutcome: null,
          enumerationSafetyRequired: null,
          testCoverage: "none",
          disposition: provisionalDisposition({ layer, inputSource }),
          dispositionSource: "rule",
          evidence: null,
          remediationStatus: "OPEN",
          commit: null,
        });
      }
    }
  }
}
return rows;
}

// ------------------------------------------------------------ merge overrides --
export function applyOverrides(rows, overrides) {
const key = (r) => `${r.file}:${r.line}:${r.argExpression}`;
let applied = 0;
const unmatchedOverrides = new Set(Object.keys(overrides.rows ?? {}));
for (const r of rows) {
  const o = (overrides.rows ?? {})[key(r)];
  if (!o) continue;
  Object.assign(r, o, { dispositionSource: "curated" });
  unmatchedOverrides.delete(key(r));
  applied++;
}
return { applied, unmatchedOverrides };
}

// --------------------------------------------------------------------- CLI ----
// Writing the manifest is a CLI action only — importing this module (the guard
// and its tests do) must never have the side effect of rewriting the manifest.
const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
const rows = scanBackend();
let overrides = { allowlist: [], rows: {} };
if (fs.existsSync(OVERRIDES_FILE)) overrides = JSON.parse(fs.readFileSync(OVERRIDES_FILE, "utf8"));
const { applied, unmatchedOverrides } = applyOverrides(rows, overrides);

// ------------------------------------------------------------------- summary --
const byModule = {};
for (const r of rows) {
  const m = (byModule[r.module] ??= {
    total: 0, UNSAFE_EXTERNAL: 0, SAFE_INTERNAL: 0, TEST_TOOLING: 0, UNCERTAIN: 0,
    controller: 0, application: 0, infrastructure: 0, background: 0, host: 0, domain: 0, test: 0, tooling: 0, unknown: 0,
    remediated: 0, files: new Set(),
  });
  m.total++;
  m[r.disposition]++;
  m[r.layer] = (m[r.layer] ?? 0) + 1;
  if (r.remediationStatus === "FIXED") m.remediated++;
  m.files.add(r.file);
}
for (const m of Object.values(byModule)) m.files = m.files.size;

const manifest = {
  generatedBy: "reports/system-recovery/tools/scan-encrypted-id-boundaries.mjs",
  decodersScanned: DECODERS,
  totals: {
    sites: rows.length,
    files: new Set(rows.map((r) => r.file)).size,
    UNSAFE_EXTERNAL: rows.filter((r) => r.disposition === "UNSAFE_EXTERNAL").length,
    SAFE_INTERNAL: rows.filter((r) => r.disposition === "SAFE_INTERNAL").length,
    TEST_TOOLING: rows.filter((r) => r.disposition === "TEST_TOOLING").length,
    UNCERTAIN: rows.filter((r) => r.disposition === "UNCERTAIN").length,
    remediated: rows.filter((r) => r.remediationStatus === "FIXED").length,
    curatedRowsApplied: applied,
    curatedRowsUnmatched: [...unmatchedOverrides],
  },
  byModule,
  rows,
};

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(manifest, null, 2) + "\n", "utf8");

console.log(`sites=${manifest.totals.sites} files=${manifest.totals.files}`);
console.log(
  `UNSAFE_EXTERNAL=${manifest.totals.UNSAFE_EXTERNAL} SAFE_INTERNAL=${manifest.totals.SAFE_INTERNAL} ` +
  `TEST_TOOLING=${manifest.totals.TEST_TOOLING} UNCERTAIN=${manifest.totals.UNCERTAIN}`
);
if (unmatchedOverrides.size) {
  console.error(`WARNING: ${unmatchedOverrides.size} curated dispositions no longer match a scanned site:`);
  for (const k of unmatchedOverrides) console.error(`  ${k}`);
}
}
