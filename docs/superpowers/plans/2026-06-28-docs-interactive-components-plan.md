# Implementation Plan: Interactive Docs Content Blocks Expansion (Section 4)

We will implement the next two visual developer components: CLI Simulator and Request Lifecycle Tracer.

## Proposed Changes

### Domain Schema updates

#### [MODIFY] [DocSection.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/domain/entities/DocSection.ts)
- Extend `DocSectionType` union with: `"cli-simulator" | "lifecycle-tracer"`.
- Add type interfaces: `CliSimulatorSection`, `LifecycleTracerSection` (and sub-interfaces like `LifecycleStep`).
- Add them to the main `DocSection` union.

### UI Helper Primitives (`ui/`)

#### [NEW] [CliCommandInput.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/ui/CliCommandInput.tsx)
- Search input displaying dropdown suggestions matching typed prefixes.

#### [NEW] [LifecycleStepItem.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/ui/LifecycleStepItem.tsx)
- Visual vertical cards representing a single lifecycle boundary (e.g. View, ViewModel, Repository, Handler) with active transition animations.

### Presentation Content Blocks (`content/`)

#### [NEW] [CliSimulator.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/content/CliSimulator.tsx)
- Autocomplete command playground simulating live CLI tool execution.

#### [NEW] [LifecycleTracer.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/content/LifecycleTracer.tsx)
- Vertical trace visualization diagram depicting step-by-step API transaction flow.

### Routing Connection

#### [MODIFY] [DocContent.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/components/content/DocContent.tsx)
- Add import statements and dispatcher switch cases for `"cli-simulator"` and `"lifecycle-tracer"`.

#### [MODIFY] [docs.css](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/presentation/styles/docs.css)
- Append layout designs, sequence markers, selection cards, and animation transition styles.

---

## Verification Plan

### Automated Tests
- Run `scripe build frontend` to confirm Next.js compiles with zero errors.
