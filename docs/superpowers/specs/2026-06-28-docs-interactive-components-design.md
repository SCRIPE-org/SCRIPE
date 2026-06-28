# Spec: Interactive Docs Content Blocks Expansion (v2)

- **Date**: 2026-06-28
- **Status**: Draft (Approved in Brainstorming)
- **Author**: Antigravity
- **Target Module**: Docs (Frontend)

---

## 1. Overview & Context

This specification defines the extension of the SCRIPE documentation portal content components to support highly interactive developer-focused components. The goal is to provide a premium, visually engaging B2B SaaS dashboard feel (purple/violet theme tokens, glassmorphic accents, micro-animations, and complete English/Arabic bilingual parity) without bloating the frontend bundle size or introducing heavy external canvas/diagram libraries.

---

## 2. Component Architecture

All components follow the SCRIPE sub-module presentation structure. Visual blocks are separated into **Presentation Content Blocks** (targets of the main dispatcher) and **UI Helpers** (placed under the `ui/` directory of the docs module).

### Folder Mapping

```
SCRIPE-Frontend/src/modules/docs/src/
├── domain/
│   └── entities/
│       └── DocSection.ts             [MODIFY] - Extend types & schemas
└── presentation/
    ├── components/
    │   ├── content/
    │   │   ├── DocContent.tsx        [MODIFY] - Map new dispatcher targets
    │   │   ├── InteractiveTerminal.tsx [NEW] - CLI simulation block
    │   │   ├── FileExplorer.tsx      [NEW] - Project directory walkthrough block
    │   │   ├── InteractiveDiagram.tsx [NEW] - Flow/Sequence diagram block
    │   │   ├── BilingualGlossary.tsx  [NEW] - EN/AR terminology block
    │   │   ├── CompatibilityMatrix.tsx [NEW] - Grid support matrix block
    │   │   ├── PipelineSimulator.tsx  [NEW] - AstraFlow execution flow visualizer
    │   │   ├── ConfigBuilder.tsx      [NEW] - Live appsettings.json builder
    │   │   └── SchemaVisualizer.tsx   [NEW] - Interactive table schema viewer
    │   └── ui/
    │       ├── TerminalTab.tsx       [NEW] - Tab primitives for Terminal
    │       ├── FileTreeNode.tsx      [NEW] - Expandable directory nodes
    │       ├── DiagramNodeItem.tsx   [NEW] - Interactive graph nodes
    │       ├── GlossaryCard.tsx      [NEW] - EN/AR flip terminology cards
    │       ├── MatrixCellBadge.tsx   [NEW] - Badge indicators for compat matrices
    │       ├── PipelineNodeItem.tsx  [NEW] - Middleware pipeline item
    │       └── SchemaColumnRow.tsx   [NEW] - Column metadata row
    └── styles/
        └── docs.css                  [MODIFY] - CSS Variables, glassmorphism, animations
```

---

## 3. Detailed Component Designs

### A. Interactive Terminal (`interactive-terminal`)
- **Block Layout**: Renders a dark, sleek terminal window (`--docs-terminal-bg`) with macOS-style window controls (Red, Yellow, Green dots).
- **Tabs**: Tabbed headers showing executable commands. Clicking a tab updates the active command and prompt screen.
- **Copy Function**: A "Copy Command" button is present in the top-right header, displaying a checkmark check on success.
- **UI Helper**: `TerminalTab.tsx` manages active states and hover visual changes.

### B. Clean Architecture File Explorer (`file-explorer`)
- **Block Layout**: Split view layout (left: collapsible file tree sidebar; right: detail panel explaining guidelines).
- **Behavior**: Clicking a folder expands/collapses it. Clicking a file highlights it and updates the detail panel on the right with the file's architectural purpose.
- **UI Helper**: `FileTreeNode.tsx` recursively renders nodes, applying folder/file symbols and indent margins.

### C. Interactive Flow & Sequence Diagram (`interactive-diagram`)
- **Block Layout**: Grid flow of node cards connected by SVG animated arrow vectors.
- **Behavior**: Hovering or clicking a node highlights it (`--docs-purple-primary`) and renders its corresponding explanation key in a detail footer container.
- **UI Helper**: `DiagramNodeItem.tsx` controls node card layouts, borders, and state changes.

### D. Bilingual Terminology Cards (`bilingual-glossary`)
- **Block Layout**: Responsive CSS Grid of cards detailing key terminology.
- **Behavior**: Supports dual layouts (English and Arabic). Hovering or tapping a card scales it and toggles translation views with a smooth CSS transform.
- **UI Helper**: `GlossaryCard.tsx` manages translation cards.

### E. Compatibility Matrix (`compatibility-matrix`)
- **Block Layout**: Responsive comparison matrix table.
- **Behavior**: Renders rows of features and columns of system platforms (e.g. SQL Server, PostgreSQL, Oracle) with color-coded status badges.
- **UI Helper**: `MatrixCellBadge.tsx` displays clean, accessible checkmarks or warn badges.

### F. AstraFlow Pipeline Simulator (`pipeline-simulator`)
- **Block Layout**: Horizontally/vertically stacked train of pipeline blocks.
- **Behavior**: Renders control buttons ("Run", "Reset"). Running triggers a request payload dot dot animation traversing through the pipelines. Highlights each node, printing corresponding logs to an inline terminal console.
- **UI Helper**: `PipelineNodeItem.tsx` renders the middleware blocks.

### G. Environment Configuration Builder (`config-builder`)
- **Block Layout**: Form selects on the left (DB provider, multi-db mode, background job provider), code displayer on the right.
- **Behavior**: Modifying form selects changes the displayed code config block dynamically.

### H. Database Schema Visualizer (`schema-visualizer`)
- **Block Layout**: Master-detail table viewer. Left: Table list sidebar. Right: Column schemas.
- **UI Helper**: `SchemaColumnRow.tsx` renders row metadata (is PK/FK, type, name, constraints).

---

## 4. Verification Plan

### Automated Tests
- Run `pnpm run build` inside `SCRIPE-Frontend/` to ensure compilation is 100% successful with 0 errors.
- Run `scripe lint frontend` to confirm no ESLint or formatting violations.

### Manual Verification
- Review new blocks inside the Docs modules visually.
- Verify RTL/LTR parity and verify text size and contrast against dark/light mode toggles.
