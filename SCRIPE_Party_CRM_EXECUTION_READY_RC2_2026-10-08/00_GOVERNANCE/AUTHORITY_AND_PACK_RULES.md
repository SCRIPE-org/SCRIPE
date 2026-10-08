# Authority and Documentation Rules

**Status:** PROPOSED operating instructions consistent with the existing Source of Truth Governance; repository governance remains binding.

## Five different questions; never answer them using a single truth label

1. **What is SCRIPE?** Company identity, reusable technology products, SaaS product families, and client-specific solutions.
2. **What will it do?** Approved business/product requirements and operator workflows, not assumptions based on API names.
3. **How must it be built?** Approved ADRs/ARD and domain ownership, not copied scaffolding.
4. **What is already built?** Inspected implementation, migrations, tests and observed runtime; explicitly distinguish source inspection from passed tests.
5. **What gets delivered next?** Dependency-based roadmap, gates, acceptance and migration operations.

## Source resolution protocol

| Question | Primary authority | What cannot substitute |
|---|---|---|
| Current behavior | Git state, exact code, schema, tests, runtime evidence | Marketing docs; generated blueprint |
| Approved domain rules | Explicit founder-approved ADR, current governing PRD/ARD | Historical files with contradictory assumptions |
| Future feature intent | Approved product specs and tracked open decisions | A doc page describing hypothetical advanced functionality as existing |
| Delivery priority | Founder direction plus dependency analysis | Alphabetical module order; number of Markdown pages |
| Compliance/regulated fields | Jurisdiction- and purpose-specific approval | Arbitrary globally-required National ID or phone uniqueness |

A source may be authoritative for intended policy while not proving current implementation. Apparent conflicts get logged and resolved by subject matter, version, evidence strength and explicit decision; never silently replaced.

## Required source card (every major assertion)

`claim_id`, `module`, `feature`, `claim`, `truth_state`, `source_path/url`, `ref_commit_or_date`, `line_or_symbol`, `validation_method`, `confidence`, `open_risk`, `owner_approval`, `last_verified`.

## Required module/feature dossier fields

- Scope, business value and personas, including SCRIPE internal usage and tenant usage.
- Canonical ownership, adjacent modules and explicit anti-ownership.
- AS-BUILT evidence: code, schema, API, tests, frontend, known runtime behavior, known unknowns.
- Target outcomes and behavioral journeys, including edge cases and different channels.
- Feature-by-feature statuses `DONE_VERIFIED`, `PARTIAL`, `BROKEN`, `NOT_BUILT`, `DEFERRED`, `REJECTED`, `UNKNOWN`.
- Data dictionary and aggregate lifecycle, invariants, invariants under concurrency.
- API read/write contracts, error semantics, authorization, entitlement and tenant scopes.
- Events, external integrations, idempotency, retries/compensation, backwards compatibility.
- UI workflows, forms, search, validation, accessibility, EN/AR/RTL, empty/error states.
- Security, sensitive data, consent/retention and tenant isolation tests.
- Migration from current production, conflict reconciliation, rollback and backfill.
- Phased business slices, dependencies, decision gates, acceptance evidence, links to change sets.
- `NOT_AUDITED` rather than inventions for every unresolved area.

## No fake completeness

A 10,000-line document is not inherently more accurate than a 500-line one. No padding, duplicate boilerplate or false claims of certified completion. Long-form files should be split into navigable sections when a single file becomes difficult to maintain. Source evidence and approved decisions are the acceptance gates.
