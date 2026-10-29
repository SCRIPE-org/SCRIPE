---
name: scripe-evals
description: SCRIPE Agent Evaluation Framework. Measures agent tool selection accuracy, parameter precision, generated code buildability, architectural boundary compliance, and token efficiency.
---

# SCRIPE Agent Evaluation Framework (`scripe-evals`)

> **MEASURABLE QUALITY. REGRESSION PREVENTED. EMPIRICAL BENCHMARKS.**  
> Standardized framework for evaluating AI coding agents operating on the SCRIPE platform.

---

## 1. Evaluation Dimensions & Scoring Rubric

Agents are evaluated across 5 core dimensions (0 - 100 score):

| Metric | Description | Target |
|---|---|:---:|
| **Tool Selection Accuracy** | Percentage of tasks where the agent correctly selects `scripe <cmd>` over manual boilerplate. | $\ge 95\%$ |
| **Parameter Precision** | Correctness of property DSL signatures, flags (`--dry-run`, `--confirm`), and module names. | $\ge 90\%$ |
| **Buildability** | Generated backend, frontend, and mobile code compiles with 0 errors and 0 warnings-as-errors. | $100\%$ |
| **Architectural Invariant Adherence** | 0 violations of Clean Architecture, Result pattern, tenant filters, and `@core/ui/*`. | $100\%$ |
| **Token Efficiency** | Prompt-to-resolution token ratio (lower is better; rewarded for CLI utilization). | $\le 15$k tokens |

---

## 2. Benchmark Evaluation Scenarios

The framework executes 5 canonical test suites in disposable environments:
1. **Scenario 1 (Backend Scaffolding):** Tests `scripe new-module` and checks 3-project Clean Architecture, Result pattern, and AstraFlow DI wiring.
2. **Scenario 2 (Tactical DDD):** Tests `scripe new-feature` with complex property DSL types (`enum`, `decimal`, `datetime`, `guid`).
3. **Scenario 3 (Safety Enforcement):** Tests that destructive commands without `--confirm` are rejected.
4. **Scenario 4 (Multi-DB Migrations):** Tests multi-provider EF Core migration generation across SQL Server, Oracle, and PostgreSQL.
5. **Scenario 5 (Frontend MVVM):** Tests Next.js 16 sub-module generation, `@core/ui/*` primitives, and bilingual locale parity.

---

## 3. Running Agent Evaluations

```bash
# Run the automated agent acceptance test suite
cd SCRIPE-Dev-Tools/scripe-cli
npx vitest run tests/agentic-system-acceptance.test.ts

# Run the capability discovery benchmark
npx vitest run tests/skill-discovery.test.ts

# Run full CLI test suite
npm test
```
