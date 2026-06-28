# Spec: Interactive Docs Content Blocks Expansion (v3)

- **Date**: 2026-06-28
- **Status**: Draft (Approved in Brainstorming)
- **Author**: Antigravity
- **Target Module**: Docs (Frontend)

---

## 1. Overview & Context

This specification defines the third iteration of the documentation portal content components, adding two next-generation interactive blocks: an Autocomplete CLI Playground and a request-response sequence tracer.

---

## 2. Component Architecture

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
    │   │   ├── CliSimulator.tsx      [NEW] - Autocomplete CLI Playground
    │   │   └── LifecycleTracer.tsx   [NEW] - Request Lifecycle Sequence Tracer
    │   └── ui/
    │       ├── CliCommandInput.tsx   [NEW] - Auto-suggest search input
    │       └── LifecycleStepItem.tsx [NEW] - Visual step indicator card
    └── styles/
        └── docs.css                  [MODIFY] - CSS for CLI suggestions and lifecycle flows
```

---

## 3. Detailed Component Designs

### A. Autocomplete CLI Playground (`cli-simulator`)
- **Block Layout**: CLI console interface with search input. Typing shows a floating suggestions popup of `scripe` CLI commands.
- **Behavior**: Selecting a command executes a mock command, printing colorized console lines in the console body below.

### B. Request Lifecycle Sequence Tracer (`lifecycle-tracer`)
- **Block Layout**: Vertical diagram train charting:
  `View` ➔ `ViewModel` ➔ `Repository` ➔ `Controller` ➔ `Handler` ➔ `Database`.
- **Behavior**: Clicking next moves the animated flow down, updating description panels.

---

## 4. Verification Plan

### Automated Tests
- Run `scripe build frontend` to confirm Next.js compiles with zero errors.
