# PartyKernel → Contacts — cross-layer audit matrix

**Scope is investigative, not authorized edits.** Actual source paths/refs must be extracted by Codex locally; no live Windows repo is included here. Use literal search, call graph, runtime route discovery, tests and generated clients.

| Surface | Search for / inspect | Risk / required validation | Candidate policy |
|---|---|---|---|
| Domain entities | `Party`, `PartyPerson`, `PartyOrganization`, `PartyId`, `ContactPoint` | Domain confusion, FK references, IDs | Retain |
| Module identity | `PartyKernel`, ModuleRegistration, DI, reflection conventions | Discovery/boot breakage | Retain initially |
| Project assembly | `.csproj`, namespaces, solution, package names | Compile, dependency links | Retain |
| API | `/api/v1/Parties`, `/people`, `/organizations`, `/profile` | Client/external breaking changes | Keep routes; optional versioned aliases later |
| DTOs/OpenAPI | `Party...Request/Response`, generated SDK | JSON contract break | Keep; additive display adapters |
| EF Core | `PartyKernelDbContext`, configurations, mapping | Data loss and mapping mismatches | Retain |
| Tables, FKs, indexes | `Party*` tables, TenantId/PartyId | Rewriting migrations/provider snapshots unsafe | Retain |
| Migrations | PostgreSQL, SQL Server, Oracle | Runtime parity and data migration risk | Never historical rename in place |
| Permissions | `parties.*`, `party-people.*`, `party-organizations.*` | Existing role grants may stop working | Preserve stable keys |
| Features | `PartyKernel.Access`, `.Enabled` | Entitlement upgrades and runtime denial | Preserve stable keys |
| Quotas | `PartyKernel.Parties.MaxPerTenant`, usage table | Subscription policy/counts | Preserve stable keys |
| Seeders | PartyKernelModuleSeeder & discovery | Some `SeedAsync` runs `MigrateAsync` | Do not run casually |
| Menus | PartyKernelMenuProvider | Visible Contacts label vs gate ID | Localize label, preserve ID |
| Cache | prefix tags, key identity | Stale identities across alias transition | Contract tests |
| Audit/events | resource names/Outbox event contracts | Consumer/event replay compatibility | Keep event schemas |
| Jobs/purge | Party cleanup job | Retention and lifecycle effects | Keep registration |
| Search | Party list, lookup provider `party.person` | Separate UI presentation from canonical identity | Shared search primitives later |
| Frontend | `party-kernel` module folder, `PartyRepository`, `PartyService`, ViewModel, endpoint defs | Imports and static routes | Prefer UI label only initially |
| Frontend navigation | `/party-kernel/parties`, links, breadcrumbs, tabs, sidebar | 404, deep links, open tabs | Redirect alias only with approval |
| Locales | `party.en.ts`, `party.ar.ts` | UI copy and RTL | Update appropriate visible labels |
| Client idempotency | `Idempotency-Key`, per-intent state | Key lifecycle affected by form remount/routes | Regression |
| Consumers | Any `PartyId` foreign references, lookup provider, create use | Broken integrations, duplicate identities | Inventory only; no module edits now |
| Security/FLS | `partypeople`, raw vs encrypted IDs | Policies tied to resource strings | Preserve stable security identifiers |
| Tests | Backend, Playwright, Vitest snapshots | Test illusions, mock only | Add compatibility and smoke checks |
| Documentation | ADR, APIs, commercial docs, on-call | Wrong source of truth or marketing claim | Explain Contacts (PartyKernel internally) |
| Telemetry/integrations | logs, webhook payloads, client libs | External breaking renames | Contract/usage audit |

## Grep/Audit plan (agent should adapt to the repo and avoid executing mutations)

- `git status --short`, `git rev-parse --abbrev-ref HEAD`, `git rev-parse HEAD` (read-only)
- `rg -n --glob '!**/bin/**' --glob '!**/obj/**' 'PartyKernel|PartyId|PartyPerson|PartyOrganization|/api/v1/Parties|party-kernel|PartyKernel\.Access|PartyKernel\.Enabled|parties\.' .`
- Collect exact file owners and registration flow, then classify **display-only / compatibility-sensitive / breaking-schema / unknown external**.
- Also search raw SQL/stored functions, serialized payload keys, generated OpenAPI clients, routes in tests/locale files, seeders, configuration and deployment names.
- Count usages and map callers by module; never report "fully migrated" without usage telemetry or API contract tests.

## Decision criteria

Approve user-facing rename if it avoids behavioral changes and tests pass. Approve deep technical rename *only* if a measurable maintainability/product issue justifies cross-module migration risk and the owner accepts staged deprecation costs.
