# Search, Identity Resolution, Duplicate Prevention and Merge — Draft Contract

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

## 1. Search use cases

**Global Party search from permitted tenant scope**, reused by CRM prospect resolution, HRMS staff linking, Venue QuickCreate, Finance payer selection and future Academy guardian flow. `Search` and `Lookup` are not the same as `Merge`: fuzzy similarity alone must never overwrite canonical identity.

| Query shape | Expected behavior | Rank | Confidentiality |
|---|---|---|---|
| Exact internal Party ID | Direct deterministic authorized resolution | Highest | Tenant boundary + permission |
| Exact external source key | Return linked canonical party | Very high | No source identity leakage |
| Normalized authorized verified identifier | Verified type+country+issuer match, gated by privilege | Very high | Mask value; protect blind index |
| Valid international phone | Exact normalized match, may return multiple persons | High candidate | Phone masked as needed |
| Email | Case-aware normalization and exact value or alias | High candidate | Email masked in general lists as appropriate |
| Arabic full name/alias | Token/name normal forms; ranked | Medium | Do not surface protected demographics |
| English name/transliteration | Diacritic/spacing aliases; controlled approximate ranking | Medium | No hidden inferred person merge |
| Organization legal or trading name | Alias + country/registration clues | Medium | Treat similar trading names as candidate only |
| Typo / reordered terms | Fuzzy candidate results with score breakdown | Lower | Rate limits, min-length threshold |

## 2. Tiered search engine decision (provider-neutral core)

**PROPOSED common contract**:

```text
PartySearchRequest(TenantContext, Query, EntityTypes?, MatchMode, Limit, Cursor, AllowedFields)
PartySearchResult(PartyId, Type, DisplayLabel, MaskedContactHint?, MatchKind, ScoreBand, ReasonCodes)
```

The backend resolves scope from authenticated principal/service context, **never trusts TenantId supplied by arbitrary request bodies**, and restricts returned fields based on permissions and business purpose. Search is ranked server-side; consumer UI doesn't aggregate contacts across tenants.

**Tier 0:** normalized exact Party IDs/source keys/phone/email and accessible registered identifiers. **Tier 1:** normalized name prefix/token search. **Tier 2:** fuzzy phonetic/token similarity as explicitly tested, not an unverified checkbox. A cross-provider semantic contract allows PostgreSQL `pg_trgm` or FTS as optimization only if SQL Server/Oracle paths pass equivalent functional and security tests. No mandatory PG-only migration in the primary provider-neutral domain. Search indexes are rebuildable projections derived from source data; record normalization algorithm version.

## 3. Arabic/English search test suite (proposed examples)

| Stored value | Query | Expected | Watchout |
|---|---|---|---|
| `أحمد` | `احمد` | Same normalized prefix | Alef variants |
| `عبد الرحمن` | `عبدالرحمن` | Candidate | Do not erase compound-name distinction blindly |
| `مصطفى` | `مصطفي` | Candidate | Ya vs aleph maqsura |
| `محمد أحمد` | `محمد   احمد` | Candidate | Diacritics, whitespace |
| `علي` | `على` | Candidate subject to score | Could be distinct names |
| `Moustafa` | `Mostafa` | Candidate | Transliterations are not deterministic identity |
| `Mohamed Ali` | `Mohammad Aly` | Candidate | Similarity != truth |
| `010 1234 5678` | `+20 10 1234 5678` | Same normalized valid phone in Egypt | Needs country context |
| `010-123` | `10123` | Invalid/partial candidate guarded by min length | No loose short-number collisions |

## 4. Duplicate prevention tiers

`Tier A` source system + source external key repeated -> idempotent exact identity reuse. `Tier B` same protected, verified, unique-in-scope identifier -> review/hard conflict as approved per jurisdiction and issuer. `Tier C` phone/email/name overlap -> show candidates and ask operator to link, keep or investigate; siblings, shared household/company channels legitimate. `Tier D` only fuzzy name similarity -> nonblocking suggestion. A new public intake may be a distinct inquiry about a different offering even when Party is the same; **CRM Lead duplication is not identical to Party duplication**.

## 5. Merge semantics / responsibility boundaries

**AS_BUILT_CODE:** `MergeCandidate` exists with primary/duplicate/status/score/reason and CRUD; `UpdateMergeCandidateCommandHandler` only changes candidate fields. **No true merge is claimed.** The existing docs.zip fuzzy/merge API descriptions are **REFERENCE_UNVERIFIED**.

**Target proposed:** `Review` → `Approve matching identity` → `Resolve conflicting names/contact facts with provenance` → `Create durable supersession/alias` → `Notify downstream consumers through versioned event` → `Reconcile read models`. Never automatically `UPDATE Finance.Invoice SET PartyId=survivor` or rewrite historical signed booking/invoice identity. Cross-tenant merge is categorically excluded. Consider separation of identifier-level conflict resolution from full identity merge; manual case may be resolved without merge.

## 6. Operations, observability and abuse prevention

- Search and exact ID lookup need auth, audit on sensitive identifier probes, query-level rate limits and minimal masked result cards.
- Log only search *metadata* (type, elapsed, match count) if query contains sensitive values; no raw national IDs in logs.
- Version normalization and matching rules, track precision/recall on a privacy-safe labeled corpus, threshold false-positives before activating automatic suggestions.
- Metrics: median/p95 latency; candidate chosen rate; duplicate ignored/found; false match disputes; volume by tenant; denied cross-tenant probes.
- Ensure background reindex jobs partition by tenant and cannot query across owners silently.

## 7. Acceptance / cutover gates

- Exact phone/email + Arabic/English normalized name search works in all supported providers.
- High-confidence candidate recommendation is explainable and cannot silently merge two real people.
- No lookups return other tenant records or unmasked protected identifiers on normal operator permissions.
- Old Venue QuickCreate and new CRM intake resolve an existing Party when selected; no fallback to creating second root because of an ID mismatch.
- Search remains resilient on concurrent updates and index rebuilds; sensitive lookup rate limits tested.
- True merge is a separately approved capability, not a prerequisite if Party IDs and safe duplicate-suppression contracts are in place for CRM MVP.
