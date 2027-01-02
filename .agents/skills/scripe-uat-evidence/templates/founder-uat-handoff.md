## Founder UAT Handoff — `<TICKET>`

- **Development Application URL:** `http://localhost:3000` (API: `http://localhost:5035`, Docs: `http://localhost:3002`)
- **Available Pages & Direct Routes:**
  - `<Route Path>` — `<Purpose & required permission>`
- **Designated Development Tenant & Test Roles:**
  - **Tenant:** `<e.g., Al-Ahly SC (DevSeedConstants.AhlyTenantId)>`
  - **Test Accounts / Roles:** `<Usernames/emails & role boundaries — NEVER include raw passwords, tokens, or secrets>`
- **Seeding Confirmation & Commands Executed:**
  ```shell
  scripe db update --all
  scripe db seed --verify-idempotent --dev -m <Module>
  ```
  - Permissions, Features, Quotas, Menus, and Dev Data: `<Verified summary>`
- **Features Ready for Click-Through Testing:**
  1. `<Scenario 1 — expected persisted outcome>`
  2. `<Scenario 2 — expected RBAC / RTL / validation outcome>`
- **Known Limitations or Deferred Scope:**
  - `<Honest disclosure or None>`
- **Evidence & Artifact Locations:**
  - Report: `SCRIPE_UAT/EXECUTION_REPORTS/<TICKET>/SCRIPE-UAT_<TICKET>_SUPER_DELIVERY_REPORT.md`
  - Screenshots: `SCRIPE_UAT/EXECUTION_REPORTS/<TICKET>/screenshots/`
  - Evidence Pack ZIP: `SCRIPE_UAT_<TICKET>_EVIDENCE_PACK.zip`
- **Git Branches & Commit SHAs:**
  - `<Repo>`: `<branch>` @ `<HEAD_SHA>` (`PR #<NUM>`, Jira status: `Code Review`)
