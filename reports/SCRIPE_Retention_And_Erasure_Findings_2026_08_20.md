# SCRIPE — Retention & Erasure Findings

> **Type:** Finding report. Raised while researching prerequisite P-9 (a prior-value store for
> custom-field type migrations). None of these is a P-9 implementation detail; all four were found
> because P-9 forced the question *"what does this product already do with personal data it no longer
> needs?"*
>
> **Date:** 2026-08-20 · **Verified against:** `SCRIPE-Backend` `500a3a0c`
> **Every claim below was re-verified by hand against the cited lines, not accepted from research.**
>
> **Owners: Compliance (F-1, F-2), Identity (F-2), Core (F-3, F-4), CustomFields (F-5).**
> **Nothing here has been changed.** Three of the five sit in modules a CustomFields wave does not
> own, and the fourth changes a product-wide middleware. They need their own decision.

---

## Severity summary

| | Finding | Severity | Why |
|---|---|---|---|
| **F-1** | Compliance's retention enforcement is dead code — both branches test strings that are not `RetentionCategory` members | **P1** | Retention runs, reports success, and deletes nothing |
| **F-2** | Identity's `LoginHistory` retention reports a **hardcoded 100 records deleted** when zero were | **P1** | A compliance artifact asserts something false, and an admin UI displays it |
| **F-3** | The audit-archive purge has zero callers | **P2** | A seeded retention policy with no enforcer |
| **F-4** | Field-level security does not apply to any non-JSON response | **P1** | Every file/export response in the product bypasses FLS |
| **F-5** | CustomFields registers no DSR provider or anonymizer | **P1, P0-adjacent** | Erasing a person leaves their custom-field values intact — including data about minors |

---

## F-1 — Compliance's retention enforcement can never match a category. Both branches are dead.

`RetentionEnforcementJob.cs:55` passes the category as `policy.Category.ToString()`, where
`Category` is the `RetentionCategory` enum. Its members are exactly
(`ComplianceEnums.cs:50-60`):

```
UserProfile, AuditLogs, LoginHistory, Invoices, Subscriptions,
ConsentRecords, SessionData, AnalyticsData
```

`ComplianceUserDataAnonymizer.EnforceRetentionPolicyAsync` branches on:

```csharp
if (category == "ConsentHistory")        // :71  — not a member
else if (category == "DSRHistory")       // :86  — not a member
```

**Neither string can ever arrive.** Compliance's own retention enforcement is unreachable code. The
nearest real members are `ConsentRecords` and — for DSR history — nothing at all.

The job still records the run as successful, because `allSuccessful` only goes false on a thrown
exception (`RetentionEnforcementJob.cs:63-67`), and an anonymizer that matches no branch returns `0`
without throwing.

**Consequence:** a tenant configuring consent-record retention gets a green execution history and no
deletion, indefinitely.

---

## F-2 — Identity reports 100 records deleted, having deleted none. The number is persisted and displayed.

`IdentityUserDataAnonymizer.cs:83-91`:

```csharp
if (category == "LoginHistory")
{
    if (expiryAction.Equals("Delete", StringComparison.OrdinalIgnoreCase))
    {
        // Simulated deletion of login history since Identity doesn't have an explicit LoginHistory table in this snapshot
        // In a real app, this would delete rows from LoginAttempts or similar
        logger.LogInformation("[Identity] Deleted LoginHistory older than {Days} days for tenant {TenantId}", retentionDays, tenantId);
        recordsProcessed = 100; // Simulated
    }
}
```

The log line states a deletion happened. The return value claims 100 records. Then
`RetentionEnforcementJob.cs:70-72`:

```csharp
execution.RecordsProcessed = totalProcessed;
execution.RecordsAnonymized = policy.ExpiryAction == "Anonymize" ? totalProcessed : 0;
execution.RecordsDeleted    = policy.ExpiryAction == "Delete"    ? totalProcessed : 0;
```

So a `RetentionExecution` row is persisted saying **100 records deleted**, and
`GetRetentionExecutionsQueryHandler.cs:30` serves `RecordsProcessed` / `RecordsAnonymized` /
`RecordsDeleted` to the admin surface.

**This is worse in kind than the other findings.** A missing feature leaves a gap. This
*manufactures evidence* that a retention obligation was met. If that execution history is ever shown
to an auditor, or relied on in a DSR response, the product is asserting something untrue about
personal data.

**The `// Simulated` comment is honest to a developer reading the file and invisible to everyone
else.** Scaffolding that returns a plausible number is the most dangerous kind: it looks like it
works.

**Minimum correct behaviour:** return `0` and mark the execution unsuccessful (or introduce an
explicit `NotImplemented` outcome), so the absence is visible rather than papered over. Deciding what
`LoginHistory` retention should actually delete is a separate, larger question — Identity has no
`LoginHistory` table; the nearest data is `AuditLog` rows with login event types, which the
`AuditLogs` category arguably already owns.

---

## F-3 — The audit-archive purge has no caller

`IAuditLogRepository.PurgeExpiredArchivesAsync` (`:109`) is declared and implemented
(`AuditLogRepository.cs:289`). **Those are its only two occurrences in `src/`.** Nothing calls it.

`ArchiveOldRecordsAsync` moves records to a cold tier; nothing ever purges the cold tier. Combined
with F-1, a seeded `AuditLogs` retention policy is decorative.

---

## F-4 — Field-level security does not apply to any response that is not JSON

`FieldProjectionMiddleware.cs:86` gates the entire projection on:

```csharp
context.Response.ContentType?.Contains("application/json") == true
```

**Every file response in the product therefore bypasses field-level security** — every existing
XLSX/CSV/PDF export, and every download. A caller whose role restricts a field still receives that
field in a spreadsheet.

This is not a hypothetical for the current wave: row 6.4 is a definition export, and row 6.4's *value*
export is exactly the path this would expose. **Any exporter must therefore apply
`ICustomFieldRestrictionResolver` itself**, in-handler, rather than relying on the middleware. That
requirement is now part of 6.4's design rather than an afterthought.

Whether the middleware should be widened is a Core decision with product-wide blast radius, and is
not adopted here.

---

## F-5 — CustomFields participates in no DSR flow. Erasure misses custom-field values entirely.

`IUserDataProvider` and `IUserDataAnonymizer` are registered by exactly two modules:

- `Compliance.Infrastructure/DependencyInjection.cs:87-88`
- `Identity.Infrastructure/DependencyInjection.cs:326-328`

**CustomFields registers neither.** Grep for either interface across
`src/Modules/CustomFields/` returns nothing.

`DsrExecutionJob` fans out over the registered providers, so:

- a **data-subject access request** returns nothing from custom fields, and
- an **erasure request** leaves every `EntityFieldValue` and `CustomFieldValue` row about that person
  intact.

**Why this is the P0-adjacent one.** A custom field holds whatever a tenant chooses to put in it.
This product's own value-type work has shipped `LongText` and a `Sensitivity` classification
specifically because tenants store free-text notes; the entity types include `party.person` and
`staff`. In a youth-sports product that means an erasure request for a minor can complete
successfully while their medical notes remain in the database, and the DSR machinery reports success.

It is **not** an access-control bypass — no caller sees data they are not entitled to — which is why
it is classified P1 rather than P0. It is a correctness failure in a legal obligation, and it exists
today, independent of anything in Wave 6.

**Fix shape (additive, low risk):** register a CustomFields `IUserDataProvider` +
`IUserDataAnonymizer` pair. `DsrModuleExecution` is keyed by module name, so the fan-out is
idempotent per module and adding a participant needs no change to the orchestrator.

---

## Why this changes the P-9 argument, and how

P-9 was framed as *"adding a prior-value store means creating a new copy of personal data."* That
framing is incomplete in a way that matters.

**A plaintext value history already exists, accidentally, and is worse than the store being
proposed.** `AuditableEntityInterceptor` audits every entity implementing `IAuditable`, and all three
CustomFields value tables do. So every write to a custom-field value already serializes the old and
new values into `AuditLog.OldValues` / `NewValues`. That history:

- has **no retention enforcement** (F-1, F-3),
- is **not reached by erasure** (F-5, and no anonymizer touches `AuditLog` payloads),
- lives in **Identity's database**, outside the owning module, and
- is **already unbounded in time**.

So the honest framing of P-9 is not *"introduce a value history"* but *"replace an accidental,
permanent, unpurgeable one with a bounded, purgeable, super-admin-only one"* — and it raises a
companion question: **should the interceptor stop writing value-bearing payloads at all?**

An exclusion for the three value-bearing entity types would shrink the existing exposure immediately
and is independent of whether P-9 ever ships. It is a Core change and is not adopted here.

**The approved P-9 shape is unaffected and remains correct** — short window, SuperAdmin-only, no read
endpoint, rollback consumes it in-process. Two additions follow from the above:

1. The new entity type must go into `FieldHistoryClassifier.ValueBearingEntityTypes` and stay out of
   `AllowedEntityTypes`, so the already-pinned test keeps the definition-history page from becoming a
   value export.
2. **P-9 should not ship without F-5's fix.** Adding a purgeable copy while the live rows remain
   un-erasable closes nothing; shipping both together closes a pre-existing gap and is the stronger
   justification for the store existing at all.
