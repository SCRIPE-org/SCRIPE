# Frontend agent: close PR #57 CI blocker (no feature work yet)

Work in `SCRIPE-org/SCRIPE-Frontend`, open PR #57, head `d4fd986efd49242ebeb04b5551755de6dc8ffc55` at 2026-10-08. Recheck latest ref before editing; PR #61 targets a different base with the same head, do not confuse the flows. Obey parent `AGENTS.md`, frontend rules, UI primitives, React Compiler discipline, EN/AR/RTL parity, and existing tests.

**P0 evidence**: workflow run `37783538329`, job `113332378725` failed Type Check; `src/core/crud/customFieldsExtension.tsx:623` error TS2345 SetStateAction type mismatch for `FieldConfig[]` vs `CustomFieldColumnDefinition[]`; line 647 error TS2352 conversion from FieldConfig to CustomFieldColumnDefinition. Vercel reported failure separately. PR has ~1,620 changed files; wide blast radius.

**Scope**: inspect definitions, state generics, function signatures, inferred versus expected types and all call sites; fix the underlying type model coherently, **never silence** with `any`, `unknown as`, `@ts-ignore`, `eslint-disable`, widening everything to object or disabled strict mode. Add focused regression tests, then run `pnpm exec tsc --noEmit`, eslint, targeted unit tests, full Vitest suite and Next production build as resources permit. Investigate Vercel failure independent of TypeScript; do not assume same cause. Run targeted Party/Venue/CustomFields integration tests for the PR's major touched areas.

**Output**: exact commit/PR, root cause, changed files and why, before/after type signatures, tests and CI links, remaining merge blockers and reviewed blast radius. If tests fail, report open and do not auto-merge. Do not implement new Party/CRM workflows in this repair task, and do not change parent submodule pin.
