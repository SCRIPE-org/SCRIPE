# Entitlements Platform Sales Migration and Rollback Review

**Readiness: NOT READY FOR MIGRATION OR CUTOVER.** This is an evidence inventory and safety plan; no data query, migration, write, delete, shadow read or cutover was run.

## Current source inventory

`PlatformLead` is a platform sales inquiry, not tenant CRM data (`SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformLead.cs:7-22`). Its fields include organization/contact snapshots, email/phone, EditionKey, message, lifecycle/source, RequestedAt/ConvertedAt, encrypted ConvertedToTenantId, assignee, notes, discovery attributes and ParentLeadId (`:29-127`). `EntitlementsDbContext.cs:51-53` exposes `PlatformLeads`, `LeadActivities`, and `LeadCommunicationLogs`.

Activity carries lead event types, status transitions and actor snapshots; communication logs preserve authored body, sender/recipient, status, failure details and template (`CRM_P0_DECISION_PACKAGE_RC2.md:155-161,188-189`; source entities under `Entitlements.Domain/Entities/`). Migration scope must preserve these records or a governed immutable reference/archive, with retention and access policy. It must also inventory custom fields and their values, IDs, encrypted tenant references, assigned admin references, EditionKey/edition status, duplicate/parent chains and orphan records.

## Routes and behavior

- `LeadsController` route is `/api/v{version}/leads` (`SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs:46`). It contains public create and admin lifecycle endpoints; verify authorization attributes per action when migration scope is revisited.
- `DELETE /{id}` calls `UpdateLeadStatusByEncryptedIdCommand` with `LeadStatus.Closed` and “Deleted by admin.” (`:314-325`). A separate `POST /{id}/close` exists (`:415-432`). `Closed` is therefore not equivalent to hard deletion and should not silently map to CRM Lost.
- Public `POST .../contact-sales` is anonymous (`SCRIPE-Backend/src/Host/API/Controllers/Auth/SelfServiceSignupController.cs:423-432`) and uses the `SubmitContactSalesLead` command (`Entitlements.Application/Commands/Leads/SubmitContactSalesLead/`). It remains a legacy writer until a signed, tested single-writer cutover. Search current website/frontend consumers before routing changes; the current frontend includes an Entitlements leads UI (`SCRIPE-Frontend/src/modules/billing/entitlements/leads/` and workspace route).
- `ConvertLeadToTenantCommandHandler` calls provisioner before saving lead status (`:106-191`). It explicitly logs “SAGA PARTIAL FAILURE” and says manual reconciliation is required if tenant creation succeeded but lead update failed. This is an observed partial-commit path; it does not prove duplicate provisioning has occurred. Do not assert atomicity.

## Required data preflight

Before any migration is proposed for execution, run an approved **read-only** profile against a production-equivalent snapshot and record:

1. Counts by legacy status/source, age, tenant-conversion reference presence and activity/communication counts.
2. `Converted` with null ref; non-null refs that fail decryption; successfully decrypted refs absent from authoritative Control Plane; multiple leads mapping to one tenant; and replay attempts.
3. `Closed` rows with DELETE marker/reason, other close reasons and historical notes. Preserve exact old lifecycle value; do not turn it into Lost without owner mapping.
4. Duplicate email/company candidates, ParentLead chains/cycles, missing activities, orphan communication records, invalid UTC values and custom-field rows keyed to legacy IDs.
5. Orphan/invalid AssignedToAdminId and EditionKey references and whether audit/communications contain personal or sensitive content subject to retention/FLS.

No source document’s asserted profile/counts replace this live-data preflight.

## Safe expand/contract outline

1. Freeze legacy field/route contract and document owning teams; keep legacy as sole writer.
2. Create CRM schema and `LegacyOrigin` mapping with unique `(SourceSystem, SourceEntityId)`, checksum and row disposition. Do not auto-provision or infer converted tenant from status alone.
3. Dry-run on a disposable copy; preserve original IDs, status/source/timestamps, notes, activity order/actors, communication status/content under approved retention policy, parent links and encrypted tenant ref reconciliation results.
4. Compare counts and checksums; quarantine anomalies. Require explicit disposition for every source row.
5. Shadow-read only after security and data parity tests; keep legacy as sole writer during reconciliation.
6. Cut over each ingress/admin surface under a feature flag after one canonical writer is proven. Make ingestion idempotent. Ensure duplicate public submissions and in-flight conversions resolve to the same durable operation.
7. Keep old routes/data read-only through an owner-approved rollback window. Roll back routing/writer ownership as one controlled release; never dual-write independent canonical records.
8. Retire legacy storage/routes only after signed reconciliation, retained audit/communications access, rollback expiry and owner approval.

## Rollback and conversion reconciliation

Provisioning and CRM/legacy status are separate stores. Use durable correlation and idempotent Control Plane handoff; if provisioning succeeded but local status did not, a reconciler should locate the existing tenant by the operation/source key, verify tenant ownership and update the reference/status without creating a second tenant. If the outcome cannot be proven, quarantine for operator review. Preserve the original encrypted reference and reconciliation evidence; never infer or repair based on company/email match alone.

## Gate

Migration is blocked pending signed D1–D6, C1, target schema and source mapping, PII/FLS and retention approval, disposable-database replay/rollback evidence, live-data read-only profile, a single-writer cutover plan and explicit Platform Sales owner approval. No migration or data deletion is authorized by this plan.
