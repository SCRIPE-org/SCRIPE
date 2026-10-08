# Historical docs.zip Party/CRM Claim Reconciliation — Selected High-Risk Examples

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

`docs.zip` has historical and possibly promotional technical documentation. This sheet is **not** a complete review of every archived document; it verifies selected high-risk claims against inspected source evidence. Prior Phase 0 contains full zip listing and source precedence rules.

| Historical reference | Claim (condensed) | Actual source-grounded finding | Status/action |
|---|---|---|---|
| `technical-docs/10-module-party-kernel/02-polymorphic-model.md` | C# abstract inheritance `PartyPerson : Party`, root aggregate `AddContactPoint()`; route `/api/v1/party-kernel/parties/person` | Current `Party`, `PartyPerson` and `PartyOrganization` are separate concrete entities; creation is separate; controller routes `api/v1/Parties`, `api/v1/party-people`, `api/v1/party-organizations`. | **Conflicting as-built** — archive as conceptual reference; never paste fictional API as live contract. |
| `technical-docs/10-module-party-kernel/04-deduplication-merge.md` | Live phonetic matching, scoring, non-destructive merge, `POST /merge-candidates/{id}/merge` | `MergeCandidate` is a row/status CRUD; no execution in inspected update handler or controller. | **Not implemented in inspected source** — target proposal only after design. |
| `technical-docs/08-module-entitlements/10-crm-leads.md` | Current CRM Leads as built inside Entitlements; 1-click SaaS conversion | `PlatformLead`, activity and conversion handler exist; conversion only provisions tenant; no standalone generic CRM module. | **Partly as-built + narrow SaaS legacy**; don't call complete tenant-agnostic CRM. |
| `technical-docs/08-module-entitlements/10-crm-leads.md` | Contact Sales dedup and workspace collision | Handler actually rejects existing tenant company/slug, and rejects active same company/email | **As-built confirmed, policy needs redesign** for provider selling to existing SaaS customers. |
| Any document claiming Party has an automated survivor merger | Auto-repoint all reservations, payments, history | Finance and Venue contain scalar IDs and no governed complete reference rewrite in inspected Party candidate handler | **Unsafe historical claim** until reference/retention plan and full tests approved. |

## Practical governance resolution

1. Record original paths and exact code links as source evidence.
2. Mark historical document `REFERENCE_UNVERIFIED` (or `SUPERSEDED` where it makes conflicting as-built claims).
3. Extract actual reusable product intent into proposed module specs. No blind deletion of unique business reasoning.
4. Keep public commercial pages and docs in sync with real capabilities; 'automated dedup' must not be sold as fully operational when not observed.
