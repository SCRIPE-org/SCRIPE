# SCRIPE Documentation Overhaul Phase 2 Implementation Plan

> **For overnight execution (/goal):** We will continue our dual-review strategy using 5 new code investigators (Group A) and 5 documentation writers/reviewers (Group B) to audit and remake all remaining core docs from scratch with detailed flowcharts and mermaid diagrams.

## Phase 2A: Deep Code Investigation (Group A)

We will spawn 5 parallel `self` subagents to analyze the actual codebase and compile comprehensive markdown reports detailing C# schemas, handlers, controllers, endpoints, and Next.js layouts:

- [ ] **Task A6: SSO & OAuth 2.0 Integration Investigation**
  - **Focus:** Identity Providers, SAML integration, OIDC callback processing, OAuth client registries, and external authentication token bindings.
  - **Output report:** `scratch/reports/sso_investigation.md`
- [ ] **Task A7: Audit System & Security Logging Investigation**
  - **Focus:** `AuditBehavior` pipeline, `AuditTrailEntry` entities, tenant hierarchies audit logs traversal, mutation logging formatting, and export mechanics.
  - **Output report:** `scratch/reports/audit_investigation.md`
- [ ] **Task A8: Compliance Consent & DSR Execution Investigation**
  - **Focus:** Consent purposes validation, immutable consent snapshots, DSR request execution handlers, review cycles, and SLA trackers in the `Compliance` module.
  - **Output report:** `scratch/reports/compliance_investigation.md`
- [ ] **Task A9: Entitlements CRM, Editions & Subscriptions Investigation**
  - **Focus:** Editions mappings, feature quota checks in `FeatureCheckBehavior`, tenant plans, overrides, CRM leads management in the `Entitlements` module.
  - **Output report:** `scratch/reports/entitlements_investigation.md`
- [ ] **Task A10: Frontend Core Framework & Custom UI Engine Investigation**
  - **Focus:** `@core/crud` viewmodel engines (`useCrudViewModel`), form validations, state management providers, custom UI component designs, and realtime bindings.
  - **Output report:** `scratch/reports/frontend_investigation.md`

---

## Phase 2B: Documentation Audit & Rewrite (Group B)

We will spawn 5 parallel `self` subagents to audit the existing documentation files, compare them with the Phase 2A reports, rewrite them from scratch with detailed flowcharts and mermaid diagrams, and update all 7 language localization keys:

- [ ] **Task B6: Rewrite SSO & OAuth Docs**
  - **Docs:** `SCRIPE-Frontend/src/modules/docs/src/data/content/features/sso-oauth.ts` & `security/sso-identity-providers.ts` & `api-reference/user-auth-api.ts` and translations.
- [ ] **Task B7: Rewrite Audit System Docs**
  - **Docs:** `SCRIPE-Frontend/src/modules/docs/src/data/content/features/audit-system.ts` & `security/audit-compliance.ts` & `infrastructure/audit-trail.ts` and translations.
- [ ] **Task B8: Rewrite Compliance Consent & DSR Docs**
  - **Docs:** `SCRIPE-Frontend/src/modules/docs/src/data/content/modules/compliance/*` and translations.
- [ ] **Task B9: Rewrite Entitlements Docs**
  - **Docs:** `SCRIPE-Frontend/src/modules/docs/src/data/content/modules/entitlements/*` and translations.
- [ ] **Task B10: Rewrite Frontend Core & UI Docs**
  - **Docs:** `SCRIPE-Frontend/src/modules/docs/src/data/content/frontend/*` and translations.

---

## Phase 2C: Final Verification

- [ ] **Step 1: Parity check**
  Run `scripe validate-locales --docs` to verify translation completeness.
- [ ] **Step 2: Build compilation**
  Run `scripe build frontend` to check Turbopack compilation.
