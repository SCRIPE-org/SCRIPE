---
name: scripe-quality
description: Executes SCRIPE's 5-stage verification gate, Clean Architecture checks (arch-check), unit/integration test suites, and linting.
---

# SCRIPE Quality Assurance & Verification Gate Skill

> **EVIDENCE-REQUIRED MANDATE:** No task is complete without verifiable proof of compilation, passing tests, and 0 architectural violations. Never declare done without running the quality gate.

---

## 1. The Universal 5-Stage Verification Gate

Execute this exact sequence after making code changes:

```bash
# Stage 1: Backend Compilation (0 errors)
scripe build backend

# Stage 2: Frontend Compilation (0 errors)
scripe build frontend

# Stage 3: Architectural Boundary Check (0 violations)
scripe arch-check

# Stage 4: Test Suite Execution
scripe test --all

# Stage 5: Universal Integrity Gate (Lint + Format + Build + Test + Locales)
scripe check --quick
```

For the catalog of rules verified by `scripe arch-check`, see [arch-rules-catalog.md](references/arch-rules-catalog.md).

---

## 2. Targeted Diagnostics & Linting Commands

```bash
# Architecture Validation
scripe arch-check --target backend   # Check C# project references and Result<T>
scripe arch-check --target frontend  # Check sub-module isolation and @core/ui imports

# Monorepo Linting & Formatting
scripe lint frontend --fix
scripe format --check

# Locale Parity Validation
scripe validate-locales
scripe validate-locales --docs

# Full Platform Diagnostics
scripe doctor --full
```

---

## 3. Playwright End-to-End Testing

For user-facing UI workflows and regression validation:
```bash
scripe e2e                     # Run headless Playwright test suite
scripe e2e --ui                # Run with interactive Playwright UI runner
scripe e2e auth                # Run specific test suite
```

---

## 4. Reporting Standards

When concluding a turn, the agent MUST summarize the verification evidence:
- Backend build: Exit code and warning count.
- Frontend build: Vite client assets and the Node request host.
- `arch-check`: Confirming 0 architectural violations.
- Tests executed: Number of test files and tests passed.

---

## 5. Single Responsibility & Formatter-Independent Structural Gate Standards

When verifying structural gate tests (e.g. `*SingleResponsibilityAndStructureGateTests.cs`):
- **Hard-Failing Assertions**: Exactly one top-level type per file, Clean Architecture layer boundaries (Domain has 0 infra/app dependencies; Application has 0 infra dependencies), CQRS `Result<T>` return conventions (no business exceptions), and formatter-independent member/constructor parameter limits (<= 15 parameters, <= 25 public methods).
- **Diagnostic Non-Failing Warnings**: Raw physical line counts (e.g. recommended <= 400 lines for module files, <= 300 for controllers) must be reported as non-failing diagnostic warnings rather than hard assertions, because code formatters (CSharpier) wrap arguments and chains across multiple lines without increasing architectural complexity.

