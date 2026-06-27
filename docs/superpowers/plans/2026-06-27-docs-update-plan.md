# Documentation Portal Alignment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fully update, rename, and align the documentation portal with the actual C# and Next.js codebase conventions.

**Architecture:** Update page structure modules, registry imports, sidebar navigation, and localization dictionaries across all 7 supported languages.

**Tech Stack:** Next.js 16, TypeScript, i18n

## Global Constraints
- Do NOT break existing page registration mechanisms.
- All 7 language translation files (en, ar, fr, es, de, ru, zh) must maintain absolute key parity.
- Frontend code references must strictly use the modular sub-module patterns (no root-level `src/`).

---

### Task 1: Rename Content Files & Register Imports

**Files:**
- Create:
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/features/user-groups.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/api-reference/user-groups-api.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/commercial/user-groups.ts`
- Delete:
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/features/admin-groups.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/api-reference/admin-groups-api.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/commercial/admin-groups.ts`
- Modify:
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/registry.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/data/navigation.ts`

- [ ] **Step 1: Rename the content files**
  Create the new `user-groups.ts` content files with identical structures but correct names and paths, and delete the legacy `admin-groups.ts` files.
- [ ] **Step 2: Update the content registry**
  Modify [registry.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/content/registry.ts) to replace `admin-groups` imports with the new `user-groups` files.
- [ ] **Step 3: Update sidebar navigation**
  Modify [navigation.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/navigation.ts) to update the sidebar slugs to `features/user-groups` and `api-reference/user-groups-api`.
- [ ] **Step 4: Verify imports build**
  Run: `pnpm run build` or `scripe build frontend` to check that the renamed imports resolve.

---

### Task 2: Update Content Pages for User Groups

**Files:**
- Modify:
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/features/user-groups.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/api-reference/user-groups-api.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/commercial/user-groups.ts`

- [ ] **Step 1: Update C# classes and endpoints in Features**
  Modify [user-groups.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/content/features/user-groups.ts) to use `UserGroup`, `AdminUserGroup`, `UserGroupRole`, `UserGroupRestriction` instead of `AdminGroup` variants. Update route paths in the API table to `/api/v1/UserGroups`.
- [ ] **Step 2: Update JSON examples and paths in API Reference**
  Modify [user-groups-api.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/content/api-reference/user-groups-api.ts) to use `/api/v1/UserGroups` endpoints and JSON schemas representing the `UserGroup` structures.
- [ ] **Step 3: Update Commercial terminology**
  Modify [commercial/user-groups.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/content/commercial/user-groups.ts) to align all flowchart nodes and descriptions with User Groups.

---

### Task 3: Migrate Translation Namespaces & Locales

**Files:**
- Modify:
  - `SCRIPE-Frontend/src/modules/docs/src/locales/pages/features/{en|ar|fr|es|de|ru|zh}.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/locales/pages/api-reference/{en|ar|fr|es|de|ru|zh}.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/locales/comm-pages/enterprise/{en|ar|fr|es|de|ru|zh}.ts`

- [ ] **Step 1: Update Features translation namespaces**
  In all 7 languages under `locales/pages/features`, rename the root translation key `adminGroups` to `userGroups` and replace all "Admin Group" descriptions with "User Group" terminology.
- [ ] **Step 2: Update API Reference translation namespaces**
  In all 7 languages under `locales/pages/api-reference`, rename `adminGroupsApi` to `userGroupsApi` and update endpoint descriptions.
- [ ] **Step 3: Update Commercial translation namespaces**
  In all 7 languages under `locales/comm-pages/enterprise`, rename `adminGroups` to `userGroups` and align the marketing and technical descriptions.

---

### Task 4: Update Module Tutorials & CLI Documentation

**Files:**
- Modify:
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/tutorials/add-module.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/tutorials/add-backend-module.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/data/content/infrastructure/uis-cli.ts`
  - `SCRIPE-Frontend/src/modules/docs/src/locales/pages/tutorials/{en|ar|fr|es|de|ru|zh}.ts`

- [ ] **Step 1: Align Frontend Tutorials with Sub-Module Pattern**
  Modify [tutorials/add-module.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/content/tutorials/add-module.ts) to replace the outdated folder structure (remove root-level `src/` inside modules) with the actual modular sub-module layout.
- [ ] **Step 2: Align CLI Scaffolding Guides**
  Modify [infrastructure/uis-cli.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/content/infrastructure/uis-cli.ts) to correct the output directory structure generated by `scripe new-module`.
- [ ] **Step 3: Align Backend Tutorials with .NET 10 & Migration Commands**
  Modify [tutorials/add-backend-module.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/content/tutorials/add-backend-module.ts):
  - Change `.NET 8` to `.NET 10`.
  - Update `dotnet ef` migration steps to use `scripe db add-migration` and `scripe db update`.
  - Change the `Program.cs` module switch pattern to `Extensions/ModuleRegistration.cs` conditional checks.
- [ ] **Step 4: Update Tutorial Locales**
  Modify the `tutorials` localization files (e.g. [tutorials/en.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/locales/pages/tutorials/en.ts)) to correct the text for migration steps from `dotnet ef` to the `scripe db` commands.

---

### Task 5: Final Verification Gate

- [ ] **Step 1: Validate locales parity**
  Run: `scripe validate-locales` to verify all 7 languages maintain exact parity.
- [ ] **Step 2: Build the frontend**
  Run: `scripe build frontend` to verify that everything compiles successfully with no TypeScript errors.
