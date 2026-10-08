# Execution quality gates — Party + reusable CRM

This is a test specification, NOT test results. All items fail/not-run until evidence is attached by implementing agents.

## P0 hard stops

- Unauthorized tenant reader never sees other tenant records; cross-tenant entity IDs yield indistinguishable NotFound.
- `TenantId=null` is never used as SCRIPE HQ ownership; HQ is an explicit real tenant. Platform Control Plane remains authoritative for provisioning.
- No `Party.Type` mutation after creation, nor reassignment of Person/Organization subtype to another Party.
- Atomic create either persists complete Party + subtype (+ requested contacts where supported), or persists nothing; retry/replay has specified response.
- Existing party/person/org records survive migrations; no fake first/last parsing and no mass forced legal identifier default values.
- Existing Venue creation caller does not break without coordinated cutover; if known transitional orphan path remains, it is documented with removal ticket and test.
- CRM entities' owner TenantId is always defined and validated; HQ tenant employee cannot provision via tenant permission alone.
- A successful SaaS provision followed by failed CRM status update cannot cause duplicate tenants on retry.
- Existing Entitlements leads/activities/emails/conversions migrate with counts and stable correlation; rollback and cutover are rehearsed.
- Field-level security, PII masking, privacy retention, logging and audit are enforced at Backend (not via hiding UI only).
- No manual DB migration applied to production; migration scripts/reversibility reviewed per target provider.

## Person/Organization matrix

| Case | Expected |
|---|---|
| Person single-name Arabic | Accepted without invented family-name; full text retained |
| Multi-part Arabic/Latin/diacritics | Original value round-trips exactly; normalization separate |
| Organization display vs legal name | Both semantics defined; no silent overwrites |
| Create Person + profile, commit fail | No orphan Party |
| Create Org + profile, commit fail | No orphan Party |
| Concurrent repeated create | Defined no partial state; no crash from unmanaged unique index |
| Update Party.Type after creation | Explicit business conflict/validation result |
| Update subtype.PartyId | Rejected unless approved migration operation |
| Delete Person with invoices/booking history | No historical dangling refs / illicit purge |
| Edit protected tax/ID fields | FLS controls and audit independently verified |
| Caller supplies foreign tenant PartyId | NotFound, never profile linkage |

## Search and identity resolution matrix (later slice)

| Case | Expected |
|---|---|
| `محمد` / `مُحَمَّد`, Arabic letter variants | sensible ranking after selected normalization rules |
| Mixed Arabic/Latin numerals for phone | canonical match with original preserved |
| Local vs +E.164 number | country-aware validated normalization |
| Two family members share phone | candidates, not automatic merge nor global uniqueness failure |
| Government ID, same number in distinct jurisdictions | identity type/country/issuer scoping; role-specific masking |
| Fuzzy typo in name | scored suggestions without leaking inaccessible matches |
| Disallowed PII search field | 403 or safe view; no raw disclosure |
| Merge conflicts | review needed; no automatic destructive overwrite |
| Multiple tenants same contact number | isolation even in search/aggregate counts |

## CRM matrix

| Case | Expected |
|---|---|
| New public Enterprise inquiry | HQ CRM Lead/Inquire only; no early tenant create |
| Existing tenant asks for upgrade | request accepted and linked to existing tenant, not blocked as duplicate |
| Existing company asks for custom ERP | business opportunity, no forced new Tenant |
| Partner/referral lead | routed by configured motion/source with audit trail |
| Lead qualification to opportunity | not duplicated canonical Party records |
| Opportunity won for SaaS | fulfillment intent issued; Won is NOT Provisioned |
| Opportunity won for bespoke service | project/work handoff, zero automatic SaaS provisioning |
| Unauthorized tenant user hits provisioning API | hard backend rejection |
| Same provision request repeated after timeout | single tenant/subscription result; re-entrant state reconciliation |
| Lead source backfill replayed | unchanged counts and correlation; no duplicates |
| Communication history migration | sent/failed status/time/content provenance preserved legally |
| CRM sales permissions on cross-branch records | expected PBAC + scoped sharing |
| Finance invoicing | uses stable Party pointers and retains invoice facts after name/contact edit |
| API UI errors | localized AR/EN, secure response, no exception dump |

## Test evidence gate

- E0 uninspected; E1 file exists; E2 build/lint/typecheck; E3 automated unit/integration; E4 provider/runtime E2E; E5 production. Verified Complete requires at least E3; CRM Release approval requires E4 for critical user journeys.
- Required CI summary: exact SHA + provider versions; `dotnet build SCRIPE-Backend.sln`, scoped + affected tests, full suite where feasible; migration generation/drift/upgrade tests for PostgreSQL, SQL Server, Oracle; frontend `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm test -- --run` (use the repo's actual vitest CLI options), `pnpm build`, Playwright Arabic RTL and English LTR.
- Distinguish test executed / skipped / failed / unavailable; no blanket 100% quality claim without results.
