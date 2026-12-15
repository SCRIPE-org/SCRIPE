---
name: scripe-uat-evidence
description: Executable 11-point UAT readiness, seeding verification, real unmocked Playwright browser capture, Evidence Pack bundling, Brain mirroring, and zero-secret Founder Handoff skill enforcing SCRIPE's permanent UAT protocol.
metadata:
  version: "1.0.0"
  domain: "Quality, Reliability & Observability"
  author: "SCRIPE Engineering"
---

# SCRIPE UAT Readiness & Evidence Pack Builder (`scripe-uat-evidence`)

> **BUILDS AND UNIT TESTS ALONE NEVER EQUAL COMPLETION. EVERY VERTICAL SLICE MUST BE EXPLORABLE BY THE FOUNDER IN A REAL UNMOCKED BROWSER.**  
> Operationalizes `.agents/rules/uat-readiness-and-seeding.md` into an executable verification, screenshot, and Evidence Pack pipeline.

---

## 1. Phase 1 — Seeding & Entitlements Readiness Gate

Verify all 5 runtime readiness pillars for any new or modified module before launching the browser:
1. **Permissions:** Registered in `IModulePermissionProvider`, seeded via `PermissionSeeder`/`RoleAndAdminSeeder`, enforced on backend `[PermissionRequired(...)]` AND frontend `@core/hooks/use-permission` / `PAGE_PERMISSIONS`.
2. **Features & Editions:** Registered in `IModuleFeatureProvider`, mapped in `EditionSeeder.cs`, activated for designated dev/demo tenant (e.g., `DevSeedConstants.AhlyTenantId`).
3. **Quotas:** Numeric tier limits or `"-1"` unlimited conventions seeded and enforced.
4. **Navigation & Menus:** Registered in `IModuleMenuProvider`, seeded in `WorkspaceSeeder`/`MenuItemSeeder`, bilingual EN/AR labels + Lucide icons, reachable in real UI navigation.
5. **2x Idempotent Production & Development Seeders:**
   ```powershell
   scripe db update --all
   scripe db seed --verify-idempotent --dev -m <Module>
   ```
   Must pass two consecutive runs with **0** duplicates or constraint violations.

---

## 2. Phase 2 — Real Unmocked Browser UAT

1. Launch live backend (`:5035`) and frontend (`:3000`): `scripe dev backend` + `scripe dev frontend` (or verify `/health/ready`).
2. **Zero Mocks:** Never use mocked API responses, fake timers, or in-memory stubs for UAT acceptance.
3. Verify end-to-end flows, hard-refresh persistence (`F5`), permission boundaries (403/hidden UI for unauthorized roles), validation errors, Light/Dark themes, and English (LTR) + Arabic (RTL) layouts.
4. Capture full-resolution numbered PNG screenshots into `SCRIPE_UAT/EXECUTION_REPORTS/<TICKET>/screenshots/` (see [references/uat-capture-and-seeding-matrix.md](references/uat-capture-and-seeding-matrix.md)).

---

## 3. Phase 3 — Assemble Evidence Pack & Mirror to Brain

1. Create `SCRIPE_UAT/EXECUTION_REPORTS/<TICKET>/SCRIPE-UAT_<TICKET>_SUPER_DELIVERY_REPORT.md` using [templates/super-delivery-report.md](templates/super-delivery-report.md).
2. Run the bundled deterministic validator to verify all 11 DoD items, screenshots, and zero leaked secrets:
   ```powershell
   python .agents/skills/scripe-uat-evidence/scripts/verify_evidence_pack.py --dir "SCRIPE_UAT/EXECUTION_REPORTS/<TICKET>"
   ```
3. Bundle `SCRIPE_UAT_<TICKET>_EVIDENCE_PACK.zip` + update `SCRIPE_UAT_FULL_REPORTS_AND_EVIDENCE.zip` (when applicable).
4. Mirror report & ZIP into the active Brain directory (`C:\Users\seifmoustafa\.gemini\antigravity\brain\<conversation-id>\`).
5. Deliver the zero-secret Founder UAT Handoff using [templates/founder-uat-handoff.md](templates/founder-uat-handoff.md).

> **Honest Blocker Rule:** If live UAT cannot run (e.g., DB offline or backend-only library scope), report `UAT BLOCKED (<exact reason>)` or mark specific UI items `N/A (<sound technical justification>)` — never fabricate a pass.
