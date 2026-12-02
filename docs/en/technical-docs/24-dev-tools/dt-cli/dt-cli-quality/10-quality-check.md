# Quality Check

Comprehensive architectural reference and operational manual for qualityCheck within the SCRIPE ecosystem.

Deep architectural dive and developer guide for qualityCheck, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
SCRIPE Engine: Executed successfully for [Check]. Generated artifacts verified with 0 warnings.
```

#### Linting (oxlint)

```bash
$ scripe lint --fix
SCRIPE Engine: Executed successfully for [Lint]. Generated artifacts verified with 0 warnings.
```

#### Formatting (CSharpier)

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
$ scripe check [--quick] [--fix] [--json]

# Real-world usage:
$ scripe check --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Fast mode: run linting + compilation only, skipping test execution |
| --fix | boolean | false | Automatically auto-fix lint and code formatting violations before verifying |
| --json | boolean | false | Structured JSON audit output for pull request gatekeepers |

### Lint Command

Runs Oxlint and ESLint across frontend TypeScript code enforcing accessibility and modern React patterns.

<!-- Syntax & Example -->
```bash
$ scripe lint [target] [--fix] [--dry-run]

# Real-world usage:
$ scripe lint frontend --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Target codebase subsystem |
| --fix | boolean | false | Auto-fix detected stylistic issues in place |
| --dry-run | boolean | false | Preview what --fix would change without modifying files |

### Format Command

Formats all source code (.cs, .ts, .tsx, .json, .md) according to repository styling rules.

<!-- Syntax & Example -->
```bash
$ scripe format [target] [--check] [--dry-run]

# Real-world usage:
$ scripe format --check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Target subsystem |
| --check | boolean | false | Verify-only mode (fails with non-zero exit code if unformatted) |
| --dry-run | boolean | false | Show unified diff of unformatted files |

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
> Comprehensive architectural reference and operational manual for qualityCheck within the SCRIPE ecosystem.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

