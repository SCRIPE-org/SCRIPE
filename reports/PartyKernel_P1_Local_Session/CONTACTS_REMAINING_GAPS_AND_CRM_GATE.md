# Contacts remaining gaps and CRM gate

Date: 2026-10-11. This is a local backend status note, not CRM approval.

## Current status

- **Party code and targeted tests:** PASS for current backend tests; 335 PartyKernel tests and 17 PartyKernel API in-process integration tests passed.
- **Local PostgreSQL migration:** PASS for Identity, Entitlements and PartyKernel on the dedicated empty test database. SQL Server and Oracle runtime: NOT RUN.
- **Local real API runtime:** BLOCKED by API startup. No real authenticated database-backed Contacts requests have been made.
- **Frontend real browser journey:** NOT READY; see `CONTACTS_TO_FRONTEND_LOCAL_TEST_HANDOFF.md`.
- **CRM gate:** NOT APPROVED.

## Open technical and contract gaps

1. Fix host startup. The Identity server role's active module list and AstraFlow handler discovery/validation disagree; inactive module handlers are validated without their repositories. The monolith also needs a local-safe Hangfire/background-job configuration. Keep security validation enabled while correcting module composition.
2. Seed controlled local test identities and entitlements only after the API host can start. Prove real login, tenant resolution, permission/FLS behavior and quota checks over PostgreSQL. Exercise two tenants, positive and negative subtype permission bundles, last-slot concurrency, and actual row counts.
3. Run SQL Server and Oracle against isolated local instances before describing provider runtime parity. Migration generation/snapshot checks do not substitute for provider execution.
4. Keep legacy `POST /api/v1/Parties` for compatibility during client cutover. It still permits root-only writes and therefore the system-wide one-root/one-subtype invariant is not closed. Migrate known Party Directory and Venue consumers to typed endpoints, measure unknown callers, then retire only after a deprecation window.
5. The current relationship contract is Guardian/EmergencyContact only. CRM representative/company affiliation must have a separate decision; do not overload the current relationship enum.
6. ContactPoint is a separate operation from Party creation. Client retry after uncertain outcome needs read-back/deduplication; never blindly repost.
7. Encrypted Party IDs are transport tokens, not physical cross-module foreign keys. Current tokens are not tenant-bound and are unversioned; CRM must use authorized API resolution and preserve key stability until a governed rotation/logical-reference contract exists.
8. No historical Person name rewrite is authorized or necessary. Preserve legacy FirstName/LastName values, add canonical FullName and optional structured names additively, keep DisplayName separate, and do not split or fabricate existing values.

## Required closure sequence

1. Repair startup composition and boot the local API against the existing disposable database.
2. Add local test tenants, identities, permissions, FLS and feature/quota values through the supported seed/test mechanism; keep credentials out of tracked files and logs.
3. Run real authenticated HTTP tests with persisted assertions for create, replay/conflict, Unicode names, lookup/profile, cross-tenant denial, authorization, quota concurrency, relationship validation and ContactPoint recovery.
4. Have Antigravity run real browser tests against that same dedicated environment, label evidence REAL-API, and report database/provider and outcomes.
5. Complete SQL Server and Oracle runtime migration checks and resolve all legacy-create callers before CRM readiness review.

No CRM scaffolding, global search/merge, mass repair, data rewrite, or unrelated module changes are included in this gate.
