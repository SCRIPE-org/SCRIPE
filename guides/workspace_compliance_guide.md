# Compliance Workspace

Backend module: `SCRIPE-Backend/src/Modules/Compliance/`. API controllers: `SCRIPE-Backend/src/Host/API/Controllers/Compliance/`. Frontend feature code: `SCRIPE-Frontend/src/modules/admin/compliance/`. Frontend routes: `SCRIPE-Frontend/src/app/(modules)/(workspace-admin)/compliance/**`.

Menu source of truth: `ComplianceMenuProvider.cs` (`SCRIPE-Backend/src/Modules/Compliance/Compliance.Infrastructure/Providers/ComplianceMenuProvider.cs`). It defines its **own** workspace — `Key: "compliance"`, `HomeRoute: "/compliance"` (lines 26-36) — even though the file's own header comment (lines 8-12) still says it shares `WorkspaceKey = "admin"` with Identity/Entitlements. That comment is stale: the code that actually runs registers a distinct `"compliance"` workspace. See "How it actually works" for what this does and doesn't affect.

## What this is

Compliance is SCRIPE's privacy/regulatory operations center — the tooling a Data Protection Officer (DPO) or compliance-minded admin uses to run day-to-day GDPR/CCPA-style obligations. It covers knowing what personal data the platform holds and why (Data Inventory), handling a person's legal right to access, erase, correct, or restrict their data (Data Subject Requests), tracking what someone has and hasn't consented to (Consent Management), and controlling how long data is kept before it's cleaned up (Retention Policies). Regulations defines which legal frameworks and deadlines apply, and the Dashboard/Reports sections summarize the state of all of it for oversight and audits.

## Sections at a glance

| Section | What it's for | Who typically uses it |
|---|---|---|
| Compliance Dashboard | At-a-glance KPIs: open/overdue/pending DSR counts, SLA compliance %, consent opt-in rate, subjects needing re-consent, and which regulations are active | Compliance officer / DPO, checked routinely |
| Compliance Reports | Generate and download point-in-time reports (GDPR overview, DSR summary, consent audit, retention analysis, data inventory export) for a chosen period | Compliance officer / DPO, for audits and regulator/board reporting |
| Data Subject Requests (DSR) | Log, review, approve/reject, and (for erasure) explicitly confirm a subject's Export / Erasure / Rectification / Restriction request | Compliance officer or trained support admin handling subject-rights tickets |
| Consent Management | View and record what a subject has granted or withdrawn consent to, per purpose, plus opt-in analytics | Support/compliance admin acting on a subject's behalf |
| Data Inventory | A hand-maintained register of which personal-data fields exist, in which module, under what legal basis (GDPR Art. 30 Records of Processing Activities) | DPO / legal, with engineering input when new data fields are added |
| Retention Policies | Per-category rules for how long data is kept before it's anonymized or deleted, and the history of when enforcement ran | DPO / engineering, setting the platform's data-minimization posture |
| Regulations | The reference list of regulation profiles (GDPR, CCPA, etc.) — DSR response deadlines, default retention periods, consent purposes and text version | Platform admin / legal — defines the ground rules the other sections operate under |

## How to use it (user guide)

### Compliance Dashboard (`/compliance`)

The landing page. Six KPI tiles — Open DSRs, SLA Compliance %, Overdue DSRs, Consent Opt-in Rate, Pending DSRs, Subjects Requiring Re-consent — computed live from the DSR and consent tables, not canned numbers (`GetComplianceDashboardQueryHandler.cs:20-86`). Below that, a permission-gated row of quick-action shortcuts to the other sections, and a "Regulation Coverage" list showing which regulation profiles are active. There's also an Export action in the UI (behind the `compliance_dashboard.export` permission) — clicking it currently returns "not implemented" (see Known Gaps).

### Compliance Reports (`/compliance/reports`)

Click "Generate Report," pick a type (GDPR Overview, DSR Summary, Consent Audit, Retention Analysis, or Data Inventory Export) and an optional date range. The report record appears immediately in the list — despite the UI text calling it "queued," generation is synchronous (see technical section). Open a report's detail page to download it in CSV, JSON, "XLSX," or "PDF." The product is upfront about the last two: the detail page shows an in-app "MVP Export" notice, and under the hood XLSX is really a tab-separated `.tsv` and PDF is really a plain-text `.txt`, both served with an honest (non-Office/non-Adobe) MIME type rather than a fake one. CSV and JSON are genuine structured exports of the report's metadata (type, regulation, period, generated-at) — none of the formats currently include a full data dump of the underlying DSRs/consents/inventory, just a summary record.

### Data Subject Requests (DSR) (`/compliance/dsr`)

This is where GDPR/CCPA "data subject rights" tickets live — **Export** (give the subject a copy of their data), **Erasure** ("right to be forgotten"), **Rectification** (fix their data), and **Restriction** (stop processing their data without deleting it). Click "Submit DSR" to log one on a subject's behalf: their email, the request type, which regulation it falls under, and optional notes. A request starts as **Pending**; a reviewer opens it and clicks Approve or Reject with a free-text resolution note.

What happens after approval depends on the type — and this is the part worth being precise about, since it's a regulatory feature:

- **Export, Restriction, and Rectification** need nothing further from you. A background job (`DsrExecutionJob`, every 5 minutes) picks up every Approved request automatically.
  - **Export** genuinely pulls real data — an Identity profile (name, email, phone, login history, external logins) and Compliance's own records (the subject's DSR history and consent ledger) — from every module that has wired itself into the export pipeline. Today that's Identity and Compliance itself; see Known Gaps for what that means for data in other modules.
  - **Restriction** genuinely flips an `IsProcessingRestricted` flag on the subject's Identity record.
  - **Rectification** is not automated at all — approving it *is* the entire system action. An admin is expected to go fix the subject's data by hand elsewhere in the product; the DSR record just tracks that this was requested and resolved.
- **Erasure** needs one more explicit step from a reviewer: a red "Confirm Erasure" button that opens a destructive-action dialog where you must type the literal word **CONFIRM** before the button unlocks. This is the last human checkpoint before data is permanently, irreversibly anonymized — there is no undo. Confirming sets a flag; the actual anonymization then waits out a grace period (24 hours normally, or as little as 2 hours if the request is close to its legal deadline) before the same background job overwrites the subject's name/email/phone with an anonymized token — again, today, in Identity and Compliance's own tables only.

The DSR detail page also shows a full status timeline and a per-module execution breakdown (which module ran, how many fields/records it touched, whether it failed). A "Download Export" button appears once an Export request reaches Completed — see Known Gaps for why this is not verified to actually produce a file.

### Consent Management (`/compliance/consent`)

Shows the current consent status per purpose (e.g. marketing emails, analytics) for the signed-in subject, with Grant/Withdraw buttons. Every action is recorded immediately — there's no save step. A DPO with the analytics permission also gets an "Analytics" tab: total subjects, subjects requiring re-consent, and an opt-in-rate bar per purpose.

### Data Inventory (`/compliance/data-inventory`)

A plain CRUD table: Module, Entity, Field, Data Category, Legal Basis, whether the field is anonymized on erasure, whether it's included in exports, and whether the row is a platform-global reference entry or tenant-specific. Compliance/legal staff add a row by hand for every personal-data field they know the platform stores — this is the GDPR Article 30 "Records of Processing Activities" register. It is not a live scan of anything; see the technical section for exactly how it's populated.

### Retention Policies (`/compliance/retention`)

A card per policy: category (User Profile, Audit Logs, Login History, Invoices, Subscriptions, Consent Records, Session Data, Analytics Data), how many days to retain, and what happens at expiry (Anonymize or Delete). Creating or editing a policy is bounded by a platform guardrail — by default you can't set fewer than 30 or more than 2,555 (7 years) retention days. A nightly job enforces active policies; the "executions" history (visible via the API, `GET /compliance/retention/executions`) records what actually ran.

### Regulations (`/compliance/regulations`)

The reference list of supported regulation profiles — code (GDPR, CCPA, PDPA…), jurisdiction, legal DSR response deadline in days, default retention periods (JSON), reference URL, and the current consent-text version. This is platform-level reference data, not tenant-owned: the frontend only lets a *platform* admin (no tenant context) create or edit a regulation; a tenant-scoped admin can view the list and pick a regulation elsewhere (DSR submission, retention policy) but can't add new ones. This is also where "consent purposes" (the specific things a subject can consent to, e.g. `marketing_email`) are attached to a regulation.

## How it actually works (technical)

### DSR lifecycle end to end

**Statuses** (`Compliance.Domain/Enums/ComplianceEnums.cs:35-45`): `Pending → InReview → Approved → Processing → PartiallyCompleted | Completed`, with `Rejected`/`Cancelled` as terminal off-ramps. **Request types** (`ComplianceEnums.cs:24-30`): `Export`, `Erasure`, `Rectification`, `Restriction`.

1. **Submit** — `SubmitDsrCommandHandler.cs:22-77`. Checks the tenant's `Compliance.Dsr.MaxActivePerTenant` quota, resolves the regulation by code, computes `Deadline = UtcNow + RegulationProfile.DsrDeadlineDays`, and inserts the `DataSubjectRequest` row with `Status = Pending` plus a `DsrStatusHistory` row. Two HTTP entry points: `POST /api/v1/compliance/dsr` (admin submits on behalf of a subject, `compliance_dsr.create`, `ComplianceDsrController.cs:48-72`) and `POST /api/v1/compliance/dsr/me` (self-service, no explicit permission check beyond auth, `ComplianceDsrController.cs:74-102`).

2. **Review** — `POST /{id}/review`, `compliance_dsr.review` (`ComplianceDsrController.cs:118-132` → `ReviewDsrCommandHandler.cs`). Only legal from `Pending`/`InReview` (line 29). On approval of an **Erasure** request, it computes the grace period and stores it on `ErasureExecuteAfter` (lines 36-43): `< 48h` to deadline → 2h grace, otherwise 24h. Status becomes `Approved` or `Rejected`; a new `DsrStatusHistory` row is appended (append-only audit trail, `DsrStatusHistory.cs`).

3. **Execute** — there is no `ExecuteDsrCommand` an admin calls directly. "Execute" is entirely a background job, `DsrExecutionJob` (`Compliance.Infrastructure/BackgroundJobs/DsrExecutionJob.cs`), cron `*/5 * * * *` (every 5 minutes, lines 26-27). Each run:
   - Fetches DSRs via `GetApprovedForExecutionAsync(batchSize: 50)` — **`Status == Approved` only**, tenant-filter bypassed via `IgnoreQueryFilters()` because the job has no `HttpContext`/tenant to filter by (`ComplianceDomainRepositories.cs:138-151`).
   - Immediately flips the row to `Status = Processing` (line 37), then dispatches by `RequestType` (lines 41-48): `Export → ExecuteExportAsync`, `Erasure → ExecuteErasureAsync`, `Restriction → ExecuteRestrictionAsync(unrestrict: false)`, `Rectification →` no-op, treated as always successful.
   - After the switch, **unconditionally** sets `Status = allCompleted ? Completed : PartiallyCompleted` (line 50) and records one more `DsrStatusHistory` row.
   - `ExecuteExportAsync` (lines 73-115) calls every registered `IUserDataProvider.ExportUserDataAsync(...)`, merges the sections into an in-memory `exportData` dictionary — then **that dictionary is never persisted anywhere.** On success it just sets `dsr.ExportFileUrl = "/api/v1/compliance/dsr/{id}/export.json"` (lines 109-111, the method's own comment calls this "Simulated merge and file storage") and `ExportGeneratedAt = UtcNow`.
   - `ExecuteErasureAsync` (lines 117-158) is gated on `dsr.ErasureConfirmed` and the grace period (lines 120-121: `if (!dsr.ErasureConfirmed) return false;` / `if (ErasureExecuteAfter > UtcNow) return false;`). If either isn't satisfied yet, the method returns `false` for the whole DSR — see "known gap" below for what that does to the status.
   - `ExecuteRestrictionAsync` (lines 160-180) calls every `IUserDataRestrictor.RestrictUserDataAsync(...)`.

4. **Confirm Erasure (the "nuclear gate")** — `POST /{id}/confirm-erasure`, permission `compliance_dsr.execute` (`ComplianceDsrController.cs:134-147`). The controller's own XML doc comment (line 134) says *"confirm erasure with password + email code verification,"* but `ConfirmErasureCommandHandler.cs:18-38` does no such thing — it only checks `RequestType == Erasure` and `Status == Approved`, then sets `ErasureConfirmed = true`. The real "nuclear gate" lives entirely in the frontend: `DsrDetailView.tsx:205-233` renders a `ConfirmationDialog` whose confirm button stays disabled until the admin types the literal, deliberately-untranslated string `CONFIRM` (`erasureInput !== "CONFIRM"`, line 221). `canConfirmErasure`/`canDownloadExport` are also frontend-only computed getters (`DataSubjectRequest.ts:173-179`): `requestType === "Erasure" && status === "Approved" && !erasureConfirmed`, and `requestType === "Export" && status === "Completed" && !!exportFileUrl`, respectively — the backend response carries no such flags.

5. **Download** — `GET /{id}/download`, `compliance_dsr.view` (`ComplianceDsrController.cs:149-162`). It 404s if `ExportFileUrl` is empty, otherwise does `return Redirect(dsr.Value.ExportFileUrl)` — i.e. a 302 to `/api/v1/compliance/dsr/{id}/export.json`, a path with no matching route anywhere in the API (confirmed: no controller action maps to `export.json`). The frontend expects a binary body (`downloadExport: () => api.getBlob(DSR_ENDPOINTS.DSR_DOWNLOAD(id))`, `DsrService.ts:55-57`), not a redirect to a dead URL.

6. **Cancel** — `POST /{id}/cancel`, `compliance_dsr.cancel` (`CancelDsrCommandHandler.cs`). Only from `Pending`/`InReview`/`Approved`.

7. **Escalation** (separate job, real) — `DsrEscalationJob` (`BackgroundJobs/DsrEscalationJob.cs`), daily 08:00 UTC (line 27). Scans `Pending`/`InReview` DSRs and, at 50% / 75% / 90% of elapsed SLA time, appends an idempotent audit note to `DsrStatusHistory` and dispatches a `compliance.dsr_sla_escalated` webhook (lines 45-71, 108-121) — each tier fires once, tracked by scanning existing notes for a `[SLA-ESCALATION-{tier}]` marker (lines 124-132).

**Who actually gets touched by export/erasure/restriction.** The fan-out interfaces are `IUserDataProvider`, `IUserDataAnonymizer`, `IUserDataRestrictor` (`Core.Application.Abstractions.Compliance`). A repo-wide search for implementations turns up exactly two modules: **Identity** (`IdentityUserDataProvider.cs`, `IdentityUserDataAnonymizer.cs`, `IdentityUserDataRestrictor.cs` — real `ExecuteUpdateAsync` writes against Admin/User `FirstName`/`LastName`/`Email`/`PhoneNumber`, refresh-token IPs, and an `IsProcessingRestricted` flag) and **Compliance itself** (`ComplianceUserDataProvider.cs`, `ComplianceUserDataAnonymizer.cs` — the subject's own DSR history and consent ledger). No other module (Communication, Media, Integrations, Analytics, Venue, HRMS, Party Kernel, Custom Fields, Marketplace, Billing/Entitlements, …) implements any of the three interfaces.

### Data Inventory population

Not auto-discovered. `DataInventoryItem.cs:8`'s own doc comment claims it's *"kept current by the DataInventoryJob"* — there is no such job anywhere in the codebase (a repo-wide search for `DataInventoryJob` returns only that one comment). In reality:
- On first run, `DataInventorySeeder.EnsureAsync` (`Persistence/Seeding/DataInventorySeeder.cs:12-26`) inserts exactly 5 hardcoded rows *if the table is empty* (4 Identity `User` fields, 1 `Billing.Invoice` field) and never runs again once any row exists.
- Beyond that, every row is created, edited, or deleted by hand through the CRUD screen — `CreateDataInventoryCommandHandler.cs:14-35`, `UpdateDataInventoryCommandHandler.cs`, `DeleteDataInventoryCommandHandler.cs`, exposed at `ComplianceDataInventoryController.cs` (`compliance_data_inventory.manage`). There is no reflection over EF models, no DB schema introspection, and no link back to real entity metadata — a `DataInventoryItem` row is just a description an admin typed in.

### Retention and consent-expiry enforcement

`RetentionEnforcementJob` (nightly, `0 2 * * *`) calls `policyRepo.GetDueForEvaluationAsync` and, for each due policy, calls `IUserDataAnonymizer.EnforceRetentionPolicyAsync(...)` on the same two implementations as above (Identity, Compliance) — so it's real, but scoped the same way DSR erasure is. `ConsentExpiryJob` (weekly, `0 3 * * 0`) walks active regulations and flags `ConsentSnapshot.RequiresReConsent = true` wherever a subject's recorded `ConsentVersion` doesn't match the regulation's current `CurrentConsentVersion`.

### Consent recording

`RecordConsentCommandHandler.cs:20-71` is append-only by design: every grant/withdraw inserts a new `ConsentRecord` row (the permanent ledger) and upserts a `ConsentSnapshot` row (fast "current state" lookup), then publishes a `ConsentGrantedEvent`/`ConsentWithdrawnEvent` domain event other modules (webhooks, notifications) can react to.

### Routing note (the thing flagged for verification this session)

Confirmed: the backend `ComplianceMenuProvider` registers `Route` values `/compliance`, `/compliance/reports`, `/compliance/dsr`, `/compliance/consent`, `/compliance/data-inventory`, `/compliance/retention`, `/compliance/regulations` — and the frontend has a `page.tsx` at exactly each of those paths under `SCRIPE-Frontend/src/app/(modules)/(workspace-admin)/compliance/**`. The URLs match 1:1. What's notable is *where* those files physically sit: unlike newer workspaces (Venue, HRMS, Media, Party Kernel, Marketplace, Plugins, Custom Fields), which each got a dedicated `(workspace-<name>)` route-group folder, Compliance's pages still live inside the shared `(workspace-admin)` group — same as the stale-comment situation on the backend menu provider. Since Next.js strips parenthesized route-group segments from the served URL, this has no effect on the actual paths users hit; it's a source-tree organization/ownership signal only (matching the frontend feature code also sitting under `src/modules/admin/compliance/` rather than a top-level `src/modules/compliance/`).

## How to test it

- [ ] Submit an Export DSR (`/compliance/dsr` → Submit DSR), confirm it appears with status **Pending**.
- [ ] Approve it, confirm status becomes **Approved** and the timeline shows a new history entry; wait up to 5 minutes for the background job and confirm it reaches **Completed** with a per-module execution breakdown showing "Identity" and "Compliance."
- [ ] Click **Download Export** on that completed request and check whether it actually returns a file or fails — this exercises the export-file gap described above.
- [ ] Submit an Erasure DSR, approve it, and try **Confirm Erasure** (type `CONFIRM`) within the first few minutes after approval — see whether it succeeds.
- [ ] Submit a second Erasure DSR, approve it, but deliberately wait more than 5 minutes *without* confirming — check whether status silently becomes **PartiallyCompleted**, and if so, whether Confirm Erasure still works afterward (it's expected to fail with "DSR must be approved before confirming erasure" once status has moved off `Approved`).
- [ ] Cancel a Pending DSR and confirm it can no longer be approved/rejected.
- [ ] On `/compliance/consent`, grant then withdraw a purpose for yourself; refresh and confirm the status and "last updated" timestamp change, and that the Analytics tab's opt-in percentage moves.
- [ ] On `/compliance/data-inventory`, add a manual entry for a module/field that isn't already listed; confirm it persists and that nothing elsewhere auto-populates entries for you.
- [ ] On `/compliance/retention`, try creating a policy with fewer retention days than the platform minimum (30) and confirm the guardrail rejects it.
- [ ] On `/compliance/reports`, generate a report, open its detail page, and download all four formats — confirm CSV/JSON look like structured data while the "XLSX" and "PDF" files open as plain tab-separated/plain text (matches the in-app MVP notice).

## Known gaps / things that don't fully work yet

This is a compliance-sensitive area, so worth being direct about what's real automation versus a workflow shell:

- **DSR export files are not actually downloadable.** `DsrExecutionJob.ExecuteExportAsync` assembles the export data in memory and then discards it — it never writes to any storage. The `ExportFileUrl` it saves (`/api/v1/compliance/dsr/{id}/export.json`) points at a path with no matching controller action, and the download endpoint just 302-redirects to it. The frontend expects a downloadable blob. Until this is wired to real file storage, an Export DSR completes and *looks* successful in the UI, but there is nothing to actually hand the data subject.
- **DSR execution effectively gets one attempt, not the retries the code implies.** `GetApprovedForExecutionAsync` only ever selects `Status == Approved` rows, but `DsrExecutionJob` unconditionally moves every DSR it touches to `Completed` or `PartiallyCompleted` after a single run (`DsrExecutionJob.cs:50`) — so a DSR that isn't 100% successful on its first pass exits `Approved` and is never selected again. This is most visible on **Erasure**: `ExecuteErasureAsync` returns `false` whenever `ErasureConfirmed` isn't set yet (`DsrExecutionJob.cs:120-121`), which is the normal state right after approval since confirming is a separate, manual step. In practice this means an Erasure DSR is likely to flip to `PartiallyCompleted` within the first ~5-minute job tick after approval — *before* an admin has realistically had time to open the confirm dialog — after which `ConfirmErasureCommandHandler`'s own `Status == Approved` check will reject the confirmation attempt ("DSR must be approved before confirming erasure"), leaving the request stuck. This is a code-reading finding, not something run live in this session — verify with the "wait 5+ minutes" test above before relying on it operationally. The per-module retry mechanism described in `DsrModuleExecution.cs`'s doc comment ("failed modules are retried on the next run") is real at the module level but unreachable in practice, since the parent DSR leaves `Approved` after one pass.
- **Erasure/export/restriction only reach two modules' data today.** Only Identity and Compliance implement the `IUserDataProvider`/`IUserDataAnonymizer`/`IUserDataRestrictor` fan-out interfaces. A completed Erasure DSR anonymizes a subject's Identity profile and Compliance-owned records, but anything stored by Communication, Media, Integrations, Analytics, Venue, HRMS, Party Kernel, Custom Fields, Marketplace, or Billing/Entitlements is untouched. The "erase everything" promise implied by the feature is narrower than it sounds today.
- **Data Inventory is entirely manual**, despite the entity's own doc comment claiming a `DataInventoryJob` keeps it current (`DataInventoryItem.cs:8`) — no such job exists anywhere in the codebase. It's a one-time 5-row seed plus whatever admins type into the CRUD screen; treat it as a hand-maintained RoPA register, not a live reflection of the schema.
- **Compliance Reports' "XLSX" and "PDF" downloads are honestly-labeled placeholders** — a tab-separated `.tsv` and a plain-text `.txt` respectively, both explicitly commented in the handler as an MVP stand-in for real OpenXML/PDF generation (`DownloadComplianceReportQueryHandler.cs:80-99`, `101-123`). The product discloses this in-app (the report detail page's "MVP Export" alert), which is good practice, but it's worth knowing before promising a regulator a "PDF report."
- **Dashboard export is a stub.** `GET /compliance/dashboard/export` (`compliance_dashboard.export` permission) unconditionally returns HTTP 501 Not Implemented (`ComplianceDashboardController.cs:40-49`).
- **The DSR "nuclear gate" is a typed-literal check, not step-up authentication.** The controller's doc comment describes "password + email code verification," but no such check exists anywhere in the confirm-erasure path — the only gate is the frontend's "type CONFIRM" dialog plus the normal permission/session the admin already has.
- Minor: the Reports **list** page's inline "Download" button never renders, because it depends on the backend's `ComplianceReport.FileUrl` column, which is never assigned by `GenerateComplianceReportCommandHandler` (confirmed: no assignment to `FileUrl` anywhere outside the EF migration). The real, working multi-format download control is one click deeper, on the report's detail page.
- Minor: the Submit-DSR modal's regulation dropdown (`SubmitDsrModal.tsx:23-27`) is a hardcoded `GDPR`/`CCPA`/`PDPA` list, not read from the live Regulations registry — a regulation code added via `/compliance/regulations` won't show up there until someone updates the constant.
- Cosmetic: the backend menu provider's own header comment says Compliance still shares the `"admin"` workspace key, but the code defines its own `"compliance"` workspace; and the frontend page/feature files still live under the shared `(workspace-admin)` / `modules/admin/compliance` tree rather than a dedicated `(workspace-compliance)` group like newer workspaces got. Neither affects the served URLs (see "Routing note" above), but both are signals that Compliance was carved out as its own workspace on the backend without a matching source-tree move on the frontend.
