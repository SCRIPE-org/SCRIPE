# Party Architectural Design Record / ERD / Migration Gates — Proposal

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

## 1. Approved boundary vs unapproved schema

APPROVED: Tenant owns canonical Party, exactly one Person/Organization subtype per root, immutable Type, stable PartyId, progressive enrichment, contextual readiness. **The schema and aggregate shape below are engineering proposals**, not founder approved. Existing PartyKernel separate Domain/Application/Infrastructure is retained. Internal tenant SCRIPE HQ uses ordinary Party, not `TenantId=null` platform-owned operational records.

## 2. Logical ERD (TARGET_PROPOSED)

```mermaid
erDiagram
    PARTY ||--o| PARTY_PERSON : "type Person; exactly one required"
    PARTY ||--o| PARTY_ORGANIZATION : "type Organization; exactly one required"
    PARTY ||--o{ PARTY_NAME_VARIANT : "has"
    PARTY ||--o{ PARTY_CONTACT_METHOD : "has"
    PARTY ||--o{ PARTY_IDENTIFIER : "has"
    PARTY ||--o{ PARTY_ADDRESS : "has"
    PARTY ||--o{ PARTY_ROLE : "has"
    PARTY ||--o{ PARTY_SOURCE_LINK : "has"
    PARTY ||--o{ PARTY_RELATIONSHIP : "source"
    PARTY ||--o{ PARTY_RELATIONSHIP : "target"
    PARTY {
      uuid PartyId PK
      uuid TenantId
      string Type
      string DisplayName
      string LifecycleStatus
      timestamp CreatedAtUtc
    }
    PARTY_PERSON {
      uuid PartyId PK_FK
      string FullName
      date DateOfBirth_nullable
    }
    PARTY_ORGANIZATION {
      uuid PartyId PK_FK
      string TradingName
      string LegalName_nullable
    }
    PARTY_NAME_VARIANT { uuid NameId_PK
      uuid PartyId_FK
      string NameKind
      string RawName
    }
    PARTY_CONTACT_METHOD { uuid ContactId_PK
      uuid PartyId_FK
      string Type
      string RawValue
      string NormalizedKey
    }
    PARTY_IDENTIFIER { uuid IdentifierId_PK
      uuid PartyId_FK
      string Type
      string Issuer
      string ProtectedValue
    }
    PARTY_ADDRESS { uuid AddressId_PK
      uuid PartyId_FK
      string CountryCode
      string Purpose
    }
    PARTY_ROLE { uuid PartyRoleId_PK
      uuid PartyId_FK
      string RoleKey
    }
    PARTY_SOURCE_LINK { uuid LinkId_PK
      uuid PartyId_FK
      string SourceSystem
      string SourceKey
    }
    PARTY_RELATIONSHIP { uuid RelationId_PK
      uuid SourcePartyId_FK
      uuid TargetPartyId_FK
      string Kind
    }
```

**Mermaid arrows describe conceptual association and are not cross-module foreign keys.** Existing same-module FK patterns between Party and its own children should be preserved, with explicit tenant consistency validation. Proposed `PartyId` as child's PK is only a possible simplification; existing child GUID `Id` can be retained to avoid unnecessary migration if the unique PartyId constraint is sufficient.

## 3. Atomic create contract (design candidate)

```text
POST /v1/party/people                     [PROPOSED ROUTE]
POST /v1/party/organizations              [PROPOSED ROUTE]
Content: name + optional contacts + source + caller idempotency key
Result: canonical PartyId, Type, DataCompleteness, possible candidate matches
Write: one PartyKernel transaction, root + subtype + supplied contact facts + audit
Never: root-only success, fabricated surname, automated unchecked merge
```

Proposed API names are illustrative. Current routes under `Parties`, `party-people`, etc. stay intact for compatibility while an explicit changeover plan is approved. No new route is claimed to exist.

### Application transaction boundary

```mermaid
sequenceDiagram
 participant UI as Workflow UI
 participant API as API + Validation
 participant P as PartyKernel Application
 participant DB as PartyKernelDbContext
 UI->>API: CreatePerson(name, contacts, idempotencyKey)
 API->>P: Authorized tenant command
 P->>DB: Check source/idempotency and candidate policy
 P->>DB: Stage Party + PartyPerson + Contacts
 P->>DB: Commit in one transaction
 DB-->>P: persisted PartyId
 P-->>API: PartyId + match warnings
 API-->>UI: Success only after atomic commit
```

- Database-generated and external request idempotency key scopes need explicit decision; avoid key collision across tenants.
- If dedup suggestions are available, caller can choose existing Party **before** create, subject to permissions. Blocking policies are reserved for supported high-confidence verified identifiers, not mere surname/phone similarity.
- A returned success must mean all structurally mandatory rows are present.

## 4. Domain invariants and enforcement layers

| Invariant | Domain/API | Persistence | Cross-module |
|---|---|---|---|
| Immutable Party Type after creation | Domain mutation methods, remove Type from PUT | Guard trigger/approved constraint if practical, data remediation | CRM/Venue only hold PartyId |
| Exactly one typed subtype | Composite create + no orphan legacy update | Same-module transaction plus schema uniqueness and audit validation | No direct child create by Venue |
| Immutable subtype->PartyId | Command guard, disallow reparent | Non-updatable FK enforcement as necessary | Reference stability |
| Tenant-safe children | Check parent tenant explicitly in handler | Composite parent FK where provider-compatible, otherwise proved invariant | Reader tenant and auth check |
| At most one active preferred contact per Party/type/purpose | Central contact policy | Provider-safe indexed/transactional enforcement | Consumer may request preferred contact summary |
| Durable financial history | No auto hard-delete/merge re-point | Retain reference alias/tombstone and snapshots | Finance never uses only mutable live display name |
| Protected national IDs | Only permitted input/query; no raw logs | Encryption + securely designed lookup tokens + key rotation | No national ID in generic picker |
| Prevention of lost concurrent corrections | Change versioning / conditional update | Optimistic concurrency tokens for high-stakes changes | Event replay safe |

## 5. Party identity normalization without changing source value

Persist raw primary names and normalized search representations separately. Normalization transforms are versioned and rebuildable, not the canonical identity. For Arabic, test Alef variants, hamza, ya/aleph-maqsura, diacritics, tatweel, Arabic Indic digits, whitespace; avoid treating every transliteration as equal. For international text preserve script-sensitive legal names. Distinguish normalization from phonetic/fuzzy matching. 

## 6. Snapshot-safe deletion and controlled merge

Before any physical removal of Party records, analyze current `PartyKernelSoftDeleteCleanupJob`; when legal retention applies, preserve immutable snapshots and resolution aliases required by signed financial/booking artifacts. A standard soft-delete should make Party unavailable for new activity without silently erasing evidence needed for historic documents. Merge decision should preserve original source IDs and financial attribution snapshots; copying an old invoice `CustomerPartyId` to a survivor by ad-hoc SQL is **not an acceptable default**. Need explicit team-approved migration and Compliance review.

## 7. Incremental migration, not table destruction

| Wave | Action | Rollback expectation | Gate |
|---|---|---|---|
| P-0 | Run read-only orphan/mismatch/type-change/retention inventory on a safe database copy; source counts/tenant distribution | No changes | Data audit approved |
| P-1 | Add optional new names/contact/search fields and safe indexes, keep legacy write model | Schema rollback or tolerated additive migration | Multi-provider schema tests |
| P-2 | Implement composite-create command + idempotency and return `PartyId` | Feature off -> old code, but stop knowingly unsafe new creation | Atomicity tests + mock failure injection |
| P-3 | Redirect Venue QuickCreate + new CRM creators, update Admin Party UI | Restore feature path + reconcile new records | E2E and tenancy |
| P-4 | Backfill old Party roots and name variants with provenance, queue ambiguous for manual resolution | Full mapping snapshot, no guessed names | 100% accounted unmatched queue |
| P-5 | Make ordinary Type and subtype ParentId mutation impossible; deprecate old write endpoints | API compatibility documented | Explicit negative tests |
| P-6 | Search/readiness/safe soft-delete/controlled duplicate workflows and provider performance indexes | Versioned index rebuild | Security + performance gate |

## 8. Query and permission contract

Other modules should consume narrow interfaces such as `IPartyReader` (existing) and **proposed** `IPartyResolutionReader` / `IPartyContactFactsReader` / `IPartyDataReadinessFactsReader`. The returned facts are permission-scoped; the *consuming domain* owns operational readiness rules. Do not introduce a `PartyKernel -> CRM` compile dependency. Prefer DTO contracts in a core cross-module abstractions assembly only when justified by multiple consumers.

## 9. Migration acceptance suite

- EF migrations apply cleanly from baseline AND fresh start in PostgreSQL, SQL Server, Oracle, without silent downcasting of Unicode, date, FK or filtered unique constraints.
- Root-only creation impossible via public normal workflow; type flipping denied even if malicious direct PUT; child PartyId reparent denied; cross-tenant parent insert rejected.
- Same idempotency key concurrent submissions return one Party and no partial record.
- Existing Venue reservation Party IDs still resolve; retained Finance invoice party snapshots remain auditable.
- Arabic/English name forms rank appropriately without leaking sensitive data; masking authorization evaluated both in lists and by ID.
- Full key rotation and protection tests for any newly introduced searchable tokens, or mark identifiers out of release until proved.
