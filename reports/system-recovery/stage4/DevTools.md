# Stage 4 — Dev-Tools / `scripe` CLI Audit

> **Status:** Complete. Read-only investigation. No source file edited, no command executed
> against a real database, no generator run (would have created/modified files, which this
> mandate excludes).
>
> **Scope:** first dedicated audit of the `scripe` CLI / `scripe-studio` tooling itself. Every
> prior stage this session used it only as a black-box command runner (`scripe build backend`,
> `scripe test backend`, `scripe db add-migration`, …) — see
> `reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md` §0 for that context.
>
> **P0 check (per the task's explicit instruction):** no NEW exposed real secret was found.
> The only real secret this session found (a leaked production DB password in git history) was
> already discovered, handled, and closed **before** this audit started, in unrelated work — it
> is not re-reported here. Everything flagged below is a **code-level defect/gap**, not a
> currently-exposed live credential; several findings describe code paths that *would* print a
> real secret if one were ever placed in a particular config field, which is different from one
> being exposed today. That distinction is called out explicitly wherever it matters.

---

## (a) Verdict Table

| # | Finding | Area | Severity | Status |
|---|---|---|---|---|
| F1 | Generator templates still use the throwing `.Decrypt()` "dead-guard" pattern this whole recovery session is mid-remediation on eliminating (~450 sites) | Correctness / generator drift | **P1** | Open |
| F2 | `scripe db update` has no confirmation gate, no dry-run, and can silently target Production via ambient `ASPNETCORE_ENVIRONMENT` with no CLI flag at all | Migration safety | **P1** | Open |
| F3 | Studio Engine's `POST /api/database/reset` unconditionally injects `--confirm`, deleting the CLI's own safety rail with no server-side replacement | Migration safety | **P1** | Open |
| F4 | ~40 call sites build shell commands via raw string interpolation of CLI arguments, executed with a real shell, no escaping/quoting | Command injection shape | P2 | Open |
| F5 | Module/entity/feature name arguments are never validated against a safe-identifier pattern before being joined into filesystem paths and written | Path traversal | P2 | Open |
| F6 | Three inconsistent secret-redaction code paths (`info`, `env validate`, `secrets generate`) — none expose a real secret *today*, but none redact either | Secret-printing hygiene | P2 | Open |
| F7 | `db compare` / `db anonymize` / `db export --format json` / `db import` are non-functional stubs despite being documented and registered as real operations | Correctness / honesty | P3 | Open |
| F8 | Test coverage is minimal and purely reactive: 2 test files for a CLI that self-describes as 123 commands / 88 templates | Test coverage | P2 | Open |
| F9 | Studio Engine has two inconsistent argument-validators; the weaker one (used by the generic command passthrough) misses backslash-based traversal on Windows | Studio / defense-in-depth | P2 | Open |

No P0 found. **Overall verdict: NOT-YET-PASS** — three P1s are open, consistent with how this
recovery session has classified equivalent-shape findings elsewhere (the EF Core migration
report classified the identical "not yet applied anywhere, but would corrupt/break on the next
obvious action" shape as P1 for Finding C).

---

## (b) Plain Inventory — what the tooling actually is

### `scripe-cli` (the CLI proper)

- **Location:** `SCRIPE-Dev-Tools/scripe-cli/`
- **Language/stack:** TypeScript (Node.js ≥ 20, ESM), compiled with `tsc` to `dist/`, run via
  `node dist/bin/scripe.js` (dev mode: `tsx bin/scripe.ts`). `commander` for CLI parsing,
  `handlebars` for code-generation templates, `inquirer` for interactive prompts, `chalk`/`ora`
  for terminal UX. `package.json`: `SCRIPE-Dev-Tools/scripe-cli/package.json` — name
  `scripe-cli`, version `4.0.0`.
- **Entry point:** `SCRIPE-Dev-Tools/scripe-cli/bin/scripe.ts` — a `commander` `Command` root
  that self-describes as **"123 commands across 14 categories"** and delegates registration to
  7 domain registrars in `src/registrars/` (`registerAllCommands`,
  `SCRIPE-Dev-Tools/scripe-cli/src/registrars/index.ts:18-26`): Scaffolding, Database, Codegen,
  Build/Dev, Quality, Infrastructure, Enterprise — plus `docs`, `studio`, `info`, `doctor`,
  `list` wired directly in `bin/scripe.ts`.
- **How it finds a project:** `loadConfig()` (`src/config/scripe-config.ts`) walks up from `cwd`
  looking for any `*.config.json` (normally the root `scripe.config.json`), then resolves
  backend (`SCRIPE-Backend`) and frontend (`SCRIPE-Frontend`) paths from it. No hardcoded
  absolute paths.
- **Command surface actually exercised by this whole recovery effort** (per the ledger/EF
  report): `scripe build backend`/`frontend`, `scripe test backend`, `scripe db add-migration`,
  `scripe db remove-migration`, `scripe db update`. These map to `src/commands/build-dev.ts`... 
  wait — build/test map to `src/registrars/build-dev.ts` + `quality.ts`; migrations map to
  `src/commands/db.ts` (`dbAddMigrationCommand`, `dbRemoveMigrationCommand`, `dbUpdateCommand`,
  `dbUpdateAllCommand`).
- **Generators:** `scripe new-module <Name>` and `scripe new-feature <Module> <Entity>` (backend:
  `src/generators/backend/{module,feature}-generator.ts`; frontend:
  `src/generators/frontend/{module,feature}-generator.ts`) scaffold a full 3-project .NET module
  (Domain/Application/Infrastructure + a Host controller + an `.Application.Tests` project) or a
  Next.js module slice from **88 Handlebars templates**
  (`SCRIPE-Dev-Tools/scripe-cli/templates/`: 42 backend/module + 18 backend/feature + 17
  frontend/module + 11 frontend/feature) and then auto-wires the result into `.sln`,
  `API.csproj`, `ModuleRegistration.cs`, `appsettings.json`, `docker-compose.yml`, and the
  frontend `.env` (`src/generators/backend/module-wirers.ts`).
- **Other command families:** `codegen*` (new-event/spec/validator/dto/mapper/repository/
  controller/job/etc., finer-grained generators than a full module), `security`/
  `enterprise-security` (secret generation/audit, dependency-vuln audit, a regex secret scanner,
  CORS check, permissions audit, license check, CI-pipeline scaffolding), `env` (appsettings→
  `.env` file generation/validation), `docker`, `packages`, `locale*` (i18n key
  validation/sync), `arch-check*`/`architecture*` (a custom architecture-conformance linter with
  its own scoring history cache at root `.scripe/arch-history.json`), `rebrand` (bulk
  find/replace across the whole repo to re-white-label the product), `remove-module`/
  `remove-feature` (reverse of the generators), `doctor`/`info`/`list` (diagnostics/discovery).
- **`scripe-studio`** (`SCRIPE-Dev-Tools/scripe-studio/`) — a separate, adjacent tool: a
  browser-based "visual developer dashboard" that wraps the CLI. Two workspaces: `engine/`
  (Express + Socket.io server, `@scripe/studio-engine`, `SCRIPE-Dev-Tools/scripe-studio/engine/
  src/server.ts`) and `ui/` (Next.js 15 UI). Per its own README
  (`SCRIPE-Dev-Tools/README.md:51`) it exposes **122 API endpoints** and a WebSocket command
  channel; "every button click in Studio translates to a CLI command execution via the Engine."
  Launched via `scripe studio` (`src/commands/studio.ts`). Included in this audit because it is
  a second, HTTP-reachable control surface over the exact same destructive commands (`db
  update`, `db reset`, generators, etc.), which is directly relevant to the audit's
  command-injection and migration-safety questions, and in one place (F3) is *less* safe than
  the bare CLI it wraps.
- **No telemetry / phone-home found.** No analytics, update-check, or outbound-network
  dependency exists in `scripe-cli`'s `package.json` or source; the only outbound network call
  found anywhere is `corsCheckCommand`'s explicit, user-invoked `curl` against the developer's
  own `localhost` backend (`src/commands/enterprise-security.ts:74`).

---

## (c) Detailed Findings

### F1 — P1 — Generator templates reproduce the exact `Decrypt()` "dead-guard" defect this session is remediating

**What was checked:** whether the CLI's code-generation templates match *current* real
conventions, per the task's explicit prompt to compare against a recently-touched module.

`reports/system-recovery/SCRIPE_Encrypted_Id_Safe_Decode_Contract.md` (authored this session,
2026-08-02) documents a precise, named defect class (§0, lines 16–37):

> `IdEncryptionService.Decrypt` throws on malformed input; it never returns `Guid.Empty` for
> it. Therefore the near-universal repository pattern
> ```csharp
> var id = _idEncryption.Decrypt(request.Id);
> if (id == Guid.Empty) return Error.NotFound(...);   // dead branch
> ```
> has a **dead guard**.

The master ledger tracks this as a live, in-progress, ~450-site remediation ("Decrypt-vs-
TryDecrypt systemic audit", `SCRIPE_System_Recovery_Master_Ledger.md:1814-1845`), explicitly
scoped as **Stage 4 §5.2 work** — i.e., the same stage this Dev-Tools audit belongs to — and
already proved 3 real category-A **P1** bugs from exactly this shape (malformed/stale
route-parameter id → uncontrolled HTTP 500) in the CustomFields fix.

**The generator templates contain the identical dead-guard pattern, byte-for-byte:**

```
templates/backend/module/UpdateEntityCommandHandler.cs.hbs:35   var id = _idEncryption.Decrypt(request.Id);
templates/backend/module/DeleteEntityCommandHandler.cs.hbs:35   var id = _idEncryption.Decrypt(request.Id);
templates/backend/module/GetEntityByIdQueryHandler.cs.hbs:38    var id = _idEncryption.Decrypt(request.Id);
templates/backend/feature/FeatureUpdateHandler.cs.hbs:35        var id = _idEncryption.Decrypt(request.Id);
templates/backend/feature/FeatureDeleteHandler.cs.hbs:35        var id = _idEncryption.Decrypt(request.Id);
templates/backend/feature/FeatureGetByIdHandler.cs.hbs:38       var id = _idEncryption.Decrypt(request.Id);
```
(all paths relative to `SCRIPE-Dev-Tools/scripe-cli/`), each immediately followed by the exact
dead `if (id == Guid.Empty)` guard the contract doc calls out. The paired test templates encode
the same wrong contract as their expected behavior, so the generated *tests* would not catch it
either: `UpdateEntityCommandHandlerTests.cs.hbs:36,57,76,98`,
`DeleteEntityCommandHandlerTests.cs.hbs:36,54,74`,
`GetEntityByIdQueryHandlerTests.cs.hbs:38,55,72` all mock `.Decrypt(...)`, not `.TryDecrypt(...)`.

`Create{Entity}CommandHandler.cs.hbs` and `FeatureCreateHandler.cs.hbs` were checked too and do
**not** have this problem — they only `Encrypt()` a freshly-created id on the way out, never
`Decrypt()` untrusted input, so the defect is specifically confined to the Update/Delete/GetById
family (6 templates + their 3 test templates).

**Confirmed as real drift, not a hypothetical, by direct comparison with the actual, currently
fixed Hrms module** (chosen per the task's suggestion; Hrms was itself remediated for this exact
defect this session — ledger row: "Hrms **FIXED (source)**... 0 unsafe/safe/uncertain... 21
files"). The real, current
`SCRIPE-Backend/src/Modules/Hrms/Hrms.Application/Commands/UpdateStaffMemberCommandHandler.cs:41-48`
uses the correct, non-throwing contract:

```csharp
var decrypted = _idEncryption.TryDecrypt(request.Id);
if (decrypted is null || decrypted == Guid.Empty)
{
    return Error.NotFound(ErrorCodes.InvalidId, _l["entity.invalidId", ...]);
}
var id = decrypted.Value;
```

This is the exact canonical shape the contract doc prescribes (§1). **The generator has not
been updated to match; every module or feature scaffolded with `scripe new-module`/
`new-feature` from today forward silently reintroduces the defect the rest of the codebase is
being fixed away from**, on its Update, Delete, and GetById endpoints. Whatever the eventual
fix for the ~450 existing sites turns out to be, it will need to also touch these 6 templates
(+3 test templates) or it will be undone by the next `scripe new-module` run.

**Why P1, not P0:** per the contract doc, the failure mode is an uncontrolled exception → HTTP
500 (an availability/robustness defect and, per the doc, a distinguishability-of-"malformed" concern),
not by itself a direct cross-tenant data read — matching this session's own P1 classification for
the same defect shape elsewhere, not the P0 tier.

**Precedent that this is fixable in exactly this way already exists in the repo:**
`SCRIPE-Dev-Tools/scripe-cli/tests/templates.tenant-and-gating.test.ts` is a prior, successful
example of a generator-template regression test written for a different, earlier defect class
("D-07 / closes CO-02" — tenant-stamping / feature-gating on generated Create handlers). It
renders the template through the real `renderTemplate`/`createNamingContext` path and asserts on
the emitted C# text. No equivalent test exists for the Decrypt/TryDecrypt shape — see F8.

### F2 — P1 — `scripe db update` has no confirmation, no dry-run, and can silently resolve to Production

`SCRIPE-Dev-Tools/scripe-cli/src/registrars/database.ts:33-45` registers `db update` with
`-m/--module`, `--all`, `-p/--provider`, `-e/--env` — **no `--dry-run` option and no
confirmation flag**, unlike its sibling `db reset` (same file, lines 62-68: `--confirm`,
`--dry-run`) and `db seed`/`db backup` (both have `--dry-run`).

`dbUpdateCommand` (`src/commands/db.ts:156-191`) runs `dotnet ef database update` immediately on
invocation — no prompt, no preview step, straight to `execSync(cmd, { stdio: "inherit", ... })`
(line 182). Contrast directly with `dbResetCommand`
(`src/commands/db-lifecycle.ts:86-89`), which refuses to proceed without `--confirm`:
```ts
if (!opts.confirm) {
      print.warn("This will DROP and RECREATE the database! Use --confirm to proceed.");
      process.exit(1);
}
```
`db update` — which runs real `ALTER`/`DROP COLUMN`/etc. DDL against whatever database the
resolved environment points at — has no equivalent gate at all, despite being at least as
capable of destructive schema change as `reset` is of destructive data loss.

**Environment resolution can silently pick Production with no explicit flag.**
`resolveEnvironment()` (`src/utils/resolve-environment.ts:18-72`): if `-e` is passed, it maps
`production`/`development`/`local` to the matching `appsettings.*.json` overlay explicitly
(fine, that's opt-in). But if `-e` is **not** passed, line 51 falls back to
`process.env.ASPNETCORE_ENVIRONMENT || "Development"` — i.e., **whatever the calling shell's
`ASPNETCORE_ENVIRONMENT` environment variable happens to be set to silently drives which
`appsettings.*.json` overlay (and therefore which connection string) `db update` uses, with no
CLI flag typed at all.** A developer who has that variable set to `Production` in their shell
for an unrelated reason (common: testing a production build locally, or a leftover `export`/
`$env:` from an earlier session) and then runs a bare `scripe db update -m Hrms` — intending
Development — would silently update against the Production-overlay connection string.
`detectDatabaseProviderForEnv` (same file, lines 139-150) uses this exact resolution path to
pick the provider too, so the mistargeting is not limited to which JSON file is read; it changes
which real database gets a schema-altering command executed against it.

**Confirmed real, not theoretical, by this session's own EF Core migration audit**
(`reports/SCRIPE_EF_Core_PostgreSQL_Oracle_Migration_Drift_Scoping_and_Remediation_Plan.md`),
which independently found and explicitly flagged that `appsettings.Production.json` carries the
only real (non-example) SQL Server connection string on record, and recommended (§6 Step 0) that
this be "explicitly confirmed with whoever owns deployment before proceeding — not assumed,
since a wrong assumption here is exactly the 'migration data loss' P0 scenario." That report's
own method notes (§2.4) had to work around `db remove-migration`'s behavior differing for the
"active" vs "other" providers for the same underlying reason this finding describes.

**Why P1, not P0:** the EF report's own §5 Step-0 finding is that no live Postgres/Oracle
database is confirmed to exist yet for this app, and reaching the real SqlServer instance from a
stray environment variable still requires that instance to be network-reachable from wherever
`scripe` is run — so this is a live, always-on gap with no active exploitation evidenced, not a
data-loss event that has already happened.

### F3 — P1 — Studio Engine's `/api/database/reset` route removes the CLI's only safety gate for its most destructive command

`SCRIPE-Dev-Tools/scripe-studio/engine/src/controllers/database.controller.ts:72-80`:
```ts
router.post("/database/reset", (req: Request, res: Response) => {
  try {
    const safeModule = validateIdentifier(String(req.body.module), "module");
    const args = ["db", "reset", "-m", safeModule, "--confirm"];
    if (req.body.env) args.push("-e", validateTarget(...));
    const id = executeCommand("scripe", args, io, { cwd: scripeRoot, module: safeModule });
    ...
```
The route **unconditionally appends `--confirm`** to every invocation. The one interactive
safety rail the underlying CLI has for `db reset` (drop + recreate + migrate + seed — see F2's
sibling comparison) is hard-coded past, with no equivalent replacement on the server side (no
second confirmation step, no required request header, no "type the module name to confirm"
pattern). Any request that clears the Engine's bearer-token auth (see F9 for how that auth is
implemented) triggers an immediate, unconfirmed drop-and-recreate. The companion
`/database/update` route (lines 26-36) has the same property as F2 — it forwards `env` straight
through with no additional gate, so `POST /api/database/update` with `{"env":"production"}` in
the body runs exactly as unconfirmed as the bare CLI does.

**Why P1, not P0:** same reasoning as F2 — the route is real and always-on, but a live reachable
production database is not confirmed to exist for this app yet.

### F4 — P2 — Systemic unescaped shell-command construction (command-injection shape)

Every database, build, docker, package, and several enterprise commands build their shell
command as a template-literal string and execute it via `child_process.execSync`/`spawn` with a
real shell, **without escaping or quoting the interpolated CLI-argument values themselves**
(only the resolved file-system paths are wrapped in double quotes):

- `src/commands/db.ts:45` — `` `dotnet ef migrations add ${name} --project "${moduleDir}" ...` ``
  — `name` is the raw `<name>` positional argument to `scripe db add-migration`, entirely
  unsanitized and unquoted.
- `src/commands/enterprise-security.ts:74` — `` `curl -sI -H "Origin: http://localhost:3000" ${url}/health` ``
  — `url` is a raw `--url` flag value, unquoted.
- Aggregate: 40 template-literal `execSync(\`...\`)`/`run(\`...\`)`/`tryRun(\`...\`)` call sites
  across 16 files under `src/commands/` (`db.ts`, `db-extended.ts`, `db-lifecycle.ts`,
  `docker.ts`, `packages.ts`, `enterprise-security.ts`, `enterprise.ts`, `security.ts`,
  `advanced.ts`, `architecture.ts`, `check.ts`, `code-quality.ts`, `dev-all.ts`, `run-tests.ts`,
  `start.ts`, `studio.ts`).
- `naming.ts`'s `toPascalCase()` (used to normalize the `-m/--module` flag everywhere) does not
  neutralize shell metacharacters — see F5 for the exact behavior.

On Windows (this repo's actual dev environment — `execSync` defaults to `cmd.exe /d /s /c`), `&`
is a command separator; on POSIX shells `;`, `&&`, `|`, `` ` ``, `$()` all are. A migration name
like `Foo & calc.exe` passed to `scripe db add-migration` would be interpreted as two separate
shell commands.

**Practical severity, and why P2 not P1:** this is a locally-run developer CLI; the normal
"attacker" is the same operator typing their own command, so the primary realistic risk is
self-inflicted fat-fingering, not a remote attacker — matching this session's convention of
rating "requires an unusual precondition to matter" as P2. It is more consequential where the
same unescaped values are reachable over HTTP through Studio's generic passthrough — see F9.

### F5 — P2 — No path-containment check on generator output paths

`src/utils/naming.ts:11-15`:
```ts
export function toPascalCase(str: string): string {
      return str
            .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""))
            .replace(/^(.)/, (_, c) => c.toUpperCase());
}
```
This only special-cases `-`, `_`, and whitespace. It does **not** strip or reject `/`, `\`, or
`..` — a module/entity/feature name of `../../../../evil` passes through essentially unchanged
(only casing of any letters is touched). This is the only transform applied to `-m/--module`
(`dbAddMigrationCommand`, `src/commands/db.ts:27`) and to the positional name argument to
`scripe new-module` (`src/commands/new-module.ts:43`) before it is joined into a filesystem path:
`generateBackendModule` (`src/generators/backend/module-generator.ts:56`):
`const moduleDir = join(config.paths.backend.modulesDir, naming.name);` — `path.join` resolves
`..` segments rather than rejecting them.

`createFile()` (`src/utils/file-ops.ts:15-26`), which every generator call routes through, performs
**no containment check** before writing:
```ts
export function createFile(filePath: string, content: string, overwrite = false): boolean {
      if (existsSync(filePath) && !overwrite) return false;
      mkdirSync(dirname(filePath), { recursive: true });
      writeFileSync(filePath, content, "utf-8");
      return true;
}
```
A module/entity/feature name containing `../` sequences, run through `scripe new-module` or
`scripe new-feature` at a terminal, can therefore cause generated files to be written outside
`SCRIPE-Backend/src/Modules` / `SCRIPE-Frontend/src/modules` — anywhere the invoking user's OS
permissions allow.

**Mitigating fact, checked directly:** Studio's own HTTP layer independently guards exactly this
input with a strict allowlist — `validateIdentifier()`
(`SCRIPE-Dev-Tools/scripe-studio/engine/src/utils/sanitize.ts:36-41`) requires
`^[A-Za-z][A-Za-z0-9]{0,50}$` before any module/entity name reaches `executeCommand`. So this
finding is scoped to the **bare terminal CLI**, not to Studio-mediated generation.

### F6 — P2 — Three inconsistent secret-handling code paths (no real secret exposed today, but no redaction either)

1. **`scripe info` unconditionally prints a raw connection string as part of ordinary output.**
   `src/commands/info.ts:67`:
   ```ts
   print.kv("Cache", appSettings?.RedisConnectionString ? `Redis (${appSettings.RedisConnectionString})` : "Redis", 4);
   ```
   `RedisConnectionString` is a real, live config key (present in every `appsettings*.json`
   variant, including `appsettings.Production.json`, confirmed via
   `SCRIPE-Backend/src/Host/API/appsettings.json:546` and siblings). `scripe info` is pitched as
   an everyday "platform information dashboard" (`bin/scripe.ts:42-44`), the kind of command
   likely to be run casually, pasted into chat, or screen-shared — yet it is the *only* place in
   the CLI that prints a raw connection string; contrast with `db-lifecycle.ts`'s
   `dbBackupCommand`, which deliberately extracts only the DB name via regex
   (`extractDbName()`, `src/commands/db-lifecycle.ts:289-298`) and never logs the connection
   string itself. Currently benign only because the checked-in default is `localhost:6379` (no
   credential) — the code path itself performs no redaction, so it would print a real embedded
   credential the day one is placed in that field.

2. **`scripe env validate` redacts inconsistently between backend and frontend within the same
   function.** `src/commands/env.ts:63-152` (`envValidateCommand`): the backend/`appsettings.json`
   branch (lines 104-117) deliberately shows only `"[SET]"`/`"[MISSING]"` — real values are never
   printed. The frontend `.env` branch (lines 75-84) does the opposite — line 81:
   `value: actual ? truncateValue(actual) : "[MISSING]"` prints up to 40 characters of the
   **actual** value for every key found in both `.env` and `.env.example`, unconditionally (no
   placeholder check, unlike the parallel logic in `security.ts`'s `runSecretsAudit`, described
   below). With `--json` (line 125-128), this is machine-readable stdout — if run inside a CI
   job whose logs are retained, this is a repeatable, automatable path for whatever the
   frontend `.env` legitimately holds to land in CI log storage.

3. **`scripe secrets generate` echoes freshly generated secret values to the terminal by
   design**, including when targeting `--target production`. `src/commands/security.ts:443-446`:
   ```ts
   console.log(`\n  ✓ ${chalk.bold(s.label)}`);
   console.log(`    ${chalk.dim("Key:")} ${s.key}`);
   console.log(`    ${chalk.green("Value:")} ${s.value}`);
   ```
   There is no `--quiet`/no-echo option. This is a common, largely-expected pattern for a
   secret-generation CLI (the operator needs to see the value to copy it, the same way
   `openssl rand -base64 32` behaves), and the value is minted by this same invocation rather
   than being a pre-existing credential read from somewhere else — but it is still a real
   plaintext-to-stdout path for what can be an actual production JWT/AES/CSRF secret at the
   moment of first use, worth being aware of for anyone running this over a logged/recorded
   session. Contrast with the same file's `runSecretsAudit()` (lines 503-603), which is careful
   never to print a real value — only `[SET]`/`[MISSING]`/`[PLACEHOLDER]`, and only prints the
   literal value when it has already matched a *known placeholder* string (line 553/583,
   `isPlaceholder()`), i.e., specifically when it is provably **not** a real secret.

None of these three currently prints a real secret in this checkout (verified: `RedisConnectionString`
is `localhost:6379`/empty in every tracked `appsettings*.json`; `.env`/`.env.production` in
`SCRIPE-Frontend` are gitignored per `SCRIPE-Frontend/.gitignore:33-34` and
`SCRIPE-Backend/.gitignore:16-24`, and were not opened by this audit). They are flagged as
defects in the tool's redaction discipline, most acutely (2) for its `--json`/CI angle.

### F7 — P3 — Several `db` subcommands are non-functional stubs despite being documented and registered as real operations

All in `SCRIPE-Dev-Tools/scripe-cli/src/commands/db-extended.ts`:

- `dbCompareCommand` (lines 17-48) — registered as `db compare <source> <target>`, "Compare
  database schemas" (`src/registrars/database.ts:85-89`). It never connects to or diffs any
  actual database schema; it only counts local migration `.cs` files per module/provider and
  echoes the `source`/`target` argument strings back without using them.
- `dbAnonymizeCommand` (lines 200-218) — registered as "Scramble PII data in local database."
  Outside `--dry-run` it does nothing but print
  `"Anonymization requires manual SQL scripts — generate with: scripe db export --format sql"`
  (line 216) — no table is touched. `--dry-run`'s preview (lines 206-210) is static, hardcoded
  example text, not derived from real schema/columns.
- `dbExportCommand` (lines 222-265) with the (default) `format=json` prints
  `"JSON export requires running the application's export endpoint"` (line 259) and does
  nothing else. `--format sql` does work (shells to `dotnet ef dbcontext script`) but silently
  defaults to only the `Identity` module if `-m` is omitted (line 243), not "all modules."
- `dbImportCommand` (lines 269-285) never imports anything; it validates the file exists and
  prints `"use your database tool to import"` (lines 282-283).

Not a security risk on its own — a no-op cannot corrupt data — but directly relevant to the
audit's point about whether correctness here is verified or "happened to work": nothing tests
that these commands perform the operation their name and `--help` text claim (see F8), so a
developer trusting `scripe db anonymize` to actually scramble PII before sharing a DB dump would
get a false sense of safety.

### F8 — P2 — Test coverage is minimal and purely reactive

`SCRIPE-Dev-Tools/scripe-cli/tests/` contains exactly **2 files**, run via `vitest run`
(`package.json`):

- `templates.tenant-and-gating.test.ts` — renders 5 of the 88 templates and asserts on emitted
  C# text, but **only** for one specific, already-fixed historical defect class (tenant
  stamping / Boolean feature-gating on generated Create handlers, referenced as "D-07 / closes
  CO-02" in the file's own docstring, lines 1-10).
- `arch-check-scanner.frontend-discovery.test.ts` — a regression test for one specific
  false-positive bug in the `arch-check` frontend scanner (a module-nesting-depth
  miscalculation). It is coupled to the real `SCRIPE-Frontend` tree's current module layout
  (`shared/docs`, `hrms/hrms`) rather than a synthetic fixture, and is silently **skipped**
  (`describe.skipIf(!hasFrontend)`, line 38) — not failed — in any checkout where that submodule
  or those specific paths are absent.

Both existing tests were added *after* something already broke in real use — there is no
systematic/preventive coverage. Zero tests exist for: any `db` command (`add-migration`,
`remove-migration`, `update`, `seed`, `reset`, `backup`, and all of F7's stub commands); the
module/feature generation pipeline end-to-end (no test ever calls `generateBackendModule`/
`generateFrontendModule` and checks the files it produces); the wirer functions that regex/
string-edit shared, hand-maintained files (`addModuleToSln`, `wireApiCsproj`, `wireProgramCs`,
`wireAppsettingsDatabase`, `wireDockerCompose`, `wireServiceDiscovery` — all in
`src/generators/backend/module-wirers.ts` / `sln-modifier.ts`) for correctness or idempotency;
or any of the other 83 templates, including all 6 templates implicated in F1 — a test in
exactly the same style as the existing `templates.tenant-and-gating.test.ts` would have caught
F1 immediately, but none was written for that defect class.

Given the CLI self-describes as 123 commands, this is roughly 2 tested defect-classes total, not
2/123 commands meaningfully covered — actual behavioral coverage is close to zero outside the
two incidents above.

### F9 — P2 — Studio Engine: two inconsistent argument validators, weaker one is on the generic passthrough

Studio Engine has **two different** input-validation implementations:

- `SCRIPE-Dev-Tools/scripe-studio/engine/src/services/security-policy.service.ts:8-27` —
  `SecurityPolicyService.checkCommand()`, used by the generic passthrough
  (`POST /api/commands/execute`, `commands.controller.ts:31`) and the WebSocket `command:execute`
  event (`server.ts:141`). Its `BLOCKED_ARG_PATTERNS` (lines 20-27) is
  `/[;&|`$]/` for shell metacharacters (no backslash, no `(){}!<>`, no newline) and `/\.\.\//`
  for traversal — **forward-slash only**.
- `SCRIPE-Dev-Tools/scripe-studio/engine/src/utils/sanitize.ts:6` — `SHELL_METACHAR =
  /[;&|`$(){}!><\n\r\\]/` (includes backslash and a wider character class), plus
  `validateIdentifier()` (lines 36-41), a strict `^[A-Za-z][A-Za-z0-9]{0,50}$` allowlist. This
  is the one used by the purpose-built `generators.controller.ts` and `database.controller.ts`
  routes (confirmed by direct read of both files).

On Windows (confirmed as this environment's actual OS), a backslash-based traversal payload
(`..\..\`) or an argument containing `(`, `)`, `{`, `}`, `!`, `<`, `>`, or a newline would be
**rejected** by `sanitize.ts`'s validators but **accepted** by `security-policy.service.ts`'s
`checkCommand()` — i.e., exactly the two routes that accept the most free-form arguments (the
generic command-execute passthrough and the WebSocket channel) carry the weaker of the two
validators the same codebase already has the stronger version of.

**Compensating controls, checked directly and confirmed present:** every `/api/*` route (except
`/health`, `/docs/ingest`, `/docs/reconcile`) requires a bearer token generated fresh per process
start and written to `.studio/token` (`server.ts:25-31,87-99`); WebSocket connections require
the same token (`server.ts:112-119`); CORS is restricted to a fixed localhost-origin allowlist
(`server.ts:34-48`); a 200-req/min per-IP rate limit applies (`server.ts:54-83`); `.studio/` is
gitignored at repo root (`.gitignore:20`, confirmed via `git check-ignore -v .studio/token`), so
the token cannot leak via git. This meaningfully bounds the finding to "a second, weaker
validator exists where a stronger one was already written for a sibling endpoint," not "the
Studio API is open to the network with no protection."

---

## (d) Verdict

**NOT-YET-PASS.**

Three P1 blocking findings, all independently evidenced against real, current source (not
inference):

1. **F1** — the code generator perpetuates the exact throwing-`Decrypt()` defect class this
   session is actively spending a dedicated remediation wave eliminating from the rest of the
   codebase (`reports/system-recovery/SCRIPE_Encrypted_Id_Safe_Decode_Contract.md`,
   `SCRIPE_System_Recovery_Master_Ledger.md:1814-1845`) — confirmed by direct template read and
   by diffing against the real, already-fixed `Hrms.UpdateStaffMemberCommandHandler.cs`.
2. **F2** — `scripe db update`, the command every module-schema change goes through, has no
   confirmation, no dry-run, and can silently resolve to Production via an ambient environment
   variable alone (no CLI flag required).
3. **F3** — Studio's HTTP API for `db reset` hard-codes past the one safety gate the CLI itself
   has for that exact command, with nothing added in its place.

Six further P2/P3 findings (F4–F9) are recorded for the same wave: a systemic unescaped-shell-
interpolation pattern across ~40 call sites, no path-containment check on generator output
(mitigated for Studio-mediated generation only), three secret-redaction inconsistencies (none
live-exploited today), several `db` subcommands that are documented as real but are inert stubs,
near-zero and purely-reactive test coverage, and a second, weaker argument validator on Studio's
generic command passthrough.

No new exposed real secret was found anywhere in the CLI, its templates, or `scripe-studio`'s
source. Nothing in this report should be read as reopening the already-closed prior production
DB password finding from earlier this session.
