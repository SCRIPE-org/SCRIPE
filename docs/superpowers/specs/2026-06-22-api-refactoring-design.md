# Design Document: API Route Refactoring & Namespace Decoupling

* **Date:** 2026-06-22
* **Status:** Draft (Pending User Review)
* **Author:** Antigravity AI Partner

---

## 1. Goal & Objectives
Clean up the backend API controller layout by separating concerns, enforcing modular boundaries, and resolving prefix collisions to prepare the system for microservice/gateway routing models.

* **Objective 1:** Relocate self-service `/me` and `/me/avatar` profile endpoints out of the authentication controllers (`AdminAuthController`, `UserAuthController`) and into their respective resource controllers (`AdminsController`, `UsersController`).
* **Objective 2:** Decouple `CustomizationController` from the `/Tenants` prefix collision by moving it to `/customization` and simplifying its sub-paths.
* **Objective 3:** Remove cross-module boundary pollution by deleting `ImageUploadController` (Media module) and merging its upload endpoints directly into `EmailsController` (Communication module).
* **Objective 4:** Align frontend endpoint maps (`auth.endpoints.ts`, `messaging.endpoints.ts`) to match the new routes.

---

## 2. Proposed Refactoring Changes (Backend)

### Identity Module

#### [MODIFY] [AdminAuthController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Auth/AdminAuthController.cs)
* Remove profile self-service endpoints:
  * `GET /api/v{version}/auth/admin/me` (`GetMe`)
  * `PUT /api/v{version}/auth/admin/me` (`UpdateMyProfile`)
  * `POST /api/v{version}/auth/admin/me/avatar` (`UploadAvatar`)
  * `DELETE /api/v{version}/auth/admin/me/avatar` (`RemoveAvatar`)

#### [MODIFY] [AdminsController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Identity/AdminsController.cs)
* Add profile self-service endpoints (mapped to current user claims):
  * `[HttpGet("me")]` $\rightarrow$ `GET api/v1/Admins/me` (returns `AdminResponse`)
  * `[HttpPut("me")]` $\rightarrow$ `PUT api/v1/Admins/me` (updates profile fields)
  * `[HttpPost("me/avatar")]` $\rightarrow$ `POST api/v1/Admins/me/avatar` (uploads and processes image stream)
  * `[HttpDelete("me/avatar")]` $\rightarrow$ `DELETE api/v1/Admins/me/avatar` (removes image)
* Secure these routes using `[AdminOnly]` checks.

#### [MODIFY] [UserAuthController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Auth/UserAuthController.cs)
* Remove the user profile endpoint:
  * `GET /api/v{version}/auth/user/me` (`GetMe`)

#### [MODIFY] [UsersController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Identity/UsersController.cs)
* Add the user profile endpoint:
  * `[HttpGet("me")]` $\rightarrow$ `GET api/v1/Users/me` (returns `UserResponse` based on current user claims)

---

### Customization Module

#### [MODIFY] [CustomizationController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Customization/CustomizationController.cs)
* Change class-level route attribute to:
  `[Route("api/v{version:apiVersion}/customization")]`
* Restructure and simplify sub-paths (removing redundant `/my/` segments):
  * `GET /api/v1/customization/resolve`
  * `GET /api/v1/customization/branding`
  * `GET /api/v1/customization/settings`
  * `PUT /api/v1/customization/settings`
  * `POST /api/v1/customization/settings/publish`
  * `DELETE /api/v1/customization/settings/draft`
  * `POST /api/v1/customization/settings/rollback/{targetVersion:int}`
  * `POST /api/v1/customization/settings/reset`
  * `GET /api/v1/customization/settings/audit-log`
  * `GET /api/v1/customization/system/settings`
  * `PUT /api/v1/customization/system/settings`
  * `GET /api/v1/customization/admins/settings`
  * `PUT /api/v1/customization/admins/settings`
  * `GET /api/v1/customization/dashboard-presets`
  * `POST /api/v1/customization/dashboard-presets/save`
  * `POST /api/v1/customization/dashboard-presets/apply`
  * `DELETE /api/v1/customization/dashboard-presets/{presetId}`
  * `PUT /api/v1/customization/{id}/safe-mode` (tenant-specific administrative action)

---

### Media & Communication Modules

#### [DELETE] [ImageUploadController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Media/ImageUploadController.cs)
* Delete this file entirely to resolve namespace and permission leakage.

#### [MODIFY] [EmailsController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Communication/EmailsController.cs)
* Add image and attachment upload endpoints under `api/v1/emails/`:
  * `[HttpPost("upload-image")]` $\rightarrow$ `POST api/v1/emails/upload-image` (requires `emails.create` permission)
  * `[HttpPost("upload-attachment")]` $\rightarrow$ `POST api/v1/emails/upload-attachment` (requires `emails.create` permission)

---

## 3. Proposed Refactoring Changes (Frontend)

### API Endpoint Mapping Configuration

#### [MODIFY] [auth.endpoints.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/config/api-endpoints/auth.endpoints.ts)
* Align `PROFILE` mapping to resource routes:
  ```typescript
  PROFILE: {
    ME: `${V1}/Admins/me`,
    UPDATE_ME: `${V1}/Admins/me`,
    AVATAR: `${V1}/Admins/me/avatar`,
    CHANGE_PASSWORD: (id: string) => `${V1}/Admins/${id}/change-password`,
    SESSIONS: `${V1}/Admins/me/sessions`, // optional: aligned to me context
    REVOKE_SESSION: (tokenId: string) => `${V1}/Admins/me/sessions/${tokenId}`,
    REVOKE_ALL_SESSIONS: `${V1}/Admins/me/sessions/revoke-all`,
    BACKUP_CODES_REGENERATE: `${V1}/Admins/me/2fa/backup-codes/regenerate`,
    SECURITY_LOG: `${V1}/Admins/me/security-log`,
    EXTERNAL_LOGINS: `${V1}/Admins/me/external-logins`,
    LINK_EXTERNAL_LOGIN: `${V1}/Admins/me/external-logins/link`,
    UNLINK_EXTERNAL_LOGIN: (id: string) => `${V1}/Admins/me/external-logins/${id}`,
  }
  ```

#### [MODIFY] [customization.endpoints.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/config/api-endpoints/customization.endpoints.ts)
* Change base prefix and sub-paths to the new clean structure under `/customization`:
  * Update all templates referencing `${V1}/Tenants/my/settings`, `/my/branding`, etc. to utilize `${V1}/customization/settings`, `${V1}/customization/branding`.

#### [MODIFY] [messaging.endpoints.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/config/api-endpoints/messaging.endpoints.ts)
* Update email upload endpoints:
  * `UPLOAD_ATTACHMENT: `${V1}/emails/upload-attachment`,`

#### [MODIFY] [apiMocks.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/test/helpers/apiMocks.ts)
* Update Mock Service Worker (MSW) routes for tests from `"*/api/v1/auth/admin/me"` to `"*/api/v1/admins/me"`.

---

## 4. Verification Plan

* **Compile Gate:** Run `scripe build backend` and `scripe build frontend` to verify compiling is clean with no missing imports.
* **Unit/Integration Tests:** Run `scripe test` to ensure MSW tests and backend integration tests pass.
* **System End-to-End Verification:** Open the web app, login, change profile settings/avatar, customize branding page, and send email attachment to confirm zero regression.
