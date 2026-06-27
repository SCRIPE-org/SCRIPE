# 2026-06-27 Comprehensive Documentation Portal Update

## Overview
This design document details the updates to migrate and align the documentation portal with the actual SCRIPE system codebase. This includes:
1. Migrating "Admin Groups" references to "User Groups" (`UserGroup`, `AdminUserGroup`, `UserGroupRole`, `UserGroupRestriction` and `/api/v1/UserGroups` endpoints).
2. Aligning frontend module tutorials and CLI documentation with the strict Sub-Module Architecture (eradicating root-level `src/` and `locales/` inside modules).
3. Updating .NET version requirements from .NET 8 to .NET 10.
4. Correcting database migration instructions to use `scripe db` CLI instead of `dotnet ef`.
5. Aligning module registration instructions with the actual conditional loading structure in `Extensions/ModuleRegistration.cs`.

## Proposed Changes

### 1. File Renames
*   Rename `SCRIPE-Frontend/src/modules/docs/src/data/content/features/admin-groups.ts` $\rightarrow$ `user-groups.ts`
*   Rename `SCRIPE-Frontend/src/modules/docs/src/data/content/api-reference/admin-groups-api.ts` $\rightarrow$ `user-groups-api.ts`
*   Rename `SCRIPE-Frontend/src/modules/docs/src/data/content/commercial/admin-groups.ts` $\rightarrow$ `user-groups.ts`

### 2. Registry & Navigation Updates
*   Update `SCRIPE-Frontend/src/modules/docs/src/data/content/registry.ts` to import the new `user-groups` files.
*   Update `SCRIPE-Frontend/src/modules/docs/src/data/navigation.ts` to change the sidebar item slug to `features/user-groups` and `api-reference/user-groups-api`.

### 3. Localization Keys (en, ar, fr, es, de, ru, zh)
*   **Features:** Rename translation namespace `adminGroups` $\rightarrow$ `userGroups`. Update terms and C# entity definitions in all 7 translation files.
*   **API Reference:** Rename translation namespace `adminGroupsApi` $\rightarrow$ `userGroupsApi`. Update route paths (e.g., `/api/v1/UserGroups`) and entity details.
*   **Commercial:** Rename translation namespace `adminGroups` $\rightarrow$ `userGroups` and align content text.

### 4. Content Page Updates
*   **features/user-groups.ts**:
    *   C# code blocks $\rightarrow$ actual classes: `UserGroup`, `AdminUserGroup`, `UserGroupRole`, `UserGroupRestriction`.
    *   API route paths $\rightarrow$ `/api/v1/UserGroups`.
*   **api-reference/user-groups-api.ts**:
    *   API route paths $\rightarrow$ `/api/v1/UserGroups`.
    *   JSON requests/responses $\rightarrow$ correct entity and relationship structure.
*   **commercial/user-groups.ts**:
    *   Descriptions and visual charts aligned with "User Groups" terminology.
*   **tutorials/add-module.ts**:
    *   Update directory structure to show sub-module architecture (no root-level `src/`).
    *   Correct all instructions to follow sub-module data flows.
*   **tutorials/add-backend-module.ts**:
    *   Prerequisites $\rightarrow$ `.NET 10 SDK installed` (instead of .NET 8).
    *   Migrations instructions $\rightarrow$ `scripe db add-migration` and `scripe db update` (instead of `dotnet ef`).
    *   Module registration step $\rightarrow$ show `Extensions/ModuleRegistration.cs` conditional checks (instead of `Program.cs` switch statement).
*   **infrastructure/uis-cli.ts**:
    *   Update generated directories and scaffolding examples to reflect sub-module structure and correct file templates.
