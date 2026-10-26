# Readiness Register / Oct 26, 2026

| Gate | Required evidence | Current knowledge | Pass? |
|---|---|---|---|
| J0 | Correct SCRIPE Jira connector and actual board/sprint/version read | Current connector only exposes MMC; direct SCRIPE access denied | **BLOCKED / cannot verify** |
| G0 | Sign six RC2 product choices explicitly | Oct-8 RC2 says PROPOSED; no signed record in attached sources | **OPEN** |
| C0 | Read *current* backend/frontend/monorepo AGENTS.md & code/migrations/tests/providers | Oct-6/8 static snapshot is historical | **OPEN** |
| P1 | Party atomic typed create/search/summary + permission + DB concurrency/browser acceptance | Static Party audit lacked runtime proof; project messages on Oct-25 report open release gates | **OPEN; re-check** |
| C1 | Signed canonical shared API/DTO/error/ACL integration contracts + reference fixtures | Template provided, no frozen real-contract evidence | **OPEN** |
| L0 | Read-only Platform Sales inventory + data mapping | Historic audit identifies legacy; production rows/consumers unknown | **OPEN** |
| D1 | Figma design vs approved P0 reconciliation | Historical design/prototype exists; *live* artifact not checked this turn | **OPEN** |
| I1 | First Lead vertical slice on real API + negative security + RTL/E2E | No current code verified | **NOT STARTED** |
| R0 | E2E security, multi-tenant, DB/provider, migration cutover & rollback acceptance | no evidence | **NOT READY** |

**Product direction approved at boundary level (reported by RC2):** reusable CRM for HQ and tenants, HQ as internal tenant, Party canonical identity, Control Plane/Entitlements separate, `Won` not provisioning. **Details of six choices remain proposed.**

**Required immediately:** reconnect SCRIPE Jira; owner chooses six RC2 options; Codex and Antigravity independently produce bounded read-only C0/D1 inspections; Party owner provides tests + compatibility proof. Do not force arbitrary dates or close conditions by claiming a Sprint has finished.

**Decision taxonomy:** APPROVED_DIRECTION / PROPOSED_RC2 / HISTORICAL_FIGMA / E2_STATIC / CURRENT_CODE_UNVERIFIED / GATE_BLOCKED / CONTRACT_FROZEN / IMPLEMENTED_VERIFIED. Use these classifications in issues and PRs.
