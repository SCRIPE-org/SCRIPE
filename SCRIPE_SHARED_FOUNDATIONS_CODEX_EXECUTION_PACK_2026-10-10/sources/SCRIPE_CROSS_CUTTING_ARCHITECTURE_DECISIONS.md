# Cross-cutting architecture decisions

> Read-only architecture audit · 10 October 2026 · Proposed design, not implementation approval.
> Repository: D:/01_PROJECTS/SCRIPE. Evidence is static source inspection (E1); no builds, tests, databases, migrations, Git mutations, cloud execution, or external prompt enhancement. Refreshed reports live outside the repository. Prior audit findings were revalidated against current source on 10 October. Existing tests are identified, not claimed passing.

All decisions below are PROPOSED. Existing .agents/memory/DECISION_LEDGER.md ADR001-005 remains untouched: read-only mandate overrides the general ledger-write instruction. Owner can promote accepted decisions later. No external documentation consulted because mission is local-only.

| ID | Decision / rationale | Alternatives and tradeoff | Compatibility/schema/validation |
|---|---|---|---|
| CC01 | Extend existing Core idempotency contracts, do not replace with a speculative framework | Universal middleware is simpler to attach but cannot own module transactions or classify every POST | Additive types; old ExecuteAsync and current consumers retained. Conformance and optional module DI tests. |
| CC02 | Module-local durable receipts with shared adapter policy | Central receipt table simplifies operations but creates cross-context commit gap and Core business ownership | Future local schema only; uniqueness/rollback proven on three providers. |
| CC03 | Distinguish atomic DB operation from external-effect recovery | Single generic delegate hides durable claim/provider ambiguity | Specialized workflows preserved; lease/generation/provider idempotency acceptance. |
| CC04 | Version semantic fingerprints; preserve Person historical hash | Hashing raw entire JSON is easy but volatile and incompatible | Do not alter CreatePersonCommand.cs:23 in place; test legacy/new replay version mapping. |
| CC05 | Business intent key stays stable; transport nonce changes per attempt | Current frontend default ties them (api.service.ts:198-208), which cannot express repeated intent | Opt-in clients initially; transport/security header tests and changed-payload conflict. |
| CC06 | Replay under current authorization; explicit operation-specific failure policy | Byte replay is simple but can retain privileged PII; caching all Result failures freezes transient/changed conditions | Preserve Person stable ID replay; endpoint-specific status/envelope; quota/revocation tests. |
| CC07 | Reuse lookup registry with SQL scope/count before pagination | Post-filter keeps rows safe but preserves unauthorized aggregate total and holes | Existing narrow contract stays; provider signatures may need additive scoped query path; security tests. |
| CC08 | Versioned derived search keys preserve canonical identity | Destructive name/phone normalization is cheap but harms identity and multilingual fidelity | Pure helpers first; module backfill later; collision corpus and profile versions. |
| CC09 | Exact/prefix/token SQL baseline plus bounded optional fuzzy | External engine/native full text adds scale but cost/parity/ACL/lag | No mandatory engine/PG trigram. Three-provider query plans decide next adapter. |
| CC10 | Module-owned searchable fields and relevance | One central index/ranking service risks PII replication and domain coupling | Narrow projection/explanation and protected predicate tests; indexing remains local. |
| CC11 | Outbox is at least once; receiver dedup is required for consequential effects | Treating inbox schema existence as behavior would overstate reliability | Separate reliability work; no expansion hidden inside receipt pilot. |
| CC12 | Read-only evidence limits and isolated deliverables | Builds might increase evidence but write artifacts; DB status may access prohibited DB | E1 only; no readiness claim; execute future gate only under approved scope. |

## Unresolved owner decisions

- Per-operation retry horizon and receipt payload/tombstone retention; define expired-key rejection versus reuse before cleanup.
- Organization optional-header rollout and receipt namespace/generalization; do not collide with Person's unique tenant/key receipts.
- Exact fingerprint null/empty/trim/canonical normalization and version rollout.
- Terminal business denials eligible for replay, particularly quota and feature changes.
- Replay authorization/feature/field-security pipeline placement and webhook/audit suppression.
- Arabic ى/ي/Alef fold policy, compatibility Unicode choices, phone parsing source/country context and email local-part policy.
- Workload, labeled relevance corpus, maximum candidate budgets and measured latency/recall targets.
- Protected identifier search rights and aggregate count disclosure policy.
- Scope pushdown contract for Own/hierarchy/platform records; stale comments versus current filters need code-based reconciliation.
- External side-effect lease fencing/provider reconciliation and durable inbox consumption.

## Authority reconciliation

AGENTS and accepted ADR002 require Result business errors; .agents/rules/backend-architecture.md still says throw domain exceptions. Follow latest constitution/accepted Result rule and record stale rule separately. Security rules describe a pipeline order which differs from Core.Application/DependencyInjection.cs:62-77 (Logging, Validation, FeatureCheck, FieldRestriction, WebhookDispatch, Caching). Use actual registrations as as-built evidence; do not silently rewrite them. Database-provider architecture intent does not prove existing provider-specific schema/collation equivalence. Party contact/search RC2 is a recommendation, not schema approval. Architecture decisions are awaiting acceptance, not declared enterprise readiness.


## Current-source reconciliation — 10 October 2026

This section supersedes narrower or ambiguous descriptions in the 9 October audit. No implementation was performed.

- **Tenancy:** BaseDbContext.cs:343-345 uses an explicit global-availability flag; :371-372 otherwise strictly matches tenant. PartyKernelDbContext.cs:43-45 applies this base filter, and PartyPerson has no global flag. Comments in PartyPersonLookupProvider.cs describing null-tenant rows as available to all tenants are stale. Preserved prefilter TotalCount is a conditional shared-seam risk, not a demonstrated Party Person leak. Keep scope-before-count as the contract.
- **Normalization already exists:** Identity.Application/Queries/Auth/DiscoverWorkspacesQueryHandler.cs:66 trims/lowercases email; Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs:907,916-917 normalizes login email/username; Identity.Infrastructure/Services/TenantProvisioner.cs:235 normalizes admin email. These are module-specific, not an identified versioned multilingual/contact search foundation. Missing claims concern that foundation, not all English/email normalization.
- **Worker coordination exists:** Core.Infrastructure/BackgroundJobs/NativeRecurringJobService.cs:141-146 acquires a ten-minute job lock. Default lock provider remains InMemory (Core.Infrastructure/DependencyInjection.cs:414-422); Redis release is token-owned but lacks renewal/fencing. Outbox publish-before-mark remains at least once even when the scheduler is serialized.
- **Receipt scope:** PartyPersonCreateReceiptRepository.cs:10-13 has an explicit tenant predicate plus ambient query filters; a supplied tenant cannot override absent/mismatched ambient scope. Venue BookingIdempotencyRecordRepository.cs:20 relies on ambient scope for operation/key search. New contracts must require trusted key tenant equals adapter ambient tenant.
- **Auth refresh differs from fresh retry:** frontend api.service.ts:204-208 preserves an already-present intent key; :263,282,301 reuses originalRequest for 401 replay, refreshing nonce/timestamp. A fresh unkeyed invocation gets a fresh business key. POST/PUT retry wrappers :723-731 create fresh calls and lack explicit key-header input; no outside callers found.
- **Test fidelity:** PartyRepository.test.ts:355-370 invokes createPerson once. It proves key forwarding, not stable keys across actual retry attempts. Contact test :123-155 is also single execution. Required new tests must perform two attempts and response-loss/replay.
- **Dialog lifecycle:** CreatePersonDialog.tsx:63-65,87-94,123,144 retains draft/key on backdrop/Escape; PartyDirectoryView.tsx:580-586 renders it unconditionally and core/ui/dialog.tsx:11 uses Radix Root. This is a confirmed lifecycle distinction; preserving drafts may be intentional. Changed payload following ambiguous failure still requires an explicit intent policy.
- **Tooling:** SCRIPE-Dev-Tools/scripe.js is absent. SCRIPE-Dev-Tools/scripe-cli/package.json:6-7 names dist/bin/scripe.js, :10 build tsc, :13 vitest run. No CLI build/runtime availability established. Future commands must use verified actual entry points.
- **Adjacent audit risk:** Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs:33-43,88-94,149-157 logs before owning mutation commits. AuditService.cs:187-205 writes through a fresh audit context; :197-200 skips when absent; :214-224 swallows logging failures. SerializeValues at interceptor :191-199 is generic JSON, no field redaction in that helper. Thus shared audit capture exists, but transactional completeness, immutability, PII redaction and duplicate-free audit under losing idempotency attempts are not proven. Record as separate hardening work, not an authorized rewrite.

All abbreviated filenames in these reports are resolved by the inventory's source index; dependency injection anchors specify their module/Core path. Claims remain static evidence only.

## Document provenance and availability

Re-read AGENTS.md, repository skills, applicable backend/frontend/API/security/deployment/domain/documentation rules, CURRENT_SPRINT and existing ADR001-005; inspected architecture overviews and relevant target blueprint sections. CURRENT_SPRINT references three names not found in the current file inventory (including hidden-file scan): SCRIPE_Phase_1_As_Built_Completion_and_Carryover_Master_Report.md, SCRIPE_Revised_Phase_2_Sports_Operations_Business_and_Product_Kernel_Super_Plan.md, SCRIPE_Ultimate_Implementation_Master_Plan.md. Treat them as unavailable authority references, not invented contents. The sprint's evidence/ownership rules and actual source remain available. Architecture_Docs/part1_master_architecture.md still describes custom mediator D14 while current Core DI uses AstraFlow; historical design text is not as-built proof. No governance/ADR file was edited.
