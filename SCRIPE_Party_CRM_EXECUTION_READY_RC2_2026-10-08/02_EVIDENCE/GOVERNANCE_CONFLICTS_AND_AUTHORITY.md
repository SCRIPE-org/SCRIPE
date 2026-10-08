# Agent governance — high-risk contradictions

**Source:** `SCRIPE/AGENTS.md`, `SCRIPE/CODEX.md`, `.agents/rules/`, `.agents/workflows/`, `reports/CURRENT_SPRINT.md`, current `.csproj` and `package.json`.

Do NOT blindly concatenate every historical document as if all commands and constraints can be true at once. Use this authoritative precedence: user-approved scope and ADRs for product semantics; repository `AGENTS.md` for general engineering invariants; more specific rules only when not contradictory; concrete current API contracts, source code and verified tests for as-built; actively confirm toolchain from solution/package manifests. For genuine conflicts, choose stricter security and report conflict without silent architecture invention.

| Topic | One source says | Another source/code says | Execution instruction |
|---|---|---|---|
| .NET version | Root AGENTS and CODEX mention .NET 9 | Current `API.csproj` = `net10.0` | Target net10.0; mention governance text drift in report, do not downgrade |
| React/Next | Root docs say Next 15/16 | package.json = Next 16.2.5 + React 19.3.0 | Use pinned project manifest, not memory |
| Business exceptions | `.agents/rules/backend-architecture.md` example: throw domain exceptions | AGENTS and CODEX: `Result` / `Result<T>` for expected business failure | Return Result per higher-level constitution and current handler convention |
| Permission format | Backend rule example `{Module}.{Entities}.View` | Real Party controllers: `parties.view`, `party-people.create`; security rule `{resource}.{action}` | Preserve actual seeded permission key scheme; add tests for security/permission parity |
| FK navigations | Generic domain rule recommends virtual nav | Module isolation requires no cross-module FK or EF navigations | Intra-module navigation allowed if appropriate; cross-module only stable IDs + read interfaces/events |
| Soft delete | generic cleanup job default 30-day purge | Finance invoices/booking retain Party links by opaque IDs and regulatory retention differs | No blind Party purge until deletion/retention/merge referential policies and tests are approved |
| Party mandatory phone | User initially wanted reliable Venue reachability | Party reusable across CRM/HRMS/Academy | Contextual readiness; do not impose mandatory phone on all canonical persons |
| Product scope | older Sprint sports-only first | SCRIPE company-wide general enterprise modules + client-specific services | CRM supports SaaS and non-SaaS commercial motions; no assumption all deals make Tenants |
| Backend PR readiness | Change merged to main | Current combined status pending | A commit on main is not test evidence; CI still needs validation |
| Monorepo alignment | `.gitmodules` branch=main | Gitlink pins exact commits, not moving main branches | Review gitlink SHA, sync only after green PR and explicit review |

## Non-negotiable current checks for any Codex commit

1. Inspect `git status`, `git diff`, current HEAD/branch, monorepo/submodule SHAs; do not reset the user's modifications.
2. Read **actual** current target contracts, `AGENTS.md`, `CODEX.md`, relevant `.agents` rules/workflows and current ADRs.
3. Preserve Domain/Application/Infrastructure split, AstraFlow CQRS, `Result`, tenant and feature/permission guards, stable ID encryption at public boundaries, Field Level Security and audit.
4. PostgreSQL, SQL Server, Oracle migrations are all first-class; production migrations only with explicit rollout approval.
5. No cross-module navigation/reference to owning EF entities; use narrow Core contracts/outbox/integration adapter.
6. Preserve existing callers while introducing safe versioned/explicit deprecation, tests and tracked cutover.
7. Verify compilation, tests, migration evolution, data backfills, negative security tests, concurrency and telemetry.
8. Report exact commands, exit codes and failure output; do not fabricate pass status.
