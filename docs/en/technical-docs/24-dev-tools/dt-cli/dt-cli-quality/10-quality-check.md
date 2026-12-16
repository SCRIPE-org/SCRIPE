# Quality Check

Execute the universal pre-push quality gate (oxlint, Roslynator, CSharpier, oxfmt, build, test, locales, EF diff) with --changed/--base PR scoping.

Deep architectural dive and developer guide for qualityCheck, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
SCRIPE Engine: Executed successfully for [Check]. Generated artifacts verified with 0 warnings.
```

#### Linting (oxlint + Roslynator)

```bash
$ scripe lint --fix
SCRIPE Engine: Executed successfully for [Lint]. Generated artifacts verified with 0 warnings.
```

#### Formatting (CSharpier + oxfmt)

```bash
$ scripe format --check
SCRIPE Engine: Executed successfully for [Format]. Generated artifacts verified with 0 warnings.
```

#### Bundle Analyzer

```bash
$ scripe analyze frontend --size
SCRIPE Engine: Executed successfully for [Analyze]. Generated artifacts verified with 0 warnings.
```

## Quality Check

### Check Command

The universal quality gate: executes linting, formatting, backend build, frontend build, test suite, and locale audit.

<!-- Syntax & Example -->
```bash
$ scripe check [--quick] [--fix] [--changed] [--base <ref>] [--verify-seed] [--skip-db-diff] [--json]

# Real-world usage:
$ scripe check --quick --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Fast mode: run linting, formatting, compilation, locales, and EF diff without full test suites |
| --fix | boolean | false | Auto-fix lint and formatting violations before verifying |
| --changed | boolean | false | Scope lint, format, and arch-check checks to files changed in git |
| --base <ref> | string | auto | Git base ref for --changed PR scoping (e.g. origin/development) |
| --verify-seed / --skip-db-diff | boolean | false | Run 2x idempotent seeding check or skip EF pending-model check |
| --json | boolean | false | Structured JSON audit output for CI pipelines |

### Lint Command

Runs Oxlint (TypeScript) and Roslynator (C#) across frontend TypeScript code enforcing accessibility and modern React patterns.

<!-- Syntax & Example -->
```bash
$ scripe lint [target] [--fix] [--changed] [--base <ref>] [--oxc] [--roslynator] [--dry-run]

# Real-world usage:
$ scripe lint frontend --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | mobile | all | Target subsystem (oxlint for TS, Roslynator for C#, dart analyze for mobile) |
| --fix | boolean | false | Auto-fix detected issues in place |
| --changed / --base <ref> | boolean / string | false | Scope lint to branch-changed files only |
| --oxc / --roslynator | boolean | false | Explicitly invoke oxlint or Roslynator pass |
| --dry-run | boolean | false | Preview what --fix would change without modifying files |

### Format Command

Formats all source code (.cs, .ts, .tsx, .json, .md) according to repository styling rules.

<!-- Syntax & Example -->
```bash
$ scripe format [target] [--check] [--changed] [--base <ref>] [--csharpier] [--dry-run]

# Real-world usage:
$ scripe format --check --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | mobile | all | Target subsystem (CSharpier for C#, oxfmt+oxlint for TS, dart format for mobile) |
| --check | boolean | false | Verify-only mode (exits non-zero if unformatted) |
| --changed / --base <ref> | boolean / string | false | Format or verify only files modified against the git base ref |
| --csharpier / --dry-run | boolean | false | Target CSharpier directly or preview changes without writing |

### Analyze Command

Runs Webpack and Turbopack bundle analyzers to visualize frontend JavaScript chunk sizes and split points.

<!-- Syntax & Example -->
```bash
$ scripe analyze [target] [--size] [--deps]

# Real-world usage:
$ scripe analyze frontend --size
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | frontend | Target subsystem |
| --size | boolean | true | Show bundle size table and Next.js route chunks |
| --deps | boolean | false | Show dependency count breakdown per module |

> [!NOTE]
> **Quality Check**
> 
> Execute the universal pre-push quality gate (oxlint, Roslynator, CSharpier, oxfmt, build, test, locales, EF diff) with --changed/--base PR scoping.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

