# Capability by Entry Point

Classification is evidence-specific: **GENERATED_AND_VERIFIED**, **INHERITED_AND_VERIFIED**, **SAFE_UNSUPPORTED_WITH_REASON**, **DOMAIN_OWNER_POLICY_REQUIRED**, or **NOT_APPLICABLE**.

| Entry point | Default | Supported selection | Refusal / limit | Evidence |
|---|---|---|---|---|
| CLI `new-module` | CRUD/module only; no lookup adapter | `--lookup-provider` for initial entity `Name`, small reference catalog | `--idempotent` fails closed; frontend-only cannot select backend lookup; lookup needs initial entity and entity type catalog | `shared-foundations-lookup-template.test.ts`, `shared-foundations-adr011.test.ts`; fresh help exit 0 |
| CLI `new-feature` | CRUD defaults; no lookup adapter | `--lookup-provider --lookup-display-field <field> --lookup-search-fields <fields>` with non-PII explicit string allowlist and representable tenant/platform scope | refuses unsafe/unknown scopes, direct Infrastructure query filters for bypass path, missing scope/catalog and missing ADR-011 migration ownership before writing; idempotency fails closed | lookup-template, ADR-011 and query-filter symlink tests |
| CLI `scaffold full` | full entity scaffold | existing `--idempotent` intent only as fail-closed diagnostic; no lookup selection surfaced here | no durable receipt implementation; generated event artifact is not a consumer workflow | fresh `--help` exit 0; CLI suite |
| CLI blueprint / full blueprint | schema/blueprint-driven module or feature | explicit safe lookup descriptor enforced at validation and renderer | unknown capabilities, idempotency, unsupported fields/scopes, or backend lookup on frontend-only fail before writes | `blueprint.test.ts`, `codegen-parity.test.ts`, codegen capability tests |
| Pure `@scripe/codegen` | backward-compatible no-capability output | blueprint lookup output with explicit non-PII display/search fields and supported scope | idempotency and unknown/unsupported capability data rejected; no I/O or runtime persistence adopter | `scripe-codegen/tests`, CLI parity tests |
| Studio catalog | existing preview descriptors | reviewed artifacts only | no new capability implementation; event preview/logging is not transactional producer/consumer behavior | inspected existing catalog; no Studio code changed |
| Official migration CLI | no handcrafted migrations | `scripe db add-migration`, inspect Up/Down, then established update flow | not live-verified for a generated disposable fixture in this run; no DB apply performed | ADR-011 ownership template and preflight tests; runtime limits below |

| Capability | Status | Decision |
|---|---|---|
| Tenant/auth/permission/validation/Result/observability | **INHERITED_AND_VERIFIED** where effective Host composition exists | Reference current host facilities; test effective composition. Do not duplicate middleware or claim universal composition from templates alone. |
| Idempotency | **SAFE_UNSUPPORTED_WITH_REASON** + **DOMAIN_OWNER_POLICY_REQUIRED** | Existing `IdempotencyKey` and endpoint attribute are not a durable atomic receipt/replay adopter. Keep opt-in fail-closed. |
| Basic entity lookup | **GENERATED_AND_VERIFIED** | Small authorized tenant/platform reference catalog; no scalable query-plan guarantee. |
| Derived Arabic/English index and fuzzy/token ranking | **DOMAIN_OWNER_POLICY_REQUIRED** / **SAFE_UNSUPPORTED_WITH_REASON** | No generic bounded authorized repository/query adopter. Core pure normalizer/matcher does not provide storage, query scope, FLS, backfill or ranking policy. |
| Phone/email and duplicate suggestions | **DOMAIN_OWNER_POLICY_REQUIRED** / **SAFE_UNSUPPORTED_WITH_REASON** | Region/email policy and bounded authorized candidate source required; scorer is review-only; no identity or merge. |
| Outbox/Inbox schema ownership | **GENERATED_AND_VERIFIED** ownership declaration | ADR-011 requires every module's provider migration set to own mapped tables. Add-feature DDD preflight refuses partial/absent ownership. Migration result needs official CLI/provider review. |
| Event producer / consequential Inbox consumer | **SAFE_UNSUPPORTED_WITH_REASON** / **DOMAIN_OWNER_POLICY_REQUIRED** | No complete generic transactional producer/consumer workflow option. `new-event` is not a durable consumer workflow. |
| Committed-effect business audit | **DOMAIN_OWNER_POLICY_REQUIRED** | Existing platform audit hooks do not define committed-effect semantics. |
| Frontend stable retry intent | **NOT_APPLICABLE** | This CLI has no supported intent-key/retry integration; do not add blanket retry or direct UI calls. |
| Feature/quota and FLS | **INHERITED_AND_VERIFIED** only where current Host/module wires them; selected lookup performs generated field checks | Verify permissions, selected-field visibility and quota behavior in owning application. Do not manufacture permissions. |
