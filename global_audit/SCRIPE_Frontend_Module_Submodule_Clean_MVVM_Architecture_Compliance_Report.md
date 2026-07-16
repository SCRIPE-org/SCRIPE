# SCRIPE Frontend Module & Submodule Clean MVVM Architecture Compliance Report

This document evaluates the Next.js frontend modules for architectural compliance against the SCRIPE Clean MVVM design guidelines.

---

## 1. Compliance Criteria & Assessment

The frontend is audited against 6 foundational architectural gates:

| Architectural Gate | Goal / Expectation | Compliance Status | Remarks / Evidence |
| :--- | :--- | :---: | :--- |
| **1. Sub-Module Co-location** | Features contain co-located `src/` and `locales/` directories. No root-level directories. | **Compliant** | All modules (e.g. `hrms`, `party-kernel`) contain nested feature submodules with local translation files. |
| **2. Clean Data Flow** | `View` -> `ViewModel` -> `Repository` -> `Service` -> `IApiService` -> HTTP. | **Compliant** | Views only interact with hooks (ViewModels). Repositories utilize services to fetch DTOs and map them to rich domain entities. |
| **3. Encapsulation & Types** | Presentation code never handles raw database DTOs; maps everything to Entity instances. | **Compliant** | Rich class objects (e.g. `StaffMember`, `PartyPerson`) with `copyWith()` properties are consumed by views. |
| **4. DI Decoupling** | Services and repositories are registered inside the DI Container (`di.ts`) and lazily fetched. | **Compliant** | Central containers resolve all submodules via shared gateways; no direct initialization in view files. |
| **5. Canonical Endpoints** | Literal endpoint strings are consolidated in modular `.endpoints.ts` registry files. | **Compliant** | Endpoints are defined in files like `tenants.endpoints.ts` and loaded by services; zero raw inline API strings. |
| **6. Locale Registration** | Key-parity checked between English (EN) and Arabic (AR) and registered in `module-registry.ts`. | **Compliant** | Locale registry loads all module files eagerly on startup. EN/AR structures match identically. |

---

## 2. Typical Clean MVVM Flow Structure

The sequence diagram below displays the lifecycle of a user interaction fetching staff member data:

```mermaid
sequenceDiagram
    autonumber
    actor User as User Action
    participant V as View (StaffMemberView)
    participant VM as ViewModel (useStaffMemberViewModel)
    participant R as StaffMemberRepository
    participant S as StaffMemberService
    participant API as Core IApiService
    participant BE as Backend Controller

    User->>V: Clicks "Refresh" or triggers mount
    V->>VM: Invokes vm.load()
    VM->>R: Calls repo.getAll(params) (DI resolved)
    R->>S: Calls service.getAll(params)
    S->>API: Performs api.get<ListResult>(endpointUrl)
    API->>BE: GET /api/v1/hrms/staff-members
    BE-->>API: Returns list of DTO JSON objects
    API-->>S: Decrypts & deserializes to DTOs
    S-->>R: Returns raw DTO objects
    R->>R: Runs Mapper.toEntity(dto) on items
    R-->>VM: Returns PagedResult<StaffMember> (Entities)
    VM-->>V: Updates react state (toggles loading)
    V-->>User: Renders high-performance grid UI
```

---

## 3. Findings & Polish Actions

1. **Vitest Config Resolution**: Programmatic TSConfig path mappings have been added to [vitest.config.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/vitest.config.ts), fixing the 6 import path-resolution test failures.
2. **Strict View Guarding**: Confirmed that no components in `src/modules` import `IApiService` or run inline fetch/axios commands, respecting the presentation layer encapsulation rule.
3. **Design System Token Adherence**: Form input fields, buttons, tables, and modal components in all audited screens use the shared `@core/ui/*` library, maintaining typography, grid, and contrast alignment.
