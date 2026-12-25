# SCRIPE Internal Tenant RBAC Matrix (`SCRIPE` / `scripe-internal`)

> **Authoritative Workbook:** [`SCRIPE_Internal_Tenant_RBAC_Matrix.xlsx`](./SCRIPE_Internal_Tenant_RBAC_Matrix.xlsx) (`9` styled tabs with live `COUNTIF`/`COUNTIFS`/`SUM` integrity formulas, frozen panes, filters, and color coding).  
> **Security Policy:** Strictly scoped to the `SCRIPE` Internal Tenant (`TenantKind.Internal`, `EditionScope.Internal`, `scripe-internal`, `Identity.Require2FA = false`). Contains **0 `PlatformOnly` permissions**, **0 disabled-module (`Plugins`/`Marketplace`) permissions**, and **0 passwords or secrets**.

## 1. Matrix Invariants
- **Active Tenant Pool:** `389` permissions (`366` across `16` active operational modules + `23` Tier-2 self-service `Entitlements` permissions).
- **Strict Exclusions:** `69` `PlatformOnly` permissions blocked; `32` deferred permissions (`Marketplace` `18` + `Plugins` `14`) blocked; `all_tenants` scope prohibited on all `16` internal roles.
- **Priority Semantics:** `Role.Priority` uses ascending precedence (`0 = highest` on `T_SCRIPE_SA`, `900 = lowest` baseline on `T_SCRIPE_EMPLOYEE`).
- **FLS Resolution Law:** Across roles granting the same resource, read-capable roles intersect `RestrictedFieldsJson` (`CRM_SALES_REP ∩ CRM_MANAGER = []`); `UserGroupRestriction` overlays (`GRP_SCRIPE_PII_MASKED`) then **union** on top.

## 2. The 16 Internal Tenant Roles (`Priority 0` -> `900`)

| Role Code | Priority | English Name | Active Perms | Max Scope | Landing Target (`Enforced`) | CRM Pipeline / SoD Highlights |
| --- | ---: | --- | ---: | --- | --- | --- |
| `T_SCRIPE_SA` | 0 | Super Admin - SCRIPE | **389** | `hierarchy` | `overview` (`False`) | All / Fallback Override — Cannot hold PlatformOnly; cannot self-delete last protected SA |
| `T_SCRIPE_EXEC_LEAD` | 10 | Executive Leadership & Strategy | **59** | `hierarchy` | `hub` (`False`) | pipe_role:sponsorship_board — No finance.refunds.approve; no admins.delete/impersonate; no compliance_dsr.execute |
| `T_SCRIPE_IT_SEC` | 20 | IT & Identity Security Admin | **133** | `own_tenant` | `workspace:admin` (`True`) | None — Reserves tenants.cascade_delete/delete/create & admins.impersonate for T_SCRIPE_SA/BreakGlass; audit.export separated to DPO; no CRM/Finance writes |
| `T_SCRIPE_COMPLIANCE_DPO` | 30 | Compliance & Data Protection Officer | **56** | `own_tenant` | `workspace:compliance` (`True`) | pipe_role:legal_reviewer — No finance.refunds.approve; no roles.manage_permissions; no CRM pipeline edits |
| `T_SCRIPE_DATA_INT` | 35 | Data Engineering & Integrations Lead | **121** | `own_tenant` | `menu:data-transfer-entities` (`False`) | None — No admins.assign_roles; no roles.manage_permissions; no finance.refunds.approve |
| `T_SCRIPE_CRM_MANAGER` | 40 | SCRIPE Commercial Director | **90** | `hierarchy` | `workspace:crm` (`True`) | pipe_role:commercial_director — No finance.refunds.approve; no admins.assign_roles; no compliance_dsr.execute |
| `T_SCRIPE_FIN_CTRL` | 42 | Finance Controller | **71** | `own_tenant` | `menu:venue-money` (`True`) | pipe_role:finance_gatekeeper — Holds finance.refunds.approve (separated from Staff Accountant); enters /venue/money without requiring venue-dashboard.view |
| `T_SCRIPE_HR_MGR` | 45 | HR & People Operations Manager | **83** | `own_tenant` | `workspace:hrms` (`True`) | None — No finance.refunds.approve; no audit.export; no CRM deal writes |
| `T_SCRIPE_VENUE_OPS` | 50 | Venue Operations Manager | **89** | `own_tenant` | `workspace:venue` (`True`) | pipe_role:venue_ops_lead — No finance.refunds.approve; no roles/security mutations |
| `T_SCRIPE_CRM_SALES_REP` | 60 | Enterprise Account Executive | **50** | `own` | `workspace:crm` (`True`) | pipe_role:deal_desk (submitter) — No stage.override, reopen, crm.settings.manage, crm.pipelines.manage, crm.reports.export |
| `T_SCRIPE_FIN_ACCT` | 65 | Staff Accountant | **25** | `own_tenant` | `menu:venue-payments` (`True`) | None — SoD: STRICTLY EXCLUDES finance.refunds.approve & catalog-pricing.override-price.manage |
| `T_SCRIPE_HR_COORD` | 75 | HR Coordinator | **41** | `own_tenant` | `workspace:hrms` (`True`) | None — Read-only employment-records; no HRMS deletes; no admins/roles writes |
| `T_SCRIPE_VENUE_COORD` | 78 | Venue Arena Coordinator | **40** | `own` | `workspace:venue` (`True`) | None — SoD: EXCLUDES venue.scope.override, facilities.create/update/delete & *.delete |
| `T_SCRIPE_CRM_SDR` | 80 | Sales Development Representative | **37** | `own` | `menu:crm-leads` (`True`) | None — Top-of-funnel leads/contacts/activities only; read-only opportunities; no import/export |
| `T_SCRIPE_AUDITOR` | 85 | Internal Read-Only Auditor | **113** | `own_tenant` | `menu:audit` (`True`) | None — ZERO create/update/delete/export/execute/approve/manage/impersonate permissions |
| `T_SCRIPE_EMPLOYEE` | 900 | Internal Employee Baseline | **15** | `own` | `hub` (`False`) | None — Assigned automatically to new internal staff; minimal self-service baseline |

## 3. The 10 Internal Tenant UserGroups

| Group Code | Name (EN) | Category | Primary Role Grant | FLS Overlay | Operational Purpose |
| --- | --- | --- | --- | --- | --- |
| `GRP_SCRIPE_EXEC` | SCRIPE Executive Steering | Departmental | `T_SCRIPE_EXEC_LEAD` | No | Cross-workspace strategic governance & sponsorship board oversight |
| `GRP_SCRIPE_IT_SEC` | SCRIPE Platform & Identity Security | Departmental | `T_SCRIPE_IT_SEC` | No | Identity, SSO, OAuth, API keys, webhooks & security console |
| `GRP_SCRIPE_COMPLIANCE` | SCRIPE Privacy, Legal & DPO | Departmental | `T_SCRIPE_COMPLIANCE_DPO` | No | PDPL/GDPR DSR execution, consent management, audit exports |
| `GRP_SCRIPE_DATA_INT` | SCRIPE Data Engineering & Integrations | Departmental | `T_SCRIPE_DATA_INT` | No | Data Exchange Studio multi-sheet DAG migrations & CustomFields |
| `GRP_SCRIPE_SALES` | SCRIPE Commercial Revenue Team | Departmental (Preserved) | `T_SCRIPE_CRM_SALES_REP` | No | Preserved seeded sales team managing EGP B2B pipelines |
| `GRP_SCRIPE_DEMO` | SCRIPE Solutions & Demo Arena Ops | Departmental (Preserved) | `T_SCRIPE_VENUE_COORD` | No | Preserved seeded demo arena operators running live club showcases |
| `GRP_SCRIPE_HR` | SCRIPE People & HR Operations | Departmental | `T_SCRIPE_HR_COORD` | No | Staff onboarding, competencies, organization structure & tasks |
| `GRP_SCRIPE_FINANCE` | SCRIPE Finance & Billing Operations | Departmental | `T_SCRIPE_FIN_ACCT` | No | Receivables, payments, pricing catalog & Tier-2 subscription gateways |
| `GRP_SCRIPE_AUDIT_READ` | SCRIPE Internal Audit & Assurance | Departmental | `T_SCRIPE_AUDITOR` | No | Independent read-only assurance across Audit, Compliance & Ops |
| `GRP_SCRIPE_PII_MASKED` | SCRIPE PII & Commercial Masking Overlay | Cross-Cutting Security Overlay | `None (Restriction Cap Only)` | Yes (5 dotted resources) | Additive security cap unioned on top of any role combination via UserGroupRestriction |

## 4. Multi-Role, SoD & Delegation Verification Summary

| Scenario ID | Combination | Expected FLS & SoD Outcome | Winning Landing Target |
| --- | --- | --- | --- |
| `MR-01: CRM + HR Cross-Functional` | T_SCRIPE_CRM_SALES_REP (60) + T_SCRIPE_HR_COORD (75) | Union of CRM AE + HR Coordinator perms; retains SoD blocks (no stage.override, no employment-records.delete, no refunds.approve) / crm.opportunities -> [estimatedAmount, closeNotes, approvalEvidenceRef]; employment-records -> [startDate, endDate, employmentType] | `workspace:crm (Priority 60 beats 75)` |
| `MR-02: CRM + Finance (SoD Safe)` | T_SCRIPE_CRM_MANAGER (40) + T_SCRIPE_FIN_ACCT (65) | Gains CRM Director + Staff Accountant perms; strictly EXCLUDES finance.refunds.approve (remains exclusively with FIN_CTRL 42) / crm.opportunities -> [] (unrestricted); finance.payments -> [externalReference, reason] | `workspace:crm (Priority 40 beats 65)` |
| `MR-03: Manager + Employee Baseline` | T_SCRIPE_CRM_MANAGER (40) + T_SCRIPE_EMPLOYEE (900) | Union of CRM Director + Employee self-service; Priority 40 < 900 so Manager wins / crm.opportunities -> [] (EMPLOYEE does not hold crm.opportunities so cannot dilute; even Sales Rep + Manager yields [] via intersection!) | `workspace:crm (Priority 40 beats 900 'hub')` |
| `MR-04: Rep + Manager FLS Intersection` | T_SCRIPE_CRM_SALES_REP (60) + T_SCRIPE_CRM_MANAGER (40) | CRM Manager unrestricted grants intersect Rep's FLS set on crm.opportunities -> [] (read-capable action intersection) / crm.opportunities -> [] (unrestricted for dual-role holder; Rep-only keeps FLS) | `workspace:crm (Priority 40 beats 60)` |
| `MR-05: Restricted Overlay + Operational` | T_SCRIPE_CRM_MANAGER (40) + GRP_SCRIPE_PII_MASKED | All CRM Manager permissions intact, EXCEPT PII/commercial fields force-masked by UserGroupRestriction union / crm.opportunities -> [estimatedAmount, directCreateRationale, closeNotes, approvalEvidenceRef]; admins/parties/finance.payments/employment-records capped | `workspace:crm` |
| `MR-06: Read-Only + Write-Only Role FLS` | Role A (crm.opportunities.read FLS=[estimatedAmount]) + Role B (crm.opportunities.update, FLS=[]) | Has both read and update permissions / Read-action preference prevents Role B (write-only) from clearing Role A's read FLS -> estimatedAmount stays restricted! | `workspace:crm` |
| `MR-07: Standing Membership Cross-Tenant` | Home Tenant A (CRM=false) -> Target Tenant B (CRM=true) | TenantContextMiddleware validates target membership before UseAuthorization / Target Tenant B Role + Target Tenant B UserGroupRestrictions enforced via TenantContextRequestItemKeys.EffectiveRestrictedFields | `Target Tenant B Policy` |
| `MR-08: Dynamic Feature Toggle` | Any SCRIPE Role when CRM.Enabled toggled false -> true | Immediate 403 via live IFeatureChecker even with unexpired JWT; RolePermission rows preserved in DB -> instant restore on true / All custom RolePermission ScopeOverride & RestrictedFieldsJson preserved untouched | `Falls back to /hub if target workspace disabled` |
