# 07 — Final Roadmap Gate Split: Global Tenant CRM Gate 0 vs. Independent HQ Cutover Gate

- **Document ID:** `SCRIPE-CRM-GOAL03-GATE-SPLIT-2026-10-27`
- **Status:** **`CANONICAL SEQUENCING GOVERNANCE` (`C1-RC1` STILL `NOT FROZEN`)**
- **Cross-References:** [`04_EXECUTION_GATES_AND_QUALITY_BAR.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/04_EXECUTION_GATES_AND_QUALITY_BAR.md), [`05_CRM_C1_RELEASE_CANDIDATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md), [`06_JIRA_ACTUAL_CHANGES_AND_LINK_EVIDENCE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/06_JIRA_ACTUAL_CHANGES_AND_LINK_EVIDENCE.md).

---

## 1. Core Architectural Correction (`Task B`)

Earlier Goal 01 drafts bundled `SCRIPE-741` (*`Legacy Platform Sales | Full read-only inventory and reconciliation preflight`*) inside a single monolithic "Gate 0" alongside `SCRIPE-730` and `SCRIPE-731`. That bundling created a false dependency: **`SCRIPE-741` inspects legacy SCRIPE HQ `Entitlements.PlatformLead` records and has zero schema, API, or domain impact on multi-tenant customer CRM foundations (`SCRIPE-748`, `SCRIPE-744`), Party P1 contracts (`SCRIPE-732`), or normal tenant CRM slices (`SCRIPE-733`–`740`, `745`, `746`).**

Live Jira inspection in Goal 03 confirmed that `SCRIPE-741`'s actual `Blocks` links are strictly `10725` (`741 → 742`) and `10739` (`741 → 747`). Goal 03 therefore establishes **four distinct, non-conflated gates**:

```mermaid
flowchart LR
    subgraph G1["Gate 1: Global Tenant CRM Build Gate 0"]
        D730["SCRIPE-730: Owner D1-D6 & PD-1-PD-6\n(Approved in Chat 2026-10-27; Comment 10548)"]
        D731["SCRIPE-731: Codex C1 Review + Explicit Owner Freeze\n(Currently C1-RC1 — NOT FROZEN)"]
        GWS["Branch / Worktree / PR Safety Check"]
    end

    subgraph G2["Gate 2: Feature-Level Party P1 Seam Gate"]
        D732["SCRIPE-732: PartyKernel P1 Contracts\n(ICrmPartyReadService + ICrmPartyWriteFacade)"]
    end

    subgraph TENANT["Tenant CRM Foundations & Slices (Unlocked by Gate 1)"]
        F748["SCRIPE-748: CRM Backend Foundation"]
        F744["SCRIPE-744: CRM Frontend UI Shell Foundation"]
        S_CORE["Tenant Slices: 737, 738, 739, 740, 745, 746"]
        S_PARTY["Party-Backed Slices: 733, 734, 735, 736"]
    end

    subgraph G3["Gate 3: Independent HQ Migration & Cutover Gate"]
        D741["SCRIPE-741: Read-Only Legacy PlatformLead Preflight\n(Explicit Read-Only DB Approval Required)"]
        D743["SCRIPE-743: HQ Fulfillment Receiver & Guardrails"]
        D742["SCRIPE-742: Dry-Run, Shadow-Read, Single-Writer Cutover & Rollback"]
    end

    subgraph G4["Gate 4: Final Release Acceptance Gate"]
        D747["SCRIPE-747: Cross-Module Security, A11y, Multi-DB & E2E Release Sign-Off"]
    end

    G1 --> F748
    G1 --> F744
    G1 --> D732
    F748 --> S_CORE
    F744 --> S_CORE
    F748 --> S_PARTY
    F744 --> S_PARTY
    D732 --> S_PARTY
    F748 --> D743
    S_CORE --> D743
    D741 --> D742
    D743 --> D742
    S_CORE --> D747
    S_PARTY --> D747
    D742 --> D747
```

---

## 2. Detailed Gate Matrix: Scope, Unlocks, Prohibitions & Current State

| Gate | Jira Keys | Current Status (`2026-10-27`) | Required Exit Criteria | What It Gates (Blocks) | What It Does **NOT** Block |
|---|---|---|---|---|---|
| **Gate 1 — Global Tenant CRM Build Gate 0** | `SCRIPE-730`, `SCRIPE-731` | **`PARTIALLY COMPLETE — BLOCKED ON SCRIPE-731 C1 FREEZE`** (`730` owner chat decisions synced via comment `10548`; `05_CRM_C1_RELEASE_CANDIDATE.md` is `C1-RC1 — NOT FROZEN`) | 1. Owner `D1`–`D6` + `PD-1`–`PD-6` recorded (**Done**).<br>2. Codex Final C1 review verdict `C1_APPROVABLE` + `ENG-OPEN-01` ruling + explicit owner `C1-v1.0 FROZEN` authorization.<br>3. Clean `Feature/CRM` worktree/submodule SHA baseline & slice authorization. | **All implementation slices** (`SCRIPE-732`, `748`, `744`, and downstream stories `733`–`746`). | Read-only planning, Codex C1 review, or separately authorized read-only `SCRIPE-741` preflight inspection. |
| **Gate 2 — Feature-Level Party P1 Seam Gate** | `SCRIPE-732` | **`NOT STARTED / NOT ACCEPTED`** (awaits Gate 1 freeze) | `PartyRelationshipType` B2B enum values + `ICrmPartyReadService` (actor/purpose FLS + non-inference search) + `ICrmPartyWriteFacade` (`PartyRelationshipCreateReceipt` + per-step idempotency) verified against disposable PostgreSQL. | Party-dependent CRM features: Lead intake/qualification/conversion (`733`, `734`) and Party-backed Accounts/Contacts (`735`, `736`). | **Parallel foundation build** of `SCRIPE-748` (CRM Backend Foundation) and `SCRIPE-744` (CRM Frontend Shell Foundation), provided neither assumes unverified Party implementations. |
| **Gate 3 — Independent HQ Migration & Single-Writer Cutover Gate** | `SCRIPE-741` → `SCRIPE-743` → `SCRIPE-742` | **`BLOCKED INDEPENDENTLY` (`NOT_VERIFIED`)** | 1. Explicit owner approval before running any read-only query against a real HQ database (`SCRIPE-741` — never run against prod without explicit read-only approval).<br>2. Verified legacy row profile, `ConvertedToTenantId` validation, `Closed` vs `Deleted by admin.` preservation, PII/custom-field inventory, and checksum mapping.<br>3. `SCRIPE-743` HQ fulfillment receiver + 6-case `PlatformOnly` security tests.<br>4. `SCRIPE-742` dry-run 100% row disposition, shadow-read verification, rehearsed rollback to `LegacyOnly`, and explicit operator single-writer switch approval. | **HQ Platform Sales cutover (`SCRIPE-742`)** and **Final P0 Release (`SCRIPE-747`)** only (`Blocks` links `10725`, `10726`, `10739`–`10741`). Until `SCRIPE-742` cutover is explicitly approved, legacy `Entitlements` (`PlatformLead` / `LeadsController`) remains the **sole authoritative writer** for `/api/v1/leads/contact-sales`. | **Does NOT block** Gate 1, Gate 2 (`SCRIPE-732`), Backend Foundation (`SCRIPE-748`), Frontend Foundation (`SCRIPE-744`), or any general tenant CRM slice (`SCRIPE-733`–`740`, `745`, `746`). |
| **Gate 4 — Final Cross-Module Release Acceptance Gate** | `SCRIPE-747` | **`NOT RELEASABLE`** | All 18 upstream items (`SCRIPE-730`–`746` + `SCRIPE-748`) verified in Codex + Argon slice reviews; 2-tenant security/ACL/FLS suite, disposable PostgreSQL integration suite, honest SQL Server/Oracle verification status, Playwright E2E, WCAG 2.1 AA keyboard/touch/EN-AR RTL audit, and explicit owner release sign-off. | Marking FixVersion `CRM P0 — Planned (Gated)` (`10080`) released or shipping P0 CRM to production. | Individual slice-by-slice development and staging verification once Gates 1–3 prerequisites for each respective slice are satisfied. |

---

## 3. Guardrails Against Gate Conflation During Execution

1. **Final Release Linkage ≠ Blanket Start Blocker**: `SCRIPE-747` rightfully holds inward `is blocked by` links from all 18 work items (`10728`–`10744` + `10790`) because P0 cannot *release* until both tenant CRM and HQ Platform Sales migration are complete (unless the owner later splits FixVersion scope). Execution agents must read **direct inward `is blocked by` links on each target ticket**, never treating `SCRIPE-747` co-membership as a start blocker.
2. **Parallel Wave 1 Unlock After Gate 1**: As soon as Gate 1 (`SCRIPE-731` C1 Freeze) is authorized, **`SCRIPE-732` (`codex-backend`), `SCRIPE-748` (`codex-backend`), and `SCRIPE-744` (`antigravity-frontend`)** have zero unsatisfied inward blockers and can execute cleanly as bounded Wave 1 slices without touching legacy `Entitlements` or waiting on `SCRIPE-741`.
3. **Production Data & Legacy Code Safety**:
   - Zero production DB queries may run under `SCRIPE-741` without separate, explicit read-only credentials/approval from the owner.
   - Zero legacy `Entitlements` (`PlatformLead`, `LeadActivity`, `LeadCommunicationLog`, `LeadsController`, or frontend `platform-leads` module) files may be deleted in P0.
