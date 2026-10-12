# Repository-rule discovery + SCRIPE CLI execution standard

This pack is an execution aid, not a replacement for authoritative local rules. The agents must inspect their **actual** checked-out repo and any nested `AGENTS.md`, currently active architectural guidance and skill/rule files. A historical docs.zip, agent summary or earlier generated Markdown file is not proof a rule is current.

## Both agents
1. Report actual repository, branch, HEAD, dirty files, applicable rules inventory (path and relevant section), rule conflicts and precedence. Preserve all existing changes.
2. Find actual SCRIPE CLI executable / package / script; run `--help` and supported subcommand help. Prefer CLI for every operation it supports (build, tests, migrations, DB preflight, scaffolding); **do not guess command options or run destructive scaffold/removal commands**. Capture executable path/version/working dir and result for each use.
3. If CLI wrapper genuinely fails, do not fake a PASS, and do not block safe work forever. Capture exact CLI error and run narrowly scoped `dotnet` / `pnpm` / `playwright` fallback with explanation and tests. File a tooling issue/gap rather than silently changing shared CLI.
4. Trace a real operation end to end, including authorization, error envelope, tenant cache scope, data handling and persisted verification. Build a rule-to-code compliance matrix, classifying P0/P1/P2 and false positives.
5. Fix all demonstrated P0/P1 violations **inside the authorized module and touched data flow**, rather than accumulating architecture-only reports. Preserve public compatibility and supported behavior; give exact changed files and tests. Wider platform restructuring/cross-module changes are findings for separate owner decisions.
6. Produce NO speculative test PASS. Separate compiled, mocked host, authenticated API, and real browser+PostgreSQL results.
7. Stop leaking keys: never invoke third-party prompt helper with old exposed credentials, never print DPAPI fixture, JWTs, private connection strings or passwords in docs/screenshot/network traces. Redact bearer/cookie content.

## Backend rule areas
API controllers thin and policy-aware; encrypted wire vs internal domain ID boundary; CQRS commands/handlers/validators; DDD aggregate invariants; repository abstraction and UoW/EF ownership; tenant isolation on both root and child; permission/FLS/feature/quota; consistent result/errors; schema and provider migrations; anti-duplicate semantics / idempotency; domain event/outbox and logging only if touched; supported relationships.

## Frontend rule areas
`View -> ViewModel -> Repository -> Service -> IApiService` where local current rules mandate it; never direct API calls in components; typed DTO mapper/entity separation; sanctioned DI, endpoint registry, TanStack query keys; cache scoping/reset at tenant change; i18n/RTL, accessibility and `@core/ui` only where required; no simulated data in production; error/partial save truthfulness; responsive screenshots; no client decryption of IDs.
