# SCRIPE Venue Production Readiness Mission

**Mission start:** 2026-09-14
**Branch:** `Venue`
**Scope guard:** Existing Venue operator loop only. No Finance, Pricing, Payments, public booking, Attention Center, T11, T16, or Facility `CheckInRecord` work.

| ID | Blocker | Severity | Status | Evidence | Fix | Verification |
| -- | ------- | -------- | ------ | -------- | --- | ------------ |
| VPR-01 | Authoritative Site/Resource operator scope | P0 | PRODUCT DECISION BLOCKED | `IDataScopeService` and `ScopeGrant` resolve only tenant-hierarchy strings; there is no site/resource target-set, resolver, assignment API, or Venue consumer. `VenueProfile.SiteId` → Facility → `FacilityResourceProfile` is the usable ownership path; `SchedulableResource` only holds `FacilityResourceProfileId`. | No safe implementation until the authority model resolves: (1) whether an unassigned tenant operator is tenant-wide or denied, (2) whether a site grant includes all current/future resources at that site, (3) whether direct resource grants are additive or restrictive relative to site grants, and (4) whether grants are per operator, role, permission, or a combination. Inventing any answer would create a parallel security policy. | Required after decision: Identity-owned, auditable assignment model; Core contract; Facility/RSB enforcement for all listed reads and mutations; no-leak IDOR tests; provider migrations and full gates. |
| VPR-02 | Real-provider / API integration proof | P1 | ENVIRONMENT BLOCKED | Docker Desktop was initially down (`dockerDesktopLinuxEngine` pipe absent); `docker desktop start` completed and `docker info` then reached Server `29.7.2` / `overlayfs`. User explicitly instructed this mission to ignore the Docker issue. | No further Docker/provider work in this mission unless the user reopens it. This is an accepted external evidence gap, not a code pass. | Not executable by mission direction; final signoff must disclose the unexecuted real-provider scenarios. |
| VPR-03 | Deterministic complete frontend regression | P2 | GREEN | Aggregate serial Vitest execution exhausts a Node forks worker (`Zone Allocation failed - process out of memory`). The native sharded strategy executes every test once. | Added `npm run test:regression`, which runs the three native `--shard=N/3`, single-worker, no-file-parallelism commands sequentially. No tests are skipped or weakened. | **GREEN:** `npm run test:regression` = shard 1 37 files/316 tests + shard 2 37/192 + shard 3 36/229 = **110/110 files, 737/737 tests**. `npx tsc --noEmit` exit 0. `npm run lint` exit 0 with 0 errors/653 existing warnings. |
| VPR-04 | Africa/Cairo timezone/DST evidence | P2 | GREEN | Runtime `TimeZoneInfo` evidence: Cairo supports DST in this runtime; in 2026, 24 April 00:00–00:59 is nonexistent and 29 October 23:00–23:59 is ambiguous. The previous date-boundary callers incorrectly rejected the spring-transition calendar date. | Added `TimeZoneContext.ToUtcStartOfLocalDate`: date ranges begin at the first valid local instant, while `ToUtc` remains strict for an operator-entered nonexistent time. Operations Calendar and Availability Calendar effective-date validation now use the date-boundary method. | Core timezone suite **159/159** (including Cairo spring/fall rules); RSB Application **382/382** (including a Cairo 23-hour day and calendar-effective-date regression). |
| VPR-05 | Browser EN/AR RTL/accessibility evidence | P2 | ENVIRONMENT BLOCKED | Playwright is installed, but its only specs cover login/admin rather than Venue. No frontend listener is running on `3000`, no API listener is running on configured `5035`, and the local API configuration has no database endpoint; a seeded authenticated Venue journey cannot be started from this checkout. | Do not manufacture browser evidence from component tests. Start a controlled stack and run/add authenticated Venue LTR/RTL keyboard, focus, dialog, calendar/timeline and narrow-viewport checks. | Not executed; this remains a user-test/release-evidence gap. |
| VPR-06 | Venue Overview fictional facility fallback | P1 | GREEN | Audit reproduced static defect: no-facility state fabricated `Main Facility` / `default-facility`. | Empty overview stage, no invented ID/name, no calendar query, localized empty UI. | Focused service/view tests 9/9, TypeScript, and the complete frontend regression **737/737** are green. |
| VPR-07 | T14/T15 real-provider adversarial concurrency evidence | P2 | ACCEPTED EXTERNAL EVIDENCE GAP | No real-provider competing-transfer/swap/cancel matrix found. User explicitly directed this mission to ignore Docker/provider work. | Address in the canonical integration harness only if the user reopens provider verification. | Unexecuted by explicit mission direction; not a code pass. |
| VPR-08 | Overview bounded projection/scalability | P2 | GREEN | Defect reproduced by direct contract trace: overview discovered the first 100 global RSB resources then sent all matching IDs to an Operations Calendar request capped at 50, producing a deterministic validation failure for a 51-resource facility. It could also silently omit resources past the first global page. | `GetSchedulableResources` now accepts a bounded (100), decrypted FacilityOperations profile-ID filter and applies it only inside RSB's tenant-filtered repository — no cross-module DbContext/repository access. Overview pages facility-scoped profiles/resources and batches calendar reads at the server's 50-resource bound. If an authoritative calendar batch is explicitly truncated, it returns the localized `limited` state with no derived KPI, never a partial dashboard. Explicit facility selection now resolves with `getById`, never falling back to the first page. | Backend: new handler regression tests 3/3 and full RSB Application 385/385. Frontend: overview service 6/6, overview view 3/3, TypeScript 0 errors. A future calendar pagination/summary contract may improve a legitimately truncated (>500 block) day, but the current UI is now explicit and non-misleading rather than incomplete. |
| VPR-09 | Full frontend production-build finalization | P1 | AMBER — ENVIRONMENT LIMITED | Normal `npm run build` compiles but then aborts in Next.js isolated static-generation worker with Node exit `134`; a 4 GiB parent heap does not apply because Next deliberately strips `--max-old-space-size` for that worker. The volume has only about 1.4 GiB free while `.next` alone is about 1.57 GiB. | Do not change application configuration merely to force this workstation through a framework worker limit. Run the normal production build on a release-capable CI/runner with sufficient storage and worker memory, and retain its final exit code/artifacts. | `npx next build --experimental-build-mode compile` completed with no stderr and emitted all 129 routes, so compilation is green; it explicitly says a `generate`/`generate-env` step is still required. This is not a substitute for a successful normal production build. |

## Operating evidence

- Initial blocker source: `SCRIPE_VENUE_FULL_SYSTEM_VERIFICATION_AND_REGRESSION_AUDIT.md`.
- Worktree integrity is protected: unrelated root report, `SCRIPE-Dev-Tools`, and `venue-exec` changes are not touched by this mission.
- Every status change requires current code or command evidence; a passing unrelated unit test never turns a blocker green.

## 2026-09-15 — Phase A authoritative Site / Resource scope decision record

### What `b52cc2dd1` actually protects

`b52cc2dd1` added a bounded list filter to `GetSchedulableResources` for encrypted
`FacilityResourceProfileId` values. The handler validates and decrypts at most 100 values,
then the **RSB-owned, ambient tenant-filtered** repository applies the predicate. This fixes
Venue Overview composition: it can page a selected facility's neutral profile references without
reading Facility Operations persistence, and then batch the Operations Calendar at its 50-resource
contract limit.

It does **not** decide or enforce whether the current operator may access a supplied Facility
profile, its Facility, its Site, or the resulting RSB resource. A same-tenant caller with a guessed
encrypted profile/resource ID remains governed only by tenant isolation and the endpoint permission.

### Canonical-model finding

The existing canonical `IDataScopeService` / `ScopeGrant` model resolves only these permission
scope strings: `own`, `own_tenant`, `hierarchy`, `context_tenant`, and `all_tenants`. Its only
target set is accessible **tenant IDs**. `ScopeGrant` is a per-admin/per-permission override with
one of those strings; it has no Site, Facility, FacilityResourceProfile, or SchedulableResource
target field. No RSB application handler consumes `IDataScopeService`, `IScopeGrantResolver`, or
a site/resource authorization contract.

Facility Operations' existing `IFacilityResourceProfileReader` proves tenant ownership and
operational readiness only. Its summary intentionally does not disclose the profile's Facility or
Site, so it cannot serve as a target-scope resolver without a deliberate cross-module contract
extension. This is the correct ownership boundary, not a missing EF navigation.

### Affected direct-call surface (static audit)

| Surface | Current trusted enforcement | Missing scope check |
| --- | --- | --- |
| Facility profile/facility/venue reads and mutations | Tenant filter, feature/permission pipeline | Site/facility target authorization |
| Schedulable-resource list/by-id/create/update/delete/publish | Tenant filter; profile existence/tenant validation on create/publish | Profile/site authorization |
| Availability calendar, exception, and search | Tenant filter; resource lookup | Resource/site authorization |
| Operations Calendar and Venue Overview inputs | Tenant filter; ID validation and request bounds | Every requested resource's authorization before allocation projection |
| Reservation list/by-id/Booking 360/holds/requests | Tenant filter; permission where applicable | Reservation's source resource/site authorization |
| Draft, request, hold, confirm, check-in, complete, no-show, cancel | Tenant filter; command permission, lifecycle/CAS/capacity checks | Reservation source resource/site authorization |
| T14 reschedule and T15 change resource | Tenant filter; command permission, capacity/CAS checks | Source **and** target resource/site authorization, before any allocation mutation |

Tenant isolation still makes a foreign-tenant ID indistinguishable from missing in the normal
repository path. The unresolved risk is same-tenant, cross-site/resource IDOR.

### Decision required before implementation

The repository does not define how a Venue permission becomes an allowed target set. The following
policy must be chosen; implementing any one without it would create a second authorization system:

1. **Default disposition for a tenant member without an explicit Venue target grant**
   - deny all site/resource targets (least privilege; requires a migration/assignment rollout), or
   - retain tenant-wide access (backward compatible; explicit grants restrict only after policy says so).
2. **Grant composition**
   - Site grants include every current and future resource below that Site; direct resource grants
     are additive exceptions, or
   - direct grants are an allow-list that restricts a site grant.
3. **Grant subject and precedence**
   - role-level grants only, admin-level grants only, or role baseline plus auditable admin override.

### Recommended decision

Adopt **role baseline plus auditable admin override**, with a Site grant expanding to all Facility
and resource descendants, direct SchedulableResource grants additive, and a tenant-level
"restricted Venue operations" rollout flag. While that flag is off, legacy tenant-wide Venue roles
retain current behavior; when it is on, an operator without an applicable target grant is denied.
This preserves current tenants during migration while providing a definite, fail-closed security
mode rather than guessing whether absent grants mean broad access or no access.

### Exact implementation blocked by the decision

After the policy is approved, create an Identity-owned target-grant model and resolver behind a
Core application contract. Extend Facility Operations' neutral reader to resolve the resource
profile → Facility → Site ownership facts for a tenant. Inject that contract into all rows above,
returning the project's indistinguishable `NotFound` outcome for forbidden object IDs; for T15,
validate both source and target before capacity/CAS work. Add handler and API/provider tests for
allowed/forbidden same-tenant sites/resources, foreign tenant IDs, guessed IDs, and forbidden
reschedule/transfer targets.
