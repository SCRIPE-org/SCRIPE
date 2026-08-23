# SCRIPE CustomFields Wave 1 Step 1.5 Part B — Rollout Runbook

**Status:** Operator runbook / execution plan. **Nothing in this document has been run.** No
query below has touched a real database, no flag below has been flipped, and no migration
below has been applied. This document exists so that when a human owner decides to move
Part B forward, each step is concrete enough to execute without re-deriving it from the
pre-plan analysis under time pressure — not so that an agent can execute it unattended.

**Every step below requires the human operations owner's explicit go-ahead, given
separately for that step, before it is run.** A green result on Step *N* is not standing
authorization for Step *N+1* — re-confirm with the owner at each step boundary. This
applies with special force to §8 (the `DROP COLUMN` migrations): per `CLAUDE.md` §10 and
the pre-plan analysis's own §3, **the drop migration will not be executed autonomously
under any circumstance, regardless of how any future session's task loop is instructed to
continue.**

**Verified against:** `SCRIPE-Backend` branch `scaling/wave2` @ `948f0929` (2026-08-23). A
concurrent session has 32 files uncommitted in that repo at the time of writing (Wave 6.5
schema-import and value-export work, plus unrelated `OrganizationCore` branch/team changes)
— none of them are files this runbook's facts are grounded in
(`CustomFieldsFeatureProvider.cs`, `CustomFieldsCutoverFlags.cs`, `CoreEntityTypeCatalog.cs`
and the other 13 module `*EntityTypeCatalog.cs` files, `CustomFieldValue.cs`,
`EntityFieldValue.cs`, `CustomField.cs`, `ReconcileEntityFieldValuesQueryHandler.cs`,
`CustomFieldsOpsController.cs`, `DatabaseConventions.cs`, or any migration file). Re-check
`git status`/`git log` before acting on anything below if time has passed since this date —
per the handoff's own §11 warning, a concurrent session works in this repo on most days.

This document touches no file except itself. It does not modify
`CustomFieldsFeatureProvider.cs`, does not add a migration, and does not run any command
against any environment.

---

## 1. What this covers and what it does not

This is the rollout plan for **Wave 1 Step 1.5 Part B** — the one item the programme has
already ruled cannot be planned as code, because it needs real operational access this
sandbox does not have:
`reports/SCRIPE_CustomFields_Wave1_Step1.5_Contract_Pre_Plan_Analysis.md` (§3) and
`reports/SCRIPE_AGENT_HANDOFF_CURRENT.md` (§4.4) both record Part A (the definition-side
dual-write, `FieldDefinition.IsActive`, and the two drop-readiness ops commands) as
**shipped and closed** — see the ledger's `Wave 1 Step 1.5 Part A` range
(`c9055640`…`4e96eb20`, 2026-08-16/17). Part B is everything the pre-plan analysis's §2
"required order" left as items 1, 5, 6, 8, and 9:

1. Measure real row counts (this runbook's §3).
2. A one-off orphan sweep — **already shipped** as `POST .../ops/sweep-orphaned-twins`
   (Part A, D28). Run it once per environment before relying on reconciliation; it is not
   re-derived here because it needs no batching plan of its own.
3. Definition-side dual-write — **already shipped** (Part A, D25/D26/D27).
4. `FieldDefinition.IsActive` — **already shipped** (Part A, D27).
5. **Definition read cutover — not built.** Out of scope for this runbook; see §7.
6. **Flag rollout to the remaining 54 entity types** — this runbook's §5.
7. Define "clean" quantitatively and build the scheduled reconciliation job — **not
   built**; this runbook's §6 proposes the quantitative definition as an operator
   procedure in the absence of that job, explicitly flagged as a proposal.
8. **Execute the never-run integration test suites** — this runbook's §7.
9. **The drop migration itself** — this runbook's §8.

**Everything in this runbook is about the VALUE read-cutover flag** (`CustomFields.Cutover.
{entityTypeKey}`, `CustomFieldsCutoverFlags.FlagNameFor`) — the mechanism that already
exists in code, registered for exactly one entity type today
(`communication.message-template`, `CustomFieldsFeatureProvider.cs:24-27`). The
**definition** read cutover (required-order item 5 above) has no flag, no handler branch,
and no code at all yet — §7 records that honestly rather than inventing a rollout plan for
a mechanism that does not exist.

---

## 2. Prerequisite state (confirm before starting)

Before running anything in §3, confirm in the target environment:

- Part A's migrations are applied (`FieldDefinition.IsActive` exists;
  `scripe db status -m CustomFields` shows the Part A migrations applied on whichever
  provider(s) that environment runs).
- `POST /api/v1/custom-fields/ops/backfill-definitions` and
  `POST /api/v1/custom-fields/ops/backfill-values` have each been run at least once against
  that environment. This runbook does not re-litigate §2/§3 of
  `guides/customfields-wave1-step1.3-dual-write-runbook.md` — read that runbook first if
  either backfill has never been run there.
- `POST /api/v1/custom-fields/ops/sweep-orphaned-twins` and
  `POST /api/v1/custom-fields/ops/repair-twins` have each been run at least once, in that
  order (`repair-twins` then `sweep-orphaned-twins`, per that same guide's §6.1 "Run order
  and timing"), against that environment.
- `CustomFields:Cutover:Enabled` is **not currently present in any checked-in
  `appsettings*.json` file** in `src/Host/API` as of `948f0929` (confirmed by grep across
  the whole `Host/API` tree). This is gate 1 from the existing runbook's §5.1 — it is a
  deploy-time `IOptions` binding, `false` by default, and **§4 below is the first place
  it needs to become `true` for a target environment.** If a later session finds it already
  `true` somewhere, that is new since this date — re-verify who turned it on and why before
  assuming it is safe to build on.

---

## 3. Step 1 — Measuring real row counts and dual-write fidelity

**Do not treat the raw SQL below as the readiness proof.** It answers a narrower,
different question than `reconcile-values` does — "how much data is there and does the
gross shape look plausible" — and exists because the pre-plan analysis's own required-order
item 1 asks specifically for row counts per entity type, which `reconcile-values` does not
return in one call (it is scoped to one `entityTypeKey`/`tenantId` pair at a time, by
design — §5.3 of the existing runbook explains why an unscoped call proves nothing). Use
this section to get the lay of the land across all 55 entity types at once; use
`reconcile-values` (already covered in depth by the existing runbook's §3 and §5.3) as the
actual pass/fail gate per entity type per tenant before flipping anything in §5.

### 3.1 Per-entity-type row counts, old shape vs. new shape

Table and column names are the CLR names verbatim on SqlServer, `snake_case` on
PostgreSql, and `SNAKE_CASE` on Oracle — confirmed against
`Core.Infrastructure/Database/DatabaseConventions.cs:104-122,227-236` (simple per-character
case conversion, no irregular pluralization or abbreviation table to account for). Run
whichever variant matches the environment's actual provider; a deployment may run more
than one provider across regions, in which case run all that apply.

**SqlServer:**

```sql
SELECT EntityTypeKey, COUNT(*) AS SourceRows
FROM CustomFieldValue
GROUP BY EntityTypeKey
ORDER BY SourceRows DESC;

SELECT EntityTypeKey, COUNT(*) AS TargetRows
FROM EntityFieldValue
GROUP BY EntityTypeKey
ORDER BY TargetRows DESC;
```

**PostgreSql:**

```sql
SELECT entity_type_key, COUNT(*) AS source_rows
FROM custom_field_value
GROUP BY entity_type_key
ORDER BY source_rows DESC;

SELECT entity_type_key, COUNT(*) AS target_rows
FROM entity_field_value
GROUP BY entity_type_key
ORDER BY target_rows DESC;
```

**Oracle:**

```sql
SELECT ENTITY_TYPE_KEY, COUNT(*) AS SOURCE_ROWS
FROM CUSTOM_FIELD_VALUE
GROUP BY ENTITY_TYPE_KEY
ORDER BY SOURCE_ROWS DESC;

SELECT ENTITY_TYPE_KEY, COUNT(*) AS TARGET_ROWS
FROM ENTITY_FIELD_VALUE
GROUP BY ENTITY_TYPE_KEY
ORDER BY TARGET_ROWS DESC;
```

Join the two result sets by entity type key (by hand, in a spreadsheet, or with a CTE) to
get a per-entity-type source/target ratio. This is a raw count — it does not exclude
soft-deleted rows, rows with no `FieldDefinition` twin, or rows whose `ValueOptionId` never
resolved. All three of those exclusions are exactly what `reconcile-values` computes for
you; this query cannot substitute for it, only tell you where to point it first.

**A single combined query**, if the operator prefers one result set (PostgreSql shown; the
same `FULL OUTER JOIN` shape applies to SqlServer verbatim with PascalCase names — Oracle
has no `FULL OUTER JOIN` prior to a `UNION` workaround, so run the two queries above
separately there instead):

```sql
SELECT
    COALESCE(s.entity_type_key, t.entity_type_key) AS entity_type_key,
    COALESCE(s.source_rows, 0) AS source_rows,
    COALESCE(t.target_rows, 0) AS target_rows
FROM (
    SELECT entity_type_key, COUNT(*) AS source_rows
    FROM custom_field_value GROUP BY entity_type_key
) s
FULL OUTER JOIN (
    SELECT entity_type_key, COUNT(*) AS target_rows
    FROM entity_field_value GROUP BY entity_type_key
) t ON s.entity_type_key = t.entity_type_key
ORDER BY entity_type_key;
```

### 3.2 Reading the output — what "faithfully mirroring" means before trusting it

- **`source_rows == 0` for an entity type is not evidence of anything.** It means no tenant
  has ever created a custom field on that entity type in that environment. §5's tiering
  below still applies to it (soak it in its assigned batch), but there is nothing to
  reconcile until real data exists — an empty scope is exactly the case
  `reconcile-values` itself reports as `NotAssessable`, not `Clean` (existing runbook §5.3).
  Do not read a `0/0` row as proof the mechanism works for that entity type.
- **`target_rows < source_rows`, non-trivially, for an entity type with real
  `source_rows`** means the value backfill (§2 above) has not fully run for that scope, or
  is still catching up on live writes. Re-run `backfill-values` before doing anything else
  with that entity type.
- **`target_rows > source_rows`** should not happen under normal operation (the dual-write
  writes both tables together) and is worth investigating on its own — it most plausibly
  means a source row was hard-deleted after being migrated (the known, already-tracked gap
  the existing runbook's §3 "Known limitation" paragraph describes: deleting a `CustomField`
  does not yet cascade-clean its `EntityFieldValue` twin), not a new incident, but confirm
  that explanation rather than assuming it.
- **Getting to "faithfully mirroring for long enough" is a per-entity-type,
  per-tenant `reconcile-values` call, repeated over the soak window in §6 — not this
  raw count taken once.** This section tells the operator which entity types have real data
  worth reconciling and roughly how much; §6 is what actually establishes "long enough."

---

## 4. Step 2 — Turning on the environment-wide gate

**Nothing below §4 does anything until this step runs**, per gate 1's own design (existing
runbook §5.1): `CustomFields:Cutover:Enabled` is `false` by default and is not present in
any checked-in `appsettings*.json` today (§2 above). Turning it on is a deploy, not a data
operation:

1. Add `"CustomFields": { "Cutover": { "Enabled": true } }` (or the equivalent
   environment-variable form, per that environment's configuration convention) to the
   target environment's configuration.
2. Redeploy that environment. `CustomFieldsCutoverOptions` is bound once per process via
   `IOptions<T>`, so this takes effect on restart, not on a config-reload signal alone
   (existing runbook §5.1).
3. Confirm: with gate 1 on and every per-tenant per-entity-type flag still unset/`false`
   (the seeded default), no read behavior should change yet — gate 2 is still closed for
   everything. This is the moment to confirm that specifically, before §5 starts flipping
   anything, so a later surprise can't be attributed to this step.

This is a one-time, per-environment action. It does not need to be repeated per batch in
§5.

---

## 5. Step 3 — The flag-by-flag batching order

### 5.1 Criterion, and why it is not "traffic risk" in the literal sense

**No real production traffic numbers exist for any of these 54 entity types** — that is
exactly required-order item 1, and per §3 above this runbook only tells the operator where
to point `reconcile-values`, not what the real read/write volume is. Ordering by measured
traffic risk is not available to a plan written before that measurement. What **is**
available, verified directly against `IEntityTypeRegistry`'s 55 registrations
(`CoreEntityTypeCatalog.cs` plus the 12 other module `*EntityTypeCatalog.cs` files, listed
in full in the Appendix), is two inspectable, load-bearing code facts that this runbook
uses as a traffic-risk **proxy**, named as tiers so the criterion is falsifiable rather
than "one at a time with no rule":

- **`EntityTypeItem.HasFrontendScreen`** — `false` means, by that property's own doc
  comment, "no frontend screen actually renders this entity type's custom fields today...
  fully functional over the values API but has no create/edit form wired to it yet." An
  entity type with no screen cannot receive custom-field-value writes through the ordinary
  product surface at all; its only possible traffic is a direct API caller, which is a
  narrower, more enumerable audience than "every tenant's admin UI." This is the single
  strongest, code-verifiable proxy for "cutting this over first has the smallest realistic
  blast radius," and it is exactly the signal this registry was built to carry (its own doc
  comment: "the Custom Fields admin groups those separately and warns before an admin
  defines a field that would render nowhere").
- **Whether the entity type's own data is personal, employment, or identity/authorization
  data**, verified from each entity's domain meaning (PartyKernel = people and
  organizations; Hrms = staff/employment records; Identity = the auth/authorization
  backbone itself), not from a database query. A reconciliation surprise on identity or
  personal data has a materially different blast radius than one on, say, a marketplace
  developer profile, independent of traffic volume — and `identity.admin`,
  `hrms.staff-member`, `organization.team`, and `organization.branch` are four of exactly
  the five entity types the handoff's §9 (PD-9) already flags as having a **separate, still
  open, unrelated finding**: nullable `TenantId` making a null-tenant row of that type
  visible to every tenant through today's ambient filter. That finding is about the lookup
  provider / entity-reference path, not the custom-fields value read this runbook governs —
  but the coincidence is exactly why this runbook treats those entity types with extra
  caution rather than as an argument they are "already scrutinized enough."

This gives four tiers, following this programme's own established `Tier A/B1/B2/B3` naming
convention (`SCRIPE_CustomFields_Wave3.1_TierA_Pre_Plan_Analysis.md` and its siblings).
**Register and soak one whole tier before starting the next; within a tier, register one
entity type at a time per D21** (existing runbook §5.2 — "never all of them in one shot").
The sub-grouping by module inside each tier below is for scoping who reviews each soak
checkpoint (one module owner's on-call), not a rule that entity types must be flipped
strictly in that sub-order — but do not skip ahead to a later tier while an earlier one is
still soaking.

### 5.2 Tier A — Screenless (22 entity types)

`HasFrontendScreen: false` for all 22. Register and soak this tier first in every
environment.

| Sub-batch | Module | Entity type keys |
|---|---|---|
| A1 | OrganizationCore | `organization.legal-entity`, `organization.business-unit`, `organization.branch`\*, `organization.site`, `organization.department`, `organization.team`\* |
| A2 | ResourceSchedulingBooking | `resourceschedulingbooking.schedulable-resource`, `resourceschedulingbooking.reservation`, `resourceschedulingbooking.blackout`, `resourceschedulingbooking.maintenance-block`, `resourceschedulingbooking.availability-calendar`, `resourceschedulingbooking.availability-exception` |
| A3 | Marketplace | `marketplace.developer-profile`, `marketplace.applisting`, `marketplace.app-review` |
| A4 | Media | `media.medias`, `media.file` |
| A5 | Plugins | `plugins.installation` |
| A6 | Entitlements | `entitlements.tenant-plan-promotion`, `entitlements.tenant-payment-gateway` |
| A7 | Compliance | `compliance.retention-policy` |
| A8 | FacilityOperations | `facilityoperations.facility-resource-profile` |

\* `organization.branch` and `organization.team` are two of PD-9's five flagged nullable-
`TenantId` entity types (handoff §9). They sit in Tier A because they have no frontend
screen today (lower blast radius for the mechanism this runbook governs), but flag them to
whoever eventually resolves PD-9 — the same underlying entities, unrelated mechanism.

### 5.3 Tier B — Screened, non-personal, non-identity (14 entity types)

`HasFrontendScreen: true`; the entity's own data is organizational/business
configuration or transactional records that are not about a specific natural person and
not part of the auth backbone.

| Sub-batch | Module | Entity type keys |
|---|---|---|
| B1 | WorkManagement | `workmanagement.work-item` |
| B2 | Compliance | `compliance.dsr`, `compliance.data-inventory` |
| B3 | Plugins | `plugins.definition` |
| B4 | Integrations | `integrations.api-key`, `integrations.webhook-subscription` |
| B5 | Entitlements | `entitlements.tenant-plan`, `entitlements.tenant-feature-definition`, `entitlements.user-subscription`, `entitlements.lead`, `entitlements.onboarding-question`, `entitlements.onboarding-rule` |
| B6 | FacilityOperations | `facilityoperations.venue-profile`, `facilityoperations.facility` |

Note for B2: the handoff's open finding `SCRIPE_Compliance_Screen_Resource_Drift_Finding.md`
(P1, open) says the `DsrView`/`InventoryView` frontend screens are currently unreachable
for admins without a wildcard permission grant, due to a permission-resource name drift
unrelated to this runbook. `HasFrontendScreen: true` is still the registered, code-level
fact for these two — but it means real UI-driven traffic on them may be lower than the tier
placement implies today. Soak them in B2 as planned; do not use this as grounds to move
them into Tier A, since the registry's own signal remains `true` and the P1 is a separate,
already-tracked bug with its own fix path.

### 5.4 Tier C — Screened, personal and employment data (14 entity types)

`HasFrontendScreen: true`; the entity's own data is about identifiable people (PartyKernel)
or their employment (Hrms).

| Sub-batch | Module | Entity type keys |
|---|---|---|
| C1 | PartyKernel | `party.party`, `party.person`\*, `party.organization`, `party.role`, `party.relationship`, `party.contact-point`, `party.merge-candidate` |
| C2 | Hrms | `hrms.staff-member`\*, `hrms.employment-record`, `hrms.staff-assignment`, `hrms.staff-competency`, `hrms.qualification`, `hrms.certification`, `hrms.staff-availability` |

\* `party.person` and `hrms.staff-member` are two more of PD-9's five flagged entity types.
Soak these two specifically with the longer end of §6.1's proposed window, and re-confirm
with whoever owns PD-9 that no null-tenant row of either type is known to exist before
treating a "Clean" `reconcile-values` verdict here as the whole story for these two keys —
this runbook's mechanism and PD-9's finding are independent, but a null-tenant
`StaffMember`/`PartyPerson` row (if one exists) would sit underneath both.

### 5.5 Tier D — Screened, identity and authorization backbone (4 entity types)

Last, and most conservative. These entity types back the auth/authorization model itself.

| Sub-batch | Module | Entity type keys |
|---|---|---|
| D1 | Identity | `identity.user`, `identity.admin`\*, `identity.user-group`, `identity.theme` |

\* `identity.admin` is the fifth of PD-9's five flagged entity types (`identity.user` is
explicitly the **safe** one in that same table — non-nullable `TenantId`). Do not batch
`identity.admin` together with the other three in D1 as a false economy — flip it last
within Tier D, after `identity.user`, `identity.user-group`, and `identity.theme` have each
independently soaked clean, so a `reconcile-values` surprise on `identity.admin`
specifically is never confounded with a surprise on a sibling key flipped the same week.

### 5.6 Per-tenant order within an entity type

Within any one entity type's registration, flip individual tenants in the order the
existing runbook's §5.3–§5.4 already describes: **pre-flight `reconcile-values` scoped to
that exact `entityTypeKey`/`tenantId` pair, `Verdict: Clean` required, then flip that
tenant's flag alone** (§5.4 of that runbook). Do not flip "all tenants for this entity type"
in one action even after the entity type's own registration has landed — a tenant with a
`Blocked` verdict is not made safe by every other tenant being `Clean`.

---

## 6. Step 4 — Soak checkpoints between batches

Required-order item 7 ("define 'clean' quantitatively and build the scheduled
reconciliation job") is **not built** — there is no scheduled job, so every checkpoint
below is a manual, operator-run check. This section is this runbook's own proposed
quantitative substitute for that missing job; it is a proposal, not a ruling, and needs the
human owner's explicit sign-off before being treated as policy.

### 6.1 Proposed soak window (needs sign-off)

**Proposed default: an entity type/tenant pair is considered soaked once BOTH of the
following hold, whichever takes longer:**

- **At least 14 consecutive calendar days** have passed since that pair's flag was flipped
  `true`, with no un-triaged `Blocked` verdict recorded on any `reconcile-values` call
  during that window (a `Blocked` verdict explained by the known reorder false-positive,
  triaged per §6.2 below, does not reset the clock).
- **At least 50 real create/update operations** on that entity type/tenant pair were
  observed during the window (via `reconcile-values`'s own `UnfilteredSourceValueCount`
  growing by at least that much, or an equivalent count from that module's own audit trail).

**Why both, not just elapsed time:** 14 days covers at least one full bi-weekly business
cycle (the most common reporting/payroll cadence in this kind of product) and two full
weekends, which is where cadence-specific bugs tend to hide. But elapsed time alone is
gameable by a low-traffic entity type that receives zero writes during the window — an
empty scope satisfies every `reconcile-values` condition vacuously (the same
`NotAssessable`-on-empty-scope logic the handler itself already encodes for a single call,
per its own C2 comment — this runbook extends that same principle across a whole calendar
window rather than one snapshot). A pair with real volume that stays `Clean` for the whole
window is the actual evidence "clean retention" needs; a pair that sat idle and stayed
`Clean` by having nothing to disagree on is not.

**A low-traffic entity type that does not reach 50 operations in 14 days is not blocked
forever** — extend its window until it does, or accept a lower bar for it specifically with
the owner's explicit sign-off (e.g., a genuinely rare entity type may never see 50 writes
in any 14-day window in a given environment). Record whichever choice is made per entity
type rather than silently shipping a smaller number than the default.

### 6.2 What to watch during the soak

- **`reconcile-values?entityTypeKey={key}&tenantId={tenantId}`, polled daily** (or on
  whatever cadence the operator can sustain) for every pair currently in its soak window.
  Read `Verdict` and, when `Blocked`, `BlockingReasons` — full detail already covered by
  the existing runbook's §5.3, reused here rather than restated.
- **The known benign false positive**: a non-zero `LabelRoundTripMismatches` caused by a
  Select field's options being reordered (not grown or shrunk) registers as `Blocked` with
  nothing actually broken (pre-plan analysis §6; existing runbook §6 "second design point").
  Check whether the field's options were reordered recently before treating this
  specifically as real drift; if confirmed benign, note it and do not let it reset the
  pair's soak clock.
- **The `≤30`-minute feature-cache propagation window** (existing runbook §5.4) after any
  flag flip in this batch — do not read a mixed-instance response in the first half hour
  after a flip as a real problem.
- **Application-level signals independent of `reconcile-values`**: a spike in `409`/
  conflict responses on the values-save endpoint for the entity types in this batch (the
  dual-write's own conflict-handling path, D17), and any support ticket or bug report
  describing a missing or wrong custom-field value specifically on an entity type that is
  now serving reads from `EntityFieldValue`. Either is a reason to pause that entity type's
  rollout regardless of what `reconcile-values` currently reports.
- **`ValueOptionIdNonNullRate`** — trend it, do not gate on it (ruling D15, restated in the
  existing runbook §5.3). A non-zero, growing null rate is architecturally expected under
  D14 for as long as Options edits are not fully tracked into `FieldOption` at write time.

### 6.3 Advance / pause criteria

- **Advance to the next tier** only once every entity type/tenant pair with real data in
  the current tier has independently met §6.1's bar, with no open, un-triaged `Blocked`
  verdict anywhere in the tier.
- **Pause (do not advance, and consider reverting the specific flag per §9)** on: any
  `Blocked` verdict not explained by the known reorder case; any sustained rise in `409`s
  attributable to a batch's entity types; any confirmed user-facing report of wrong/missing
  values on a cut-over entity type. Reverting one flag does not require pausing the rest of
  the tier — scope the pause to the specific entity type/tenant pair that triggered it
  unless the cause looks systemic (e.g., a bug in the cutover branch itself, not a
  data-quality issue in one tenant's rows).

---

## 7. What is still missing before §8 can be reached — do not skip ahead to §8 without these

Required-order items 5 and 8 are **not addressed by anything above** and are hard
prerequisites for §8, independent of how clean §5/§6 come out:

- **Item 5, the definition read cutover, is unbuilt.** `SchemaBundle.cs` and every
  values-read handler still resolve labels, placeholders, and — per D18 — the Select
  options list from `CustomField` unconditionally, regardless of the value cutover flag's
  state (pre-plan analysis §1; handoff §4.3). This means even after every entity type in §5
  is fully cut over for **values**, `CustomField.Options`/`OptionsAr` are still the live,
  unconditionally-read source for every Select field's option list and every dropdown —
  dropping them (§8.4 below) is unsafe until this item ships its own code and its own
  flag-rollout pass, structurally identical to §5 but for definitions, not values. This
  runbook does not invent that flag name or that rollout order, because the code (and the
  flag mechanism it would use) does not exist yet — that is separate, previously-unplanned
  work for whichever session picks up Part B's code half next.
- **Item 8, the never-run integration suites, must actually execute for real** before §8.2
  or §8.4 (below) is trustworthy, not just reviewed statically:
  - `tests/API.IntegrationTests/CustomFields/ReadCutoverIntegrationTests.cs` — 6 `[Fact]`
    tests, Step 1.4's own suite, never executed in any session to date (Docker absent).
  - `tests/API.IntegrationTests/CustomFields/DefinitionDualWriteIntegrationTests.cs` — 5
    `[Fact]` tests, Part A's own suite (ledger W1.5A-6), including "the single most valuable
    test in this range" per the ledger's own words — the two-`Handle()`-call
    shrink-then-grow re-entrancy proof for the `(FieldVersionId, Key)` unique index, which
    is exactly the mechanism the Options-drop in §8.4 depends on staying correct.
  - Both files live in `API.IntegrationTests`, which `scripe test backend`'s own filter
    (`FullyQualifiedName!~API.IntegrationTests`) **excludes** — a green `scripe test
    backend` run says nothing about either suite (handoff §3, "What the backend green does
    and does not cover"). Run them explicitly, against a real Postgres (or whichever
    provider(s) the target environment runs), the first time a Docker-capable — or
    otherwise real-database-capable — session is available for this work. This is not a
    step this runbook can execute; it is a precondition §8 cannot honestly claim without.

Do not begin §8 until both bullets above are closed, even if every entity type in §5
reports `Clean` for the full §6.1 window.

---

## 8. Step 5 — The `DROP COLUMN` migration(s)

### 8.1 Preconditions (all required, not a subset)

- Every one of the 55 entity types (54 from §5 plus the existing `communication.message-
  template` canary) has an independently `Clean` `reconcile-values` verdict, per tenant with
  real data, sustained for §6.1's window, with no open pause from §6.3.
- §7's two integration suites have been executed for real against a real database and pass.
- §7's definition read cutover has itself shipped, been flag-rolled-out per its own
  (not-yet-designed) batching plan, and soaked clean — **specifically because §8.4 below
  drops `CustomField.Options`/`OptionsAr`, which nothing but `CustomField` serves until that
  cutover exists.**
- A full backup of the target database has just been taken
  (`scripe db backup -m CustomFields -e <environment>`, or that environment's equivalent)
  and its restorability has been confirmed — see §9's honesty note on why this is the actual
  safety net, not the migration's own down-migration.
- The human operations owner has given explicit, step-specific go-ahead for the drop itself,
  separate from whatever go-ahead was given for §5/§6/§7.

### 8.2 Migration 1 — `CustomFieldValue`'s scalar value columns

Once every precondition above is met, remove the ten scalar `Value*` properties from
`CustomFieldValue` (`CustomFields.Domain/Entities/CustomFieldValue.cs:29-53`) — `ValueText`,
`ValueNumber`, `ValueBoolean`, `ValueDate`, `ValueDateOnly`, `ValueTimeZoneId`,
`ValueLongText`, `ValueCurrencyCode`, `ValueTargetEntityTypeKey`, `ValueTargetEntityId` —
and the matching `HasMaxLength`/`HasPrecision`/`HasIndex` configuration lines in
`CustomFieldValueConfiguration.cs` that reference them (leave the `TenantId`, `EntityTypeKey`,
`OwnerEntityId`, `CustomFieldId`, `CustomFieldNavigation`, and audit columns in place for
this migration — see §8.3 for why). Then generate the migration for all three providers from
that one model change:

```powershell
scripe db add-migration DropCustomFieldValueScalarColumns -m CustomFields
```

This targets `SqlServer`, `PostgreSql`, and `Oracle` together by default (the CLI's own
description: "all providers by default, or a specific one with -p") — there is no way to
generate a partial-provider schema diff from one shared domain model in this architecture,
so "on which provider(s)" is answered at **apply** time, not generation time: run
`scripe db update -m CustomFields -p <provider> -e <environment> --confirm` once per
provider actually deployed in the target environment, not necessarily all three at once if
different environments run different providers.

The generated migration's `Up()` will contain ten `DropColumn` calls against
`CustomFieldValue` (SqlServer names) / `custom_field_value` (PostgreSql) /
`CUSTOM_FIELD_VALUE` (Oracle), one per column above. Confirm, before applying, that the
generated `Down()` re-adds all ten as nullable columns with no data — this restores the
*schema*, not the *data* (§9 below is explicit about that distinction; do not read a
present `Down()` as data-recoverability).

### 8.3 Migration 2 (separate sign-off) — retiring the `CustomFieldValue` table itself

**This is this runbook's own observation, not a literal instruction from the pre-plan
analysis's required-order item 9** (which says "scalar columns," not "the table") — flag it
to the human owner as an option, not a foregone next step. After §8.2, `CustomFieldValue`'s
only remaining columns are `Id`, `TenantId`, `EntityTypeKey`, `OwnerEntityId`,
`CustomFieldId` (+ navigation), and the inherited audit columns
(`CreatedAt`/`CreatedBy`/`UpdatedAt`/`UpdatedBy`/`IsDeleted`/`DeletedAt` from
`AuditableEntity<Guid>`) — every one of which is either a bare identity/FK column or a
duplicate of a column `EntityFieldValue` already carries independently (confirmed:
`EntityFieldValue` is itself `AuditableEntity<Guid>`, so it has its own independent audit
trail, not a copy of `CustomFieldValue`'s). At that point the table has no reader left in
the eight files that currently touch `ICustomFieldValueRepository`
(`ExportCustomFieldValuesQueryHandler`, `ReconcileEntityFieldValuesQueryHandler`,
`SaveEntityCustomFieldValuesCommandHandler`, `GetEntityCustomFieldValuesQueryHandler`,
`GetBulkEntityCustomFieldValuesQueryHandler`, `FieldUsageProbe`,
`MoveDateValuesToDateOnlyCommandHandler`, `BackfillEntityFieldValuesCommandHandler`) once
those files' own dual-write/read-branch code is also removed — a code change this runbook
does not scope, since it is a separate cleanup pass, not a data migration. If and when that
cleanup ships, `scripe db add-migration DropCustomFieldValueTable -m CustomFields` generates
a `DropTable` rather than leaving a column-stripped, purposeless shell row per historical
value forever. Until then, leave the shell table in place — it costs nothing and a
half-finished table retirement is strictly worse than a fully-column-stripped one.

### 8.4 Migration 3 — `CustomField.Options` and `CustomField.OptionsAr`

**Gated on §7's definition read cutover, not on §5/§6 alone.** Once that cutover has
shipped and soaked, remove `Options` and `OptionsAr` from `CustomField.cs:40,63` and their
`HasMaxLength(4000)` configuration lines, then:

```powershell
scripe db add-migration DropCustomFieldOptionsColumns -m CustomFields
```

**Do not drop `ValidatorKind`, `ValidatorParam`, or `ReferenceTargetEntityTypeKey` in the
same migration, or at all, without a separate ruling first.** `CustomField.cs`'s own doc
comments on all three (lines 126-137, 65-124) call them out explicitly as "deliberately
unmirrored onto `FieldDefinition`/`FieldVersion`... must be carried forward explicitly if
Step 1.5 Part B ever drops these columns." No dual-write exists for any of the three today
— Part A's D25 scope was label/placeholder/sort-order/required/active/Options only. Dropping
them would be a second, entirely separate contract migration needing its own Part-A-shaped
mirroring work first; this runbook's scope (and the pre-plan analysis's required-order item
9) is `Options`/`OptionsAr` only.

`Options`/`OptionsAr` drop to `SqlServer`'s `Options`/`OptionsAr`, PostgreSql's
`options`/`options_ar`, and Oracle's `OPTIONS`/`OPTIONS_AR` on `CustomField` /
`custom_field` / `CUSTOM_FIELD` respectively. Apply per-provider the same way as §8.2.

---

## 9. Rollback, per step — and the one point of no return, named honestly

| Step | What un-does it | Reversible? |
|---|---|---|
| §4 (gate 1 on) | Set `CustomFields:Cutover:Enabled = false` and redeploy. | **Yes, fully and immediately** on that environment's next request post-deploy — gate 1 is checked first and short-circuits gate 2 regardless of any per-tenant flag's state (existing runbook §5.1/§5.5). No data operation. |
| §5 (a tenant/entity-type flag) | Flip that tenant's `CustomFields.Cutover.{key}` back to `false` via the same feature-override endpoint used to set it (existing runbook §5.4/§5.5). | **Yes, always safe** — the dual-write keeps writing both shapes regardless of which is being read, so no data operation is required. Subject to the same `≤30`-minute cache-propagation caveat in reverse. |
| §6 (soak monitoring) | N/A — observation only, nothing to roll back. | — |
| §7 (integration tests, definition cutover) | Revert the code/deploy for whichever of these has shipped by the time a problem is found. | **Yes** — both are ordinary code, not yet touching any drop. |
| §8.2 (`CustomFieldValue` scalar `DropColumn`) | The generated `Down()` re-adds the ten columns, nullable, with no data. | **Schema: yes, mechanically, via `Down()`. Data: no — this is the point of no return for anything stored in those ten columns at drop time.** The only real recovery path is restoring the pre-migration backup taken in §8.1 — not the migration's own `Down()`. Say this to the owner in exactly these terms before they approve this step: reverting the migration undoes the schema change, not the data loss. |
| §8.3 (`DropTable CustomFieldValue`, if ever done) | `Down()` recreates the table, empty. | **Schema: yes. Data: no**, same reasoning as §8.2 — and more so, since every remaining column (including the audit trail) is also gone. Backup-restore is the only path back. |
| §8.4 (`CustomField.Options`/`OptionsAr` `DropColumn`) | `Down()` re-adds both columns, nullable, with no data. | **Schema: yes. Data: no.** Same honesty as §8.2 — and this one is specifically the text a tenant configured for their own Select fields, so the practical impact of an unrecoverable loss here is a tenant's own option labels, not just an internal mirror. |

**In short: every step through §7 is a flag flip or a code deploy, and every one of those is
safely, immediately reversible with no data operation. §8 is different — its schema change
has a mechanical `Down()` that a rollback can always run, but the *data* that was in those
columns is gone the moment the `Up()` commits, full stop, regardless of whether `Down()` is
later run. The only real safety net for §8 is the backup taken in §8.1, not the migration
file. Say so plainly when asking the human owner for go-ahead on §8 specifically — this is
the one step in this whole runbook that is not "reversible in exactly the same sense every
prior Wave 1 step has been" (pre-plan analysis §3's own words about Part A, deliberately not
true of Part B's final step).**

---

## 10. Execution checklist (for the human owner to check off, step by step)

- [ ] §2 prerequisite state confirmed for the target environment.
- [ ] §3 row counts pulled; any `target_rows < source_rows` gaps resolved via `backfill-values`.
- [ ] §4 gate 1 turned on for the target environment; confirmed no read behavior changed yet.
- [ ] Tier A (§5.2) registered, flipped per tenant, soaked per §6.1, advanced per §6.3.
- [ ] Tier B (§5.3) — same.
- [ ] Tier C (§5.4) — same, extra caution on `party.person`/`hrms.staff-member` per PD-9.
- [ ] Tier D (§5.5) — same, `identity.admin` flipped last within the tier.
- [ ] §7 definition read cutover shipped and soaked (separate work package, not this runbook).
- [ ] §7 both integration suites executed for real against a real database and green.
- [ ] §8.1 backup taken and restorability confirmed for the target environment.
- [ ] §8.2 migration written, reviewed, applied — human go-ahead given for this step specifically.
- [ ] §8.3 (optional) considered and decided on its own merits.
- [ ] §8.4 migration written, reviewed, applied — human go-ahead given for this step specifically.

---

## Appendix — the full entity-type registry (55 keys) with tier assignment

Source: `IEntityTypeRegistry` registrations across `CoreEntityTypeCatalog.cs` and the 12
other module `*EntityTypeCatalog.cs` files, verified at `948f0929`.

| # | Entity type key | Module | Has frontend screen | Tier |
|---|---|---|---|---|
| 1 | `communication.message-template` | Communication | true | **Canary — already cut over (Step 1.4)** |
| 2 | `organization.legal-entity` | OrganizationCore | false | A |
| 3 | `organization.business-unit` | OrganizationCore | false | A |
| 4 | `organization.branch` | OrganizationCore | false | A (PD-9 flagged) |
| 5 | `organization.site` | OrganizationCore | false | A |
| 6 | `organization.department` | OrganizationCore | false | A |
| 7 | `organization.team` | OrganizationCore | false | A (PD-9 flagged) |
| 8 | `resourceschedulingbooking.schedulable-resource` | ResourceSchedulingBooking | false | A |
| 9 | `resourceschedulingbooking.reservation` | ResourceSchedulingBooking | false | A |
| 10 | `resourceschedulingbooking.blackout` | ResourceSchedulingBooking | false | A |
| 11 | `resourceschedulingbooking.maintenance-block` | ResourceSchedulingBooking | false | A |
| 12 | `resourceschedulingbooking.availability-calendar` | ResourceSchedulingBooking | false | A |
| 13 | `resourceschedulingbooking.availability-exception` | ResourceSchedulingBooking | false | A |
| 14 | `marketplace.developer-profile` | Marketplace | false | A |
| 15 | `marketplace.applisting` | Marketplace | false | A |
| 16 | `marketplace.app-review` | Marketplace | false | A |
| 17 | `media.medias` | Media | false | A |
| 18 | `media.file` | Media | false | A |
| 19 | `plugins.installation` | Plugins | false | A |
| 20 | `entitlements.tenant-plan-promotion` | Entitlements | false | A |
| 21 | `entitlements.tenant-payment-gateway` | Entitlements | false | A |
| 22 | `compliance.retention-policy` | Compliance | false | A |
| 23 | `facilityoperations.facility-resource-profile` | FacilityOperations | false | A |
| 24 | `workmanagement.work-item` | WorkManagement | true | B |
| 25 | `compliance.dsr` | Compliance | true | B |
| 26 | `compliance.data-inventory` | Compliance | true | B |
| 27 | `plugins.definition` | Plugins | true | B |
| 28 | `integrations.api-key` | Integrations | true | B |
| 29 | `integrations.webhook-subscription` | Integrations | true | B |
| 30 | `entitlements.tenant-plan` | Entitlements | true | B |
| 31 | `entitlements.tenant-feature-definition` | Entitlements | true | B |
| 32 | `entitlements.user-subscription` | Entitlements | true | B |
| 33 | `entitlements.lead` | Entitlements | true | B |
| 34 | `entitlements.onboarding-question` | Entitlements | true | B |
| 35 | `entitlements.onboarding-rule` | Entitlements | true | B |
| 36 | `facilityoperations.venue-profile` | FacilityOperations | true | B |
| 37 | `facilityoperations.facility` | FacilityOperations | true | B |
| 38 | `party.party` | PartyKernel | true | C |
| 39 | `party.person` | PartyKernel | true | C (PD-9 flagged) |
| 40 | `party.organization` | PartyKernel | true | C |
| 41 | `party.role` | PartyKernel | true | C |
| 42 | `party.relationship` | PartyKernel | true | C |
| 43 | `party.contact-point` | PartyKernel | true | C |
| 44 | `party.merge-candidate` | PartyKernel | true | C |
| 45 | `hrms.staff-member` | Hrms | true | C (PD-9 flagged) |
| 46 | `hrms.employment-record` | Hrms | true | C |
| 47 | `hrms.staff-assignment` | Hrms | true | C |
| 48 | `hrms.staff-competency` | Hrms | true | C |
| 49 | `hrms.qualification` | Hrms | true | C |
| 50 | `hrms.certification` | Hrms | true | C |
| 51 | `hrms.staff-availability` | Hrms | true | C |
| 52 | `identity.user` | Identity | true | D (PD-9 safe — non-nullable `TenantId`) |
| 53 | `identity.admin` | Identity | true | D (PD-9 flagged — flip last) |
| 54 | `identity.user-group` | Identity | true | D |
| 55 | `identity.theme` | Identity | true | D |

22 Tier A + 14 Tier B + 14 Tier C + 4 Tier D = 54, plus the 1 already-shipped canary = 55,
matching the pre-plan analysis's own "1 of 55" count.
