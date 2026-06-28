# SCRIPE Documentation Overhaul Implementation Plan

> **For overnight execution (/goal):** We will establish a dual-review system of 5 parallel code investigators (Group A) and 5 documentation writers/reviewers (Group B) to audit and document the entire platform from scratch with detailed flowcharts and mermaid diagrams.

## Phase 1: Deep Code Investigation (Group A)

We will spawn 5 parallel `research` subagents to analyze the actual codebase and compile comprehensive markdown reports detailing C# schemas, handlers, controllers, endpoints, and Next.js layouts:

- [ ] **Task A1: Authentication & Session Security Investigation**
  - **Focus:** `Identity` API Controllers, `DualAuth` claims, Totp 2FA, lockouts, password validity and expiry logic, SSO suspension gate, multi-workspace routing.
  - **Output report:** `C:\Users\seifmoustafa\.gemini\antigravity\brain\d7e735c0-a8ea-48d0-8668-eab6163c8022/reports/auth_investigation.md`
- [ ] **Task A2: Multi-Tenancy Scoping & Isolation Investigation**
  - **Focus:** EF Core query filters, parent-child tenant hierarchy, cascade delete protection, domain resolution, DNS verification records (TXT, CNAME).
  - **Output report:** `C:\Users\seifmoustafa\.gemini\antigravity\brain\d7e735c0-a8ea-48d0-8668-eab6163c8022/reports/multitenancy_investigation.md`
- [ ] **Task A3: Roles & Permissions (RBAC) Investigation**
  - **Focus:** category-based permission, scope overrides, field-level JSON restrictions, clone role anti-escalation validation.
  - **Output report:** `C:\Users\seifmoustafa\.gemini\antigravity\brain\d7e735c0-a8ea-48d0-8668-eab6163c8022/reports/rbac_investigation.md`
- [ ] **Task A4: User Groups Investigation**
  - **Focus:** C# entities (`UserGroup`, `AdminUserGroup`, `UserGroupRole`, `UserGroupRestriction`), API controller (`UserGroupsController`), and route (`/api/v1/UserGroups`).
  - **Output report:** `C:\Users\seifmoustafa\.gemini\antigravity\brain\d7e735c0-a8ea-48d0-8668-eab6163c8022/reports/usergroups_investigation.md`
- [ ] **Task A5: Infrastructure: Caching & Background Jobs Investigation**
  - **Focus:** Redis/InMemory cash service, outbox domain events dispatcher, `IAutoRegisteredJob` pattern (Native/Hangfire/Quartz).
  - **Output report:** `C:\Users\seifmoustafa\.gemini\antigravity\brain\d7e735c0-a8ea-48d0-8668-eab6163c8022/reports/infra_investigation.md`

---

## Phase 2: Documentation Audit & Rewrite (Group B)

We will spawn 5 parallel `self` subagents to audit the existing documentation files, compare them with the Phase 1 reports, rewrite them from scratch with detailed flowcharts and mermaid diagrams, and update all 7 language localization keys:

- [ ] **Task B1: Rewrite Authentication Docs**
  - **Docs:** `SCRIPE-Frontend/src/modules/docs/src/data/content/features/authentication.ts` and translations.
- [ ] **Task B2: Rewrite Multi-Tenancy Docs**
  - **Docs:** `SCRIPE-Frontend/src/modules/docs/src/data/content/features/multi-tenancy.ts` and translations.
- [ ] **Task B3: Rewrite Roles & Permissions Docs**
  - **Docs:** `SCRIPE-Frontend/src/modules/docs/src/data/content/features/role-permissions.ts` and translations.
- [ ] **Task B4: Rewrite User Groups Docs**
  - **Docs:** `SCRIPE-Frontend/src/modules/docs/src/data/content/features/user-groups.ts` & `user-groups-api.ts` and translations.
- [ ] **Task B5: Rewrite Infrastructure & Caching Docs**
  - **Docs:** `SCRIPE-Frontend/src/modules/docs/src/data/content/infrastructure/caching.ts` and translations.

---

## Phase 3: Final Verification

- [ ] **Step 1: Parity check**
  Run `scripe validate-locales --docs` to verify translation completeness.
- [ ] **Step 2: Build compilation**
  Run `scripe build frontend` to check Turbopack compilation.
