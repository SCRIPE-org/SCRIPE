# SCRIPE Founder UAT Handoff — Internal Tenant RBAC, Multi-Role FLS & Admin Onboarding / Emailing

> **Status:** **100% UAT-READY & VERIFIED** (`14/14` live unmocked Playwright E2E acceptance tests passing against `:5035` + `:3000`; `34` PNG screenshots verified; `7` Showcase Archify v3.3 Hub boards built with `0` errors).  
> **Git Baselines (`feat/central-identity-federation`):**
> - **SCRIPE-Backend (`13` commits -> HEAD `e32ae3f78`):** `ba10de98f`..`e32ae3f78bf13a607a6351e904a68893166c66b0`
> - **SCRIPE-Frontend (`10` commits -> HEAD `5c36a85e4`):** `def51bf48`..`5c36a85e4330548815a4f8eed719c83817e6035a` (external `AccountPreferencesView.tsx` untouched)
> **Security Notice:** Per `.agents/rules/uat-readiness-and-seeding.md`, this document contains **zero hardcoded passwords, cryptographic secrets, private keys, or raw JWT tokens**.

---

## 1. Environment URLs, Seeded Tenant & Bootstrap Commands

| Surface | URL | Runtime Notes |
| --- | --- | --- |
| **Web Portal (Next.js 16)** | `http://localhost:3000` | Production-built frontend (`210/210` routes, bilingual EN LTR / AR RTL) |
| **Backend API (.NET 10)** | `http://localhost:5035` | PostgreSQL + Hangfire queues `["critical", "emails", "default"]` + `[DEV EMAIL FALLBACK]` |
| **Docs & Archify v3.3 Hub** | `http://localhost:3002/archify` | `68` catalog entries (`fullstack: 28`, `backend: 22`, `frontend: 18`), incl. all `7` new remediation boards |

- **Designated Internal Tenant:** `Code = "SCRIPE"`, `TenantKind.Internal`, `EditionName = "scripe-internal"` (`389` Active perms, `0` `PlatformOnly` leaks, `0` disabled `Plugins`/`Marketplace` perms, `Identity.Require2FA = false`; commercial tenants remain isolated at `455` perms).
- **Credentials Policy:** Development account credentials are injected strictly via `SCRIPE_TENANT_ADMIN_INITIAL_PASSWORD` / `DevSeedConstants` environment-managed local dev configuration (`appsettings.local.json`), never stored in docs or test source.
- **Exact Idempotent Seeding Commands (run from monorepo root):**
  ```bash
  scripe db seed --dev -m Identity
  scripe db seed --dev -m CRM
  ```
  Both commands were verified twice consecutively on live PostgreSQL with `0` errors, `0` warnings, and `0` duplicate rows (`16` roles, `10` groups, `22` role FLS rows, `5` workspace entry policies, `21` admin accounts, `9` CRM pipelines).

---

## 2. Authoritative Forensic Remediation Summary (Why Earlier Failures Happened & What Changed)

### 2.1 Create-Admin Setup Email & Global Emailing / Communication Pipeline (Slices 6F, 6G, 7A-fix)
- **Root Defects Found:**
  1. `CreateAdminCommandHandler`, `RegisterTenantSelfServiceCommandHandler`, and `SignupCheckoutCompletedEventHandler` dispatched invitation/welcome emails inside detached `_ = Task.Run(...)`, causing `ObjectDisposedException` when the HTTP DI scope disposed before async lookup/rendering ran — silently dropping setup emails and forcing manual Resend clicks.
  2. `AccountSetupService` mutated activation/cooldown counters even when delivery failed, while `SetupAccountView.tsx` wiped its captured `?token=` on Next.js 16 App Router's second `useSearchParams()` render after `history.replaceState`.
  3. `Core` email/template commands flushed `IdentityDbContext` (`IUnitOfWork`) instead of `CommunicationDbContext`, losing `sent_email_logs` and `message_templates`; `MessageTemplateRepository` filtered out platform-global templates (`TenantId == null`); template validators clipped HTML bodies & `designVariables` at `200` chars; `MessageTemplatesController.Update` expected redundant body `Id`; `useEmailComposerViewModel` fanned `To`+`CC`+`BCC` into multiple primary `To` requests.
- **Verified Fixes:** Replaced detached `Task.Run` with active-scope `GetTenantUrlAsync` + Hangfire `IEmailQueue.QueueEmailAsync` (`["critical", "emails", "default"]`), fixed `CommunicationDbContext` persistence (`_logRepo`/`_repo.SaveChangesAsync`), restored `.IgnoreQueryFilters()` global templates + `MessageTemplatesController` `UpdateMessageTemplateRequest` DTO, aligned `[MaxLength]` validator bounds (`Body <= 50,000`, `DesignVariables <= 2,000`), preserved `SetupAccountView` token across `replaceState`, surfaced `Pending Setup` badges & mode-aware Create toasts, deduplicated `To`+`CC`+`BCC` into one API call, and blocked retry/resend of `AccountSetup` / `SenderRole.Auth` tokens (`422`).

### 2.2 Role Creation, Initial Permissions, Sudo Containment & Multi-Role Dotted FLS (Slices 1–6E, 7A-fix)
- **Root Defects Found:** `PermissionAuthorizationHandler` skipped live `IFeatureChecker` checks, `Role.Priority` sorted inverted (`OrderByDescending`), multi-role FLS unioned restrictions instead of intersecting read-capable roles, `.Split('.')[0]` truncated dotted keys (`crm.opportunities` -> `crm`), tenant pickers leaked `PlatformOnly` (`69`) and `all_tenants`, Sudo step-up closed parent dialogs / wiped edits on cancel, `useRoleDetailViewModel` suffered a post-save stale-refetch race, and `TenantGuardianService` query-filtered out Platform Root SA edits on tenant roles.
- **Verified Fixes:** Wired fail-closed `TenantContextMiddleware` -> live `IFeatureChecker` PBAC + post-commit cache eviction, enforced ascending `Priority` (`0 = highest`) + dotted `FieldLevelSecurityMergeHelper` / `PermissionResourceNormalizer`, added `z-sudo-*` (`1070/1075/1080`) + `preventAutoClose` + post-save `dataUpdatedAt` settlement + sticky `SetRestrictionsDialog` footer, gated `CreateRole` initial permissions on `roles.manage_permissions` + Sudo step-up, and enabled `.IgnoreQueryFilters()` in `TenantGuardianService` while preserving `!IsDeleted` & locked/last-SA invariants.

---

## 3. Direct Key Routes & Step-by-Step Founder Test Journeys

### Route Map (`http://localhost:3000`)
- **RBAC & Governance:** `/roles`, `/roles/[id]`, `/user-groups`, `/user-groups/[id]`, `/tenants/[id]`, `/admins`, `/audit`, `/security`, `/data-exchange`, `/account/preferences`
- **Admin Onboarding & Communication:** `/admins`, `/setup-account?token=...&_tenant=SCRIPE`, `/communication/message-composer`, `/communication/templates`, `/communication/templates/new`, `/communication/templates/[id]/edit`
- **Operational Workspaces:** `/overview`, `/hub`, `/crm`, `/crm/leads`, `/crm/opportunities`, `/venue`, `/venue/money`, `/venue/money/payments`, `/hrms/staff-members`, `/hrms/employment-records`, `/compliance`, `/compliance/reports`, `/entitlements/tenant-plans`, `/entitlements/payouts`

### Scenario Walkthroughs to Click & Verify Live
1. **Tenant Super Admin (`seif@scripe.org` / `T_SCRIPE_SA`, Priority `0`):**
   - Open `/roles` (verify `16` roles `Priority 0..900`, `role-locked-badge`, EN + AR RTL) -> open `T_SCRIPE_SA` (`/roles/[id]`: `389/389` active perms, `0` `PlatformOnly`, `0` `Plugins`/`Marketplace`/`Entitlements`, lock banner).
   - Open an editable tenant role (`/roles/[id]`) or `/tenants/[id]` (`Roles` tab): create a role with & without initial permissions (triggers real Sudo step-up; cancel preserves edits with info toast, valid password saves & persists across hard `Ctrl+Shift+R`), edit `PermissionConfigDialog` on a dotted key (`crm.opportunities`, confirming `all_tenants` is hidden), and confirm restricted field chips & removals survive hard reload.
2. **User Group Dotted Restrictions (`GRP_SCRIPE_PII_MASKED`):**
   - Open `/user-groups` -> `GRP_SCRIPE_PII_MASKED` -> `Set Restrictions`: confirm all `5` dotted/hyphenated resources (`crm.opportunities`, `employment-records`, `finance.payments`, `parties.records`, `admins`), sticky footer visible on desktop + `390x844` mobile, EN + AR RTL, and reload persistence.
3. **Read-Only, SoD, Multi-Role FLS & Preferences:**
   - `internal.auditor@scripe-dev.local` (`T_SCRIPE_AUDITOR`): verify `/audit` landing, read-only `/roles/[id]`, `0` mutation/export CTAs.
   - `staff.accountant@scripe-dev.local` vs `finance.controller@scripe-dev.local`: verify `/venue/money/payments` omits `Approve Refund` while Controller holds `/venue/money` refund approval.
   - `sales.director@scripe-dev.local` vs `account.exec@scripe-dev.local` vs `mr.pii.masked@scripe-dev.local` (`MR-05`): verify `Estimated Amount` is unmasked for Director, stripped/masked (`••••••`) + CSV-export-omitted for Account Exec & `MR-05`, and `PUT` of masked fields rejected (`400`/`403`).
   - `mr.mgr.employee@scripe-dev.local` (`MR-03`): change `Start page for CRM` in `/account/preferences` and verify persistence across reload in EN & AR RTL.
4. **Zero-Resend Admin Onboarding -> `/setup-account`:**
   - Sign in as `seif@scripe.org` -> `/admins` -> `Add Admin` (`Send setup email` default ON, password hidden): confirm mode-aware invitation toast and amber `Pending Setup` badge.
   - Copy the real `[DEV EMAIL FALLBACK]` `/setup-account?token=...&_tenant=SCRIPE` URL from `:5035` server log (no manual `Resend` needed): verify `?token=` scrubs cleanly from browser URL without showing "Invalid Setup Link", complete password/profile activation, sign in via `/login`, and confirm `/admins` flips `Pending Setup` -> `Active`. Trigger manual `Resend Setup Email` twice rapidly to observe 60s `Setup Email Cooldown Active` (`422`) toast.
5. **Communication Templates & Email Composer:**
   - Open `/communication/templates/new`: create template -> edit (`PUT` -> `204`) -> clone (`_copy`) -> publish (`v1`, `v2`) -> archive clone -> hard reload confirming `v2` Active & `_copy` Inactive.
   - Open `/communication/message-composer`: compose with `To` + `CC` + `BCC` (single `POST /api/v1/emails/send`), observe `EmailProcessingJob` transition `Pending -> Sent`, schedule deferred email & `Cancel`, `Resend` completed email, and confirm `Resend` on one-time `AccountSetup` email is refused (`422`).

---

## 4. Known Non-Blocking Observations (Future Backlog Only)

Tracked transparently from `#487` (`@ux-expert`) and `#496` §4 (`@email-qa-verifier`) — **zero Slice 7A/7B blockers**:
1. **AR `CatalogPricing` Labels (`04-role-detail-locked-sa-ar-rtl-desktop.png`):** `CatalogPricing` permission titles fall back to English in Arabic mode.
2. **CRM Mobile Toolbar Crowding (`23-mr-pii-masked-opportunities-mobile.png`):** Top action strip (`تبادل البيانات` / view-mode tabs) sits tightly on `390px` viewports.
3. **SetupAccount Role Badge (`31-setup-account-activation-complete.png`):** Activation Stage 4 card renders generic `"Tenant Super Admin"` badge copy rather than the newly invited role (`HR Coordinator`).
4. **GenericCrudView Row Action Toast Overlap (`30-admins-resend-cooldown.png`):** `GenericCrudView` emits a generic delete/action toast behind the custom `Setup Email Resent` / `Setup Email Cooldown Active` toast.
5. **External `X-Idempotency-Key` on `CreateAdminCommand` (`UnitOfWork.cs:142`):** Sending an explicit `X-Idempotency-Key` header to `CreateAdminCommand` hits a nested transaction inside `UnitOfWork.ExecuteInTransactionAsync` because `IdempotencyBehavior` already holds an open transaction (the web UI omits `X-Idempotency-Key` on Create Admin).

---

## 5. Verification Evidence, Screenshots & Brain Mirror Locations

- **Authoritative Docs (`docs/architecture/authorization-remediation/`):**
  - `ARCHITECTURE_AND_SECURITY_AUDIT.md`, `FEATURE_PERMISSION_CATALOG.md`/`.json`/`.csv`, `FEATURE_PERMISSION_LIFECYCLE_SPEC.md`, `SCRIPE_Internal_Tenant_RBAC_Matrix.xlsx` (9 tabs), `INTERNAL_TENANT_RBAC_MATRIX.md`, `IMPLEMENTATION_AND_VERIFICATION_REPORT.md`, `FOUNDER_UAT_HANDOFF.md`.
- **Unmocked Playwright Acceptance Specs (`5c36a85e4`, `0` API mocks, `0` hardcoded passwords):**
  - `SCRIPE-Frontend/e2e/internal-rbac-authorization-acceptance.spec.ts` (**10/10 PASSED**, `#485`)
  - `SCRIPE-Frontend/e2e/admin-onboarding-email-and-communication-uat.spec.ts` (**4/4 PASSED**, `#496`)
- **All `34` Verified Full-Res PNG Screenshots (`01`–`34`):**
  - Monorepo: `d:\01_PROJECTS\SCRIPE\docs\architecture\authorization-remediation\screenshots\`
  - Session Brain Mirror (`Deliverables A–E + Handoff + Screenshots`): `C:\Users\seifmoustafa\.gemini\antigravity\brain\8a81a970-d60b-420a-ae80-fa243ca19129\`
- **Archify v3.3 Showcase Hub (`SCRIPE-Docs-Portal/public/archify-hub/`, `68` total catalog IDs, `0` errors / `0` warnings):**
  - `authorization-remediation-rbac-fullstack.html` + `authorization-feature-permission-architecture.html`, `authorization-enforcement-sequence.html`, `permission-feature-lifecycle.html`, `rbac-fls-projection-dataflow.html`, `frontend-rbac-superadmin-fls-mvvm.html`, plus `scripe-email-architecture-audit.html`.
