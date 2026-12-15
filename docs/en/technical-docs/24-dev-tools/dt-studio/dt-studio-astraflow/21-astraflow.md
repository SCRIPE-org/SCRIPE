# AstraFlow

Tour of the AstraFlow page in SCRIPE Studio: Workbench, Graph viewer, Baselines and Doctor tabs, plus the engine API behind them.

SCRIPE Studio exposes the whole AstraFlow CLI integration on one page, /astraflow, reachable from the sidebar under Infrastructure > AstraFlow. It has four tabs: Workbench, Graph, Baselines and Doctor. Everything it does is the same scripe astraflow functionality documented on the AstraFlow CLI page, so results are identical to the terminal.

Studio package version is 5.1.0 and CLI 5.1.0. The pinned AstraFlow package family is shown on the Workbench so you can see which version install and update will use.

## Page structure

```mermaid
graph LR
    page(["/astraflow"])
    wb(["Workbench"])
    gr(["Graph"])
    bl(["Baselines"])
    dr(["Doctor"])
    page -->|"Tab"| wb
    wb -->|"Tab"| gr
    gr -->|"Tab"| bl
    bl -->|"Tab"| dr
```

## Workbench tab

The Workbench runs any scripe astraflow command from a form. Each command has its own form, and a live line shows the exact CLI command being built so you can copy it into a terminal or script.

| Control | Behavior |
| --- | --- |
| Command form | One form per command with the same parameters as the CLI (path, output format, detail, --out and so on). |
| Live CLI line | Shows the command exactly as it will run and can be copied with one click. |
| Run | Runs the command and renders the structured result view below. Output is also streamed to the Studio terminal. |
| Open in terminal | Opens the Studio terminal with the command so you can run or edit it there. |
| Export bundle card | Runs export and writes every report, graph, scan and validate file into one folder (reports/astraflow/<timestamp> by default). |
| Pinned package family | Lists the AstraFlow package versions pinned in Directory.Packages.props, the same data as scripe astraflow versions. |

### Structured result view

Report-shaped results (sections of items plus findings) are rendered as cards instead of raw JSON, and the raw output is always one click away.

| Control | Behavior |
| --- | --- |
| Section cards | One card per report section (handlers, notifications, mappings, projections) with its item count. |
| Search | Free-text search across item ids, sources and details. |
| Type and module filters | Narrow the list to one item type or one module. |
| Paging | Large result sets (the backend has hundreds of handlers) are paged. |
| CSV download | Exports the currently filtered items as a CSV file. |
| Findings by severity | Findings (code, severity, subject, message) are grouped by severity. |
| Raw view and download | Switch to the unprocessed output and download it as a file. |

## Graph tab

The Graph tab generates the handler and mapping graph and shows it in an interactive viewer that follows the active Studio theme. On SCRIPE-Backend/src the graph is about 972 lines, so the viewer can cap how many items each section draws.

| Control | Behavior |
| --- | --- |
| Generate | Inputs: path, direction (TB or LR) and cluster. Runs the graph command and loads the result into the viewer. |
| Theme-aware viewer | Colors follow the active Studio theme, so light and dark both stay readable. |
| Section toggles | Show or hide each section of the graph independently. |
| Per-section item cap | Choose 100, 250, 500 or 1000 items per section to keep large graphs responsive. |
| Zoom, pan, fit, fullscreen | Navigate large graphs with zoom, pan, a fit-to-view button and a fullscreen mode. |
| Downloads | SVG, PNG, Mermaid (filtered to what is shown), the full .mmd, DOT, and a copy button. |

## Baselines tab

The Baselines tab is the visual front end of baseline, baselines and compare. Baselines are stored in .scripe/astraflow/baselines.

| Control | Behavior |
| --- | --- |
| Save | Saves a new baseline from the current code under a name you choose (letters, digits, dot, dash, underscore; max 64). |
| List | Shows every saved baseline. |
| Download JSON | Downloads the stored baseline report as a JSON file. |
| Compare now | Reports the current code and diffs it against the selected baseline, listing what was added and what was removed. |

> [!NOTE]
> **Save**
> 
> Because item ids contain line numbers, a single inserted line can appear as one removed and one added entry. Save a fresh baseline after large edits.

## Doctor tab

The Doctor tab runs the same checks as scripe astraflow doctor and lists each as pass, warn or fail. Where an automatic repair exists, the check offers Run fix.

| Control | Behavior |
| --- | --- |
| Checks performed | .NET SDK; CLI installed and in sync; package family lockstep; central package management with no hardcoded versions; generator isolation (PrivateAssets=all); legacy MediatR/AutoMapper references. |

On this repository every check passes except one warning: 1 file(s) still reference MediatR or AutoMapper.

## Engine API

The Studio page talks to the Studio engine through authenticated endpoints under /api. They wrap the same CLI functionality, so you can script them too.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/astraflow/status | Installed vs pinned AstraFlow CLI version. |
| GET | /api/astraflow/commands | Catalog of available commands used to build the forms. |
| POST | /api/astraflow/install | Install AstraFlow.Cli. |
| POST | /api/astraflow/update | Update AstraFlow.Cli. |
| POST | /api/astraflow/uninstall | Uninstall AstraFlow.Cli. |
| POST | /api/astraflow/run | Run a command; output streams to the Studio terminal. |
| POST | /api/astraflow/preview | Preview the exact CLI line without running it. |
| GET | /api/astraflow/doctor | Run the doctor checks. |
| GET | /api/astraflow/baselines | List saved baselines. |
| POST | /api/astraflow/baseline | Save a baseline. |
| GET | /api/astraflow/baselines/:name | Fetch one baseline by name (JSON). |
| POST | /api/astraflow/compare | Compare the current code with a baseline. |
| POST | /api/astraflow/export | Write the export bundle. |

## Quick tour

### Step 1: Open the page

Choose Infrastructure > AstraFlow in the Studio sidebar (route /astraflow). If the CLI is missing, install it from the Workbench.

### Step 2: Run a report

In Workbench pick report, leave the default path, press Run and filter the section cards.

### Step 3: Save a baseline

Open Baselines, name it before-refactor and save. Change code, then press Compare now.

### Step 4: Look at the graph

Open Graph, choose direction and cluster, generate, then lower the per-section cap if the view is crowded.

> [!NOTE]
> **Same results as the terminal**
> 
> Studio adds no analysis of its own. Limits such as line-number ids, the text-token scan and the roughly 25 second scan on SCRIPE-Backend/src apply here exactly as described on the AstraFlow CLI page.

---

## See Also

- [AstraFlow CLI](../../technical-docs/24-dev-tools/dt-cli/dt-cli-astraflow)
- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Engine Api](../../technical-docs/24-dev-tools/dt-studio/dt-studio-internals)

