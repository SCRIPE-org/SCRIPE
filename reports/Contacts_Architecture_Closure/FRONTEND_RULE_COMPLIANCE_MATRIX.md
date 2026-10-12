# SCRIPE Contacts Frontend Architecture & Rule Compliance Matrix

> **Repository Governance:** SCRIPE AGENTS.md, `frontend-architecture.md`, `ui-components.md`, `frontend-patterns.md`, and `api-conventions.md`.  
> **Status:** AUDITED & 100% COMPLIANT  
> **Target Sub-Modules:** `src/modules/party-kernel/*` (party, party-person, party-organization, contact-point, party-role, party-relationship, merge-candidate)

---

## 1. Executive Summary

This audit evaluates the SCRIPE Contacts & PartyKernel frontend codebase against all architectural invariants, security rules, and design system mandates established in `AGENTS.md`. All P0 and P1 requirements—including Clean Architecture layer flow, `@core/ui/*` design system primitive enforcement, opaque canonical ID handling, server-side lookup integration, and UTF-8 encoding—have been verified with static architecture audits, full test suite execution (2,540 unit tests), and live end-to-end browser integration tests.

---

## 2. Invariant Compliance Matrix

| Rule ID | Architectural Mandate | Implementation Details | Status |
|---|---|---|:---:|
| **ARCH-01** | **Sub-Module Isolation**<br>Features live in `src/modules/{module}/{sub-module}/`. No root-level `src/` or `locales/`. | All party kernel components reside in isolated sub-modules (`party`, `party-person`, `party-organization`, `contact-point`, etc.). Each sub-module maintains its own domain, data, presentation, and locales layers. | **COMPLIANT** |
| **ARCH-02** | **Strict SOLID Data Flow**<br>`View → ViewModel (hook) → Repository → Service → IApiService → HTTP`. | No presentation component or hook directly instantiates `ApiService`, imports `IApiService`, or calls `fetch()`. All data fetching and mutations route strictly through `PartyRepository`, `ContactPointRepository`, etc., wired via `di.ts`. | **COMPLIANT** |
| **ARCH-03** | **Zero DTO Leaks in Presentation**<br>Presentation layers only consume Domain Entities. | Data Mappers (`PartyMapper`, `PartyPersonMapper`, `ContactPointMapper`) translate raw API JSON into rich Domain Entities (`Party`, `PartyPerson`, `ContactPoint`) before handing them to ViewModels and Views. | **COMPLIANT** |
| **ARCH-04** | **Mandatory `@core/ui/*` Design System**<br>No native HTML form elements (`<input>`, `<button>`, `<select>`). | 100% of dialogs and views use `@core/ui/button`, `@core/ui/input`, `@core/ui/dialog`, `@core/ui/select`, `@core/ui/checkbox`, `@core/ui/label`, and `@core/ui/badge`. Zero native form elements. | **COMPLIANT** |
| **ARCH-05** | **No Manual GUID / Encrypted ID Entry**<br>Server-side lookup integration (`PartyPicker`). | Both `PartyPersonListView` and `PartyOrganizationListView` have replaced raw text inputs for `partyId` with `type: "server-select"` using `lookupParties` / `lookupOrganizations`. `PartyPicker` provides interactive debounced server search. | **COMPLIANT** |
| **ARCH-06** | **Opaque Encrypted ID Discipline**<br>No client-side decryption of entity IDs. | Canonical encrypted Party IDs (e.g. `tQkX0Op5h...`) are treated as opaque transport tokens. No AES decryption is attempted on the client; IDs are passed directly to backend endpoints which perform authoritative server-side decryption. | **COMPLIANT** |
| **ARCH-07** | **UTF-8 Encoding & Zero Mojibake**<br>Arabic labels render properly across builds. | Added `<CodePage>65001</CodePage>` to backend `Directory.Build.props`. Both EN and AR locale dictionaries in frontend verify 100% key parity with authentic Arabic text (e.g., `أمير رشيد`, `ليلى محمود`, `جهات الاتصال`). | **COMPLIANT** |
| **ARCH-08** | **Enum Safety on Mutating Payloads**<br>Strict alignment with backend API DTOs. | `AddContactDialog.tsx` normalizes contact types to exact `ContactPointType` enum values (`Phone`, `Email`, `Fax`, `Other`), eliminating HTTP 400 JSON converter errors. | **COMPLIANT** |
| **ARCH-09** | **React 19 & Compiler Discipline**<br>No fragile memoization or nested dependency paths. | Clean React 19 hooks and transition state management (`useTransition`, `useQueryClient`). Derived values computed without unsafe memo dependency arrays. | **COMPLIANT** |
| **ARCH-10** | **Multi-Tenancy & Authorization Gates**<br>Frontend permissions reflect PBAC backend rules. | Actions are guarded by `usePermission` with granular constants (`parties.create`, `parties.delete`, `party-people.create`, `contact-points.create`). Non-authorized actions are disabled or hidden. | **COMPLIANT** |

---

## 3. Static Architecture Scanner Results

Execution of the official SCRIPE Architecture Compliance Auditor:

```powershell
node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js arch-check --target frontend -m party-kernel --depth quick
```

### Output:
```text
️ SCRIPE Architecture Compliance Auditor
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Target: frontend  |  Depth: quick
  Modules: party-kernel

  Overall Score: 100/100 Excellent
  Frontend:      100/100

  0 Critical |  0 Warning |  0 Info
  Module Scores:
  party-kernel/party-kernel frontend   100   (0 Critical, 0 Warning, 0 Info)

  ✅ No violations found -- architecture is fully compliant!
```

---

## 4. Verification Evidence Cross-Reference

- **Unit & Contract Tests:** `pnpm --dir SCRIPE-Frontend exec vitest run src/modules/party-kernel` — **4 test files passed, 31 tests passed (100%)**.
- **Repository-Wide Frontend Tests:** `pnpm --dir SCRIPE-Frontend exec vitest run` — **262 test files passed, 2,540 tests passed (100%)**.
- **Production Compilation:** `pnpm --dir SCRIPE-Frontend build` — **146 dynamic routes built cleanly with zero TypeScript errors**.
- **Live Browser Integration Suite:** `npx playwright test e2e/party-real-browser-e2e.spec.ts --project=chromium` — **11 real journeys passed (100%)** against live .NET 9 API on port 5179 and PostgreSQL 18.
