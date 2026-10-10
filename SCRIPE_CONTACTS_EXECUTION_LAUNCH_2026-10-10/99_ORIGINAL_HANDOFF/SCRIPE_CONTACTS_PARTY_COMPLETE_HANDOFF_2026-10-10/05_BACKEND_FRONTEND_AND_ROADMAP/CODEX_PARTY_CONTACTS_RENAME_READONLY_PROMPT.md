# Codex prompt — PartyKernel → Contacts naming impact inventory ONLY

ROLE: Principal SCRIPE Platform & .NET Modular Monolith Architect / Migration Specialist.

Inspect current local `D:\01_PROJECTS\SCRIPE`, backend + frontend read-only, with all local AGENTS.md and Architecture rules. Do not assume this handoff archive is source of truth for current code.

**Request:** inventory every place the identity module is called `PartyKernel`, `Party`, `Parties`, `PartyPerson`, `PartyOrganization`, `PartyId`, permission key, feature/quota setting, route/path, menu, seeder, job, cache tag, event, API DTO/OpenAPI, EF table/configuration/migration/snapshot and consuming reference. The founder wants user-facing **Contacts** like Odoo but has not approved a risky physical rename. Determine business value, technical risk and minimal strategy. Distinguish **UI label rename** from frontend module/route rename and backend/domain/schema rename. Identify naming collision with `ContactPoint`.

STRICT: local only, current dirty worktree preserved, no commit/fetch/pull/push/PR, no branch change, no DB or seeding, no production code edit, no external prompt service. No changes to consumer modules. Shared Enterprise Foundations track is independent; no modifications of its worktree or cross-cutting implementation.

Deliver: `PARTY_CONTACTS_NAMING_AS_BUILT_INVENTORY.md`, `PARTY_CONTACTS_RENAME_IMPACT_MATRIX.md`, `PARTY_CONTACTS_COMPATIBILITY_PHASED_PLAN.md`, `PARTY_CONTACTS_APPROVAL_DECISIONS.md`, with precise paths, entry point, consumers, test gates, complexity estimate by tier, risk, recommended UI-only rename phase.

Check latest Codex P1 and Antigravity reports against actual code. Never imply root-only legacy endpoint closed or Organization durable idempotency built. Do not perform rename until owner approves the plan.
