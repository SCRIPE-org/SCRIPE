# Legacy Entitlements Leads → SCRIPE HQ CRM controlled cutover

## Existing confirmed code risk

- `PlatformLead` has company/contact/email/phone, optional edition, notes, parent lead, assigned admin, status New/Contacted/Qualified/Converted/Closed, and conversion Tenant ID.
- Activities and communication logs are separate immutable histories; not safe to discard them or flatten into one note.
- `SubmitContactSalesLead` currently treats tenant existence as grounds for rejection, which would block an existing subscriber's upsell or custom request.
- `ConvertLeadToTenant` provisions Tenant through `ITenantProvisioner` before saving lead conversion; it explicitly logs **SAGA PARTIAL FAILURE** on failed last persistence. Replays may require reconciliation.

## Required gate: never big-bang with unproven migration

1. Inventoried redacted row counts by state, source, date, parent, user, sent status, conversion link and tenant; test old duplicates and malformed records.
2. Exact field-by-field source→target mapping; mark regulated PII + historical consent status; secure transfer only; no public export.
3. Historical entity ID and outbox event correlation; authoritative mapping tables in owning module as appropriate, no cross-module FK.
4. SCRIPE HQ tenant created explicitly with least privilege; legacy platform sales records must not be interpreted as `TenantId=null` HQ.
5. Idempotent backfill in small bounded batches with checkpoints, dry run, checksum, missing key and duplicate resolution reporting; no double alerts/email sends.
6. Public ingress target respects existing-customer expansion and bespoke requests; anti-spam/throttling remain, but name equality must not reject all customer contact.
7. Controlled dual-read/shadow comparison or brief explicit cutover window; **never** expose two simultaneously authoritative lead workflows to sellers.
8. Provisioning intent and execution statuses persisted; correlation key and replay-safe Control Plane adapter; backfill old converted leads without recreating tenants.
9. Reconciliation after fail/retry/concurrent requests: one fulfillment per authorized intent, no state of Won==Provisioned assumption, incident alert.
10. Rollback safe route switch and reconciliation, historical records preserved; signed signoff and nonproduction rehearsal.

Do not implement until CRM PRD/ownership/stages have a signed micro-ADR. Keep platform subscription billing and internal finance separate.
