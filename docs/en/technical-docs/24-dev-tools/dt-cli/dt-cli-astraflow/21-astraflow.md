# AstraFlow CLI

Install, call and automate the AstraFlow.Cli dotnet tool through scripe astraflow: inspect, validate, report, diff, graph, scan, baselines, CI compare gate, export bundle and doctor.

AstraFlow ships a dotnet tool, AstraFlow.Cli (command astraflow, version 2.3.0), that statically inspects a codebase for AstraFlow handlers, notifications, mapping rules and projections. SCRIPE wraps it as scripe astraflow so that the tool version stays pinned to the backend, every command defaults to SCRIPE-Backend, and results can be saved, compared and exported.

Three command families exist: lifecycle (install, update, uninstall, status, versions), passthrough (inspect, validate, report, diff, graph, scan, run) and SCRIPE workflows (baseline, baselines, compare, export, doctor). Everything is also available visually in SCRIPE Studio on the AstraFlow page.

## Command map

| Command | Kind | Purpose |
| --- | --- | --- |
| scripe astraflow install | Lifecycle | Installs AstraFlow.Cli as a global dotnet tool. Without --tool-version it installs the version pinned in SCRIPE-Backend/Directory.Packages.props. |
| scripe astraflow update | Lifecycle | Updates AstraFlow.Cli to the pinned version, or to the version given with --tool-version. |
| scripe astraflow uninstall | Lifecycle | Uninstalls the AstraFlow.Cli dotnet tool. |
| scripe astraflow status | Lifecycle | Shows the installed AstraFlow CLI version next to the pinned version. |
| scripe astraflow versions | Lifecycle | Lists the pinned AstraFlow package family versions. |
| scripe astraflow inspect | Passthrough | Inspects handlers, notifications, mappings or projections. Pass one of the four kinds and/or a path; without a kind all sections are reported. |
| scripe astraflow validate | Passthrough | Validates AstraFlow registrations and mapping plans. The exit code is 1 only when the path does not exist or a .json target is not valid JSON. |
| scripe astraflow report | Passthrough | Generates the full AstraFlow report: handlers, notifications, mappings, projections and findings. |
| scripe astraflow diff | Passthrough | Compares two JSON reports by their section:id sets and lists what was added and removed. |
| scripe astraflow graph | Passthrough | Exports the handler and mapping graph as Mermaid (default) or DOT. |
| scripe astraflow scan | Passthrough | Scans .cs and .csproj files for MediatR and AutoMapper usage that can migrate to AstraFlow. |
| scripe astraflow run | Passthrough | Runs any raw AstraFlow CLI command. Everything after -- is forwarded to astraflow unchanged. |
| scripe astraflow baseline | Workflow | Runs a JSON report and saves it as a named baseline in .scripe/astraflow/baselines/<name>.json. |
| scripe astraflow baselines | Workflow | Lists the saved baselines. |
| scripe astraflow compare | Workflow | Produces a fresh report and diffs it against a saved baseline. With --fail-on-change it becomes a CI gate that exits 1 when anything was added or removed. |
| scripe astraflow export | Workflow | Writes every report format (json, md, sarif, txt), both graph formats (mmd, dot), scan.json and validate.json into one folder, by default reports/astraflow/<timestamp>. |
| scripe astraflow doctor | Workflow | Checks the .NET SDK, whether the CLI is installed and in sync, package family lockstep, central package management without hardcoded versions, generator isolation (PrivateAssets=all) and legacy MediatR/AutoMapper references. |

## Lifecycle commands

### scripe astraflow install

Installs AstraFlow.Cli as a global dotnet tool. Without --tool-version it installs the version pinned in SCRIPE-Backend/Directory.Packages.props.

<!-- Syntax & Example -->
```bash
$ scripe astraflow install [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow install --dry-run
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | Install or update to this exact version instead of the pinned one. |
| --dry-run | boolean | false | Print the underlying command instead of running it. |

### scripe astraflow update

Updates AstraFlow.Cli to the pinned version, or to the version given with --tool-version.

<!-- Syntax & Example -->
```bash
$ scripe astraflow update [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow update --tool-version 2.4.7
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | Install or update to this exact version instead of the pinned one. |
| --dry-run | boolean | false | Print the underlying command instead of running it. |

### scripe astraflow uninstall

Uninstalls the AstraFlow.Cli dotnet tool.

<!-- Syntax & Example -->
```bash
$ scripe astraflow uninstall [--dry-run]

# Example:
$ scripe astraflow uninstall --dry-run
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Print the underlying command instead of running it. |

### scripe astraflow status

Shows the installed AstraFlow CLI version next to the pinned version.

<!-- Syntax & Example -->
```bash
$ scripe astraflow status [--json]

# Example:
$ scripe astraflow status --json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Emit machine-readable JSON. |

### scripe astraflow versions

Lists the pinned AstraFlow package family versions.

<!-- Syntax & Example -->
```bash
$ scripe astraflow versions [--json]

# Example:
$ scripe astraflow versions --json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Emit machine-readable JSON. |

## Analysis commands (passthrough)

### scripe astraflow inspect

Inspects handlers, notifications, mappings or projections. Pass one of the four kinds and/or a path; without a kind all sections are reported.

<!-- Syntax & Example -->
```bash
$ scripe astraflow inspect [handlers|notifications|mappings|projections] [path] [--detail] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow inspect handlers --detail -o markdown --out handlers.md
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target...] | string | SCRIPE-Backend | handlers, notifications, mappings or projections, optionally followed by a path. |
| --detail | boolean | false | Include detailed rows in the inspection output. |
| -o, --output <fmt> | enum | json | Output format: json, markdown, sarif or text. AstraFlow default: json. |
| --out <file> | path | - | Save the output to this file. |
| --dry-run | boolean | false | Print the underlying command instead of running it. |

### scripe astraflow validate

Validates AstraFlow registrations and mapping plans. The exit code is 1 only when the path does not exist or a .json target is not valid JSON.

<!-- Syntax & Example -->
```bash
$ scripe astraflow validate [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow validate -o sarif --out validate.sarif
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Folder or file to analyze. Default: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Output format: json, markdown, sarif or text. AstraFlow default: json. |
| --out <file> | path | - | Save the output to this file. |
| --dry-run | boolean | false | Print the underlying command instead of running it. |

### scripe astraflow report

Generates the full AstraFlow report: handlers, notifications, mappings, projections and findings.

<!-- Syntax & Example -->
```bash
$ scripe astraflow report [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow report -o json --out report.json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Folder or file to analyze. Default: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Output format: json, markdown, sarif or text. AstraFlow default: json. |
| --out <file> | path | - | Save the output to this file. |
| --dry-run | boolean | false | Print the underlying command instead of running it. |

### scripe astraflow diff

Compares two JSON reports by their section:id sets and lists what was added and removed.

<!-- Syntax & Example -->
```bash
$ scripe astraflow diff <before.json> <after.json> [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow diff before.json after.json -o markdown
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <before> | path | - | Earlier JSON report (required). |
| <after> | path | - | Later JSON report (required). |
| -o, --output <fmt> | enum | json | Output format: json, markdown or text. AstraFlow default: json. |
| --out <file> | path | - | Save the output to this file. |
| --dry-run | boolean | false | Print the underlying command instead of running it. |

### scripe astraflow graph

Exports the handler and mapping graph as Mermaid (default) or DOT.

<!-- Syntax & Example -->
```bash
$ scripe astraflow graph [path] [--format mermaid|dot] [--direction TB|LR] [--cluster] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow graph --format mermaid --direction LR --cluster --out graph.mmd
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Folder or file to analyze. Default: SCRIPE-Backend. |
| --format <fmt> | enum | mermaid | Graph format: mermaid or dot. AstraFlow default: mermaid. |
| --direction <dir> | enum | - | Layout direction: TB (top to bottom) or LR (left to right). |
| --cluster | boolean | false | Group graph nodes into clusters by module. |
| --out <file> | path | - | Save the output to this file. |
| --dry-run | boolean | false | Print the underlying command instead of running it. |

### scripe astraflow scan

Scans .cs and .csproj files for MediatR and AutoMapper usage that can migrate to AstraFlow.

<!-- Syntax & Example -->
```bash
$ scripe astraflow scan [path] [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow scan -o markdown --out migration-candidates.md
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Folder or file to analyze. Default: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Output format: json, markdown or text. AstraFlow default: json. |
| --out <file> | path | - | Save the output to this file. |
| --dry-run | boolean | false | Print the underlying command instead of running it. |

### scripe astraflow run

Runs any raw AstraFlow CLI command. Everything after -- is forwarded to astraflow unchanged.

<!-- Syntax & Example -->
```bash
$ scripe astraflow run [--dry-run] -- <raw astraflow args>

# Example:
$ scripe astraflow run -- inspect handlers .\SCRIPE-Backend\src --detail
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <args...> | string[] | - | Raw arguments forwarded to astraflow (required, after --). |
| --dry-run | boolean | false | Print the underlying command instead of running it. |

## SCRIPE workflow commands

### scripe astraflow baseline

Runs a JSON report and saves it as a named baseline in .scripe/astraflow/baselines/<name>.json.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baseline [name] [path] [--json]

# Example:
$ scripe astraflow baseline before-refactor
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [name] | string | baseline | Baseline name. Letters, digits, dot, dash or underscore (max 64). Default: baseline. |
| [path] | path | SCRIPE-Backend | Folder or file to analyze. Default: SCRIPE-Backend. |
| --json | boolean | false | Emit machine-readable JSON. |

### scripe astraflow baselines

Lists the saved baselines.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baselines [--json]

# Example:
$ scripe astraflow baselines --json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Emit machine-readable JSON. |

### scripe astraflow compare

Produces a fresh report and diffs it against a saved baseline. With --fail-on-change it becomes a CI gate that exits 1 when anything was added or removed.

<!-- Syntax & Example -->
```bash
$ scripe astraflow compare [name] [path] [-o json|markdown|text] [--fail-on-change] [--json]

# Example:
$ scripe astraflow compare before-refactor --fail-on-change
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [name] | string | baseline | Baseline name. Letters, digits, dot, dash or underscore (max 64). Default: baseline. |
| [path] | path | SCRIPE-Backend | Folder or file to analyze. Default: SCRIPE-Backend. |
| -o, --output <fmt> | enum | summary | Output format: json, markdown or text. Without it a summary is printed. |
| --fail-on-change | boolean | false | Exit 1 when anything was added or removed compared with the baseline (CI gate). |
| --json | boolean | false | Emit machine-readable JSON. |

### scripe astraflow export

Writes every report format (json, md, sarif, txt), both graph formats (mmd, dot), scan.json and validate.json into one folder, by default reports/astraflow/<timestamp>.

<!-- Syntax & Example -->
```bash
$ scripe astraflow export [path] [--out <dir>] [--json]

# Example:
$ scripe astraflow export --out reports/astraflow/release-2026-11
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [path] | path | SCRIPE-Backend | Folder or file to analyze. Default: SCRIPE-Backend. |
| --out <dir> | path | reports/astraflow/<timestamp> | Output folder. Default: reports/astraflow/<timestamp>. |
| --json | boolean | false | Emit machine-readable JSON. |

### scripe astraflow doctor

Checks the .NET SDK, whether the CLI is installed and in sync, package family lockstep, central package management without hardcoded versions, generator isolation (PrivateAssets=all) and legacy MediatR/AutoMapper references.

<!-- Syntax & Example -->
```bash
$ scripe astraflow doctor [--json]

# Example:
$ scripe astraflow doctor --json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Emit machine-readable JSON. |

## Recommended workflow

Install once, save a baseline before a refactor, change the code, compare to see exactly which handlers, notifications, mappings or projections were added or removed, and export the full evidence bundle.

```mermaid
graph LR
    install(["install"])
    baseline(["baseline"])
    change{{"Change code"}}
    compare(["compare"])
    export(["export"])
    install -->|"Pinned version"| baseline
    baseline -->|"Snapshot saved"| change
    change -->|"Added / removed"| compare
    compare -->|"Evidence bundle"| export
```

<!-- Workflow -->
```bash
$ scripe astraflow install
$ scripe astraflow baseline before-refactor
# ... change code ...
$ scripe astraflow compare before-refactor
$ scripe astraflow export
```

## Exit codes

| Exit code | When |
| --- | --- |
| 0 | Success. |
| 1 | Any passthrough command: the exit code of astraflow is propagated unchanged. |
| 1 | validate: only when the path does not exist or a .json target is invalid. |
| 1 | compare --fail-on-change: the report differs from the baseline. Also when the baseline name is invalid or the baseline file does not exist. |
| 1 | export: at least one export entry failed. |
| 1 | doctor: at least one check has status fail. Warnings do not change the exit code. |
| 1 | baseline / compare: invalid baseline name, or the underlying report failed. |

## Report JSON shape

Every JSON report from the AstraFlow CLI has the same shape, which is what baseline, compare and the Studio result view are built on. Item ids are what diff compares as <section>:<id> sets.

<!-- Report shape -->
```json
{
  "command": "report",
  "timestamp": "<ISO-8601>",
  "path": "<analyzed path>",
  "status": "<status>",
  "sections": [
    { "name": "<section>", "items": [ { "id": "File.cs:42:request-handler", "type": "<type>", "source": "<file>", "detail": "<detail>" } ] }
  ],
  "findings": [
    { "code": "<code>", "severity": "<severity>", "subject": "<subject>", "message": "<message>" }
  ]
}
```

## CI recipes

Two common gates: fail the pipeline when the handler surface changes unexpectedly, and publish SARIF so findings show up in code scanning.

#### Compare gate

<!-- .github/workflows/astraflow.yml -->
```yaml
- name: Install AstraFlow CLI
  run: scripe astraflow install
- name: Fail when handlers / mappings changed
  run: scripe astraflow compare main-baseline --fail-on-change
```

#### SARIF upload

<!-- .github/workflows/astraflow-sarif.yml -->
```yaml
- name: Generate SARIF
  run: scripe astraflow validate -o sarif --out astraflow.sarif
- name: Upload SARIF
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: astraflow.sarif
```

#### Evidence bundle

<!-- .github/workflows/astraflow-export.yml -->
```yaml
- name: Export AstraFlow evidence
  run: scripe astraflow export --out reports/astraflow/ci
- uses: actions/upload-artifact@v4
  with:
    name: astraflow-evidence
    path: reports/astraflow/ci
```

> [!NOTE]
> **CI recipes**
> 
> The baseline file lives in .scripe/astraflow/baselines/. Commit it (or restore it as a CI artifact) so compare has something to diff against.

## Try it

**AstraFlow CLI session**

#### Status

```bash
$ scripe astraflow status --json
# Compares the installed tool with the version pinned in SCRIPE-Backend/Directory.Packages.props.
# --json prints the same data for scripts.
```

#### Report

```bash
$ scripe astraflow report --out report.json
# Measured on SCRIPE-Backend/src (about 6 seconds):
#   952 handlers, 5 notifications, 6 mappings, 3 projections
# Output is JSON unless -o is given; --out saves it to a file.
```

#### Compare

```bash
$ scripe astraflow compare before-refactor --fail-on-change
# 1) Reports now. 2) Diffs against .scripe/astraflow/baselines/before-refactor.json.
# With --fail-on-change the exit code is 1 when anything was added or removed.
# Item ids embed line numbers, so inserting a line above a handler shows up as removed + added.
```

#### Doctor

```bash
$ scripe astraflow doctor
# On this repository every check passes except one warning:
#   WARN  1 file(s) still reference MediatR or AutoMapper
# Checks: .NET SDK, CLI installed and in sync, package family lockstep,
# central package management, generator isolation, legacy MediatR/AutoMapper.
```

#### Scan

```bash
$ scripe astraflow scan -o markdown
# Finds MediatR / AutoMapper usage in .cs and .csproj files.
# Measured on SCRIPE-Backend/src: about 25 seconds, 1 migration candidate.
```

## Caveats and troubleshooting

> [!WARNING]
> **Item ids embed line numbers**
> 
> Ids look like File.cs:42:request-handler. Inserting or deleting a line above a handler changes its id, so diff and compare report it as removed plus added even though the handler did not change. Treat small paired add/remove entries in the same file as noise, and refresh the baseline after large edits.

> [!WARNING]
> **The inspection is a text scan, not Roslyn**
> 
> AstraFlow CLI looks for the tokens IRequestHandler<, IStreamRequestHandler<, INotificationHandler<, IObjectMappingRule and IProjection<. It performs no semantic analysis: handlers registered dynamically, generated code or tokens inside comments and strings are not understood as such.

> [!NOTE]
> **validate exit code semantics**
> 
> validate exits 1 only when the target path is missing or a .json target is not valid JSON. Findings in the report do not change the exit code, so read the findings array (or use SARIF) instead of relying on the exit status to gate quality.

> [!NOTE]
> **Long scans on the full backend**
> 
> On SCRIPE-Backend/src a report takes about 6 seconds, graph about 4 seconds (972 lines) and scan about 25 seconds. Narrow the path to a module folder while iterating, and prefer export or report in CI over repeated scan runs.

> [!NOTE]
> **Default paths differ**
> 
> scripe astraflow commands default to SCRIPE-Backend, while the raw astraflow tool (and scripe astraflow run) defaults to the current directory. Pass an explicit path when you call run from a different working directory.

> [!TIP]
> **Preview before you run**
> 
> Lifecycle and passthrough commands accept --dry-run and print the exact underlying command. Use it to copy the line into scripts, or to verify the version that install or update would use.

---

## See Also

- [AstraFlow](../../technical-docs/24-dev-tools/dt-studio/dt-studio-astraflow)
- [Arch Intel](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Quality Check](../../technical-docs/24-dev-tools/dt-cli/dt-cli-quality)

