# Implementation Plan: Interactive Docs Content Blocks Expansion (Section 3)

We will implement the next three premium interactive components: AstraFlow Pipeline Simulator, Environment Config Builder, and Database Schema Visualizer.

## Proposed Changes

### Domain Schema updates

#### [MODIFY] [DocSection.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/domain/entities/DocSection.ts)
- Extend `DocSectionType` union with: `"pipeline-simulator" | "config-builder" | "schema-visualizer"`.
- Add type interfaces: `PipelineSimulatorSection`, `ConfigBuilderSection`, `SchemaVisualizerSection` (and sub-interfaces like `SchemaTable`, `SchemaColumn`).
- Add them to the main `DocSection` union.

### UI Helper Primitives (`ui/`)

#### [NEW] [PipelineNodeItem.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/ui/PipelineNodeItem.tsx)
- Visual card representing a single middleware behavior block (e.g. Validation, Authorization) with indicator lights.

#### [NEW] [SchemaColumnRow.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/ui/SchemaColumnRow.tsx)
- Displays detailed column metadata (type, keys, nullability).

### Presentation Content Blocks (`content/`)

#### [NEW] [PipelineSimulator.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/content/PipelineSimulator.tsx)
- Core animated middleware simulator with play/pause execution loop and Console log window.

#### [NEW] [ConfigBuilder.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/content/ConfigBuilder.tsx)
- Live configuration builder with interactive form filters generating synchronized JSON output.

#### [NEW] [SchemaVisualizer.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/content/SchemaVisualizer.tsx)
- Interactive ERD-like data grid showing relational fields, indices, and constraints.

### Routing Connection

#### [MODIFY] [DocContent.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/content/DocContent.tsx)
- Add import statements and dispatcher switch cases for `"pipeline-simulator"`, `"config-builder"`, and `"schema-visualizer"`.

#### [MODIFY] [docs.css](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/styles/docs.css)
- Append layouts, console text formatting, code-output cards, and animation transition styles.

---

## Verification Plan

### Automated Tests
- Run `scripe build frontend` to confirm Next.js compiles with zero errors.
