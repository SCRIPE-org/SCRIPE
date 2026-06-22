# API Routing Refactoring & Decoupling Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor API endpoints to clean up authentication controllers, resolve customization prefix collisions, remove cross-module boundary pollution, and align the frontend configurations.

**Architecture:** Moving profile self-service endpoints from auth controllers into resource controllers (`AdminsController`, `UsersController`), updating `CustomizationController` to use a dedicated `/customization` prefix with flattened paths, and transferring media uploads to `EmailsController`.

**Tech Stack:** .NET 10, C# Minimal Web API, MSW Mock testing, Next.js 16.

## Global Constraints
- Target .NET projects must build successfully with 0 errors.
- Frontend next.js workspace must compile successfully with 0 errors.
- Always preserve authentication behaviors (`[Authorize]`, `[AdminOnly]`) for modified endpoints.

---

### Task 1: Identity Module Profile/Avatar Endpoints Migration

**Files:**
- Modify: `src/Host/API/Controllers/Auth/AdminAuthController.cs`
- Modify: `src/Host/API/Controllers/Identity/AdminsController.cs`
- Modify: `src/Host/API/Controllers/Auth/UserAuthController.cs`
- Modify: `src/Host/API/Controllers/Identity/UsersController.cs`

**Interfaces:**
- Consumes: Claims context, `GetCurrentAdminQuery`, `UpdateMyProfileCommand`, `UpdateAdminAvatarCommand`, `RemoveAdminAvatarCommand`, `GetCurrentUserQuery`.
- Produces: API routes `/api/v1/Admins/me`, `/api/v1/Admins/me/avatar`, `/api/v1/Users/me`.

- [ ] **Step 1.1: Remove Profile Endpoints from AdminAuthController**
  Remove `GetMe`, `UpdateMyProfile`, `UploadAvatar`, and `RemoveAvatar` methods from [AdminAuthController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Auth/AdminAuthController.cs) (lines 103-196).

- [ ] **Step 1.2: Add Profile Endpoints to AdminsController**
  Add the following endpoints to [AdminsController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Identity/AdminsController.cs):
  ```csharp
  [HttpGet("me")]
  [ProducesResponseType(typeof(AdminResponse), StatusCodes.Status200OK)]
  [ProducesResponseType(StatusCodes.Status401Unauthorized)]
  public async Task<IActionResult> GetMe()
  {
      var query = new GetCurrentAdminQuery();
      var result = await _mediator.Send(query);

      if (!result.IsSuccess)
      {
          return result.Error.Type switch
          {
              ErrorType.Unauthorized => Unauthorized(ErrorResponse.FromError(result.Error)),
              _ => NotFound(ErrorResponse.FromError(result.Error)),
          };
      }
      return Ok(result.Value);
  }

  [HttpPut("me")]
  [ProducesResponseType(StatusCodes.Status204NoContent)]
  [ProducesResponseType(StatusCodes.Status400BadRequest)]
  public async Task<IActionResult> UpdateMyProfile([FromBody] UpdateMyProfileRequest request)
  {
      var adminId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
      if (string.IsNullOrEmpty(adminId) || !Guid.TryParse(adminId, out var id))
          return Unauthorized();

      var command = new UpdateMyProfileCommand(
          id,
          request.FirstName,
          request.LastName,
          request.PhoneNumber
      );
      var result = await _mediator.Send(command);
      return result.IsSuccess ? NoContent() : BadRequest(ErrorResponse.FromError(result.Error));
  }

  [HttpPost("me/avatar")]
  [Consumes("multipart/form-data")]
  [ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
  [ProducesResponseType(StatusCodes.Status400BadRequest)]
  [RequestSizeLimit(3 * 1024 * 1024)]
  public async Task<IActionResult> UploadAvatar(IFormFile image)
  {
      var adminId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
      if (string.IsNullOrEmpty(adminId) || !Guid.TryParse(adminId, out var id))
          return Unauthorized();

      if (image == null || image.Length == 0)
          return BadRequest(new { error = "No image file provided" });

      await using var stream = image.OpenReadStream();
      var command = new UpdateAdminAvatarCommand(id, stream, image.FileName);
      var result = await _mediator.Send(command);

      return result.IsSuccess
          ? Ok(new { imageUrl = result.Value })
          : BadRequest(ErrorResponse.FromError(result.Error));
  }

  [HttpDelete("me/avatar")]
  [ProducesResponseType(StatusCodes.Status204NoContent)]
  public async Task<IActionResult> RemoveAvatar()
  {
      var adminId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
      if (string.IsNullOrEmpty(adminId) || !Guid.TryParse(adminId, out var id))
          return Unauthorized();

      var command = new RemoveAdminAvatarCommand(id);
      var result = await _mediator.Send(command);
      return result.IsSuccess ? NoContent() : BadRequest(ErrorResponse.FromError(result.Error));
  }
  ```

- [ ] **Step 1.3: Remove Profile Endpoint from UserAuthController**
  Remove `GetMe` from [UserAuthController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Auth/UserAuthController.cs) (lines 310-333).

- [ ] **Step 1.4: Modify UsersController Class-Level Security & Add GetMe**
  1. Remove `[AdminOnly]` from the class level in [UsersController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Identity/UsersController.cs).
  2. Decorate each existing endpoint inside `UsersController` individually with `[AdminOnly]`.
  3. Add the following self-service `me` endpoint:
     ```csharp
     [HttpGet("me")]
     [Authorize]
     [ProducesResponseType(typeof(UserResponse), StatusCodes.Status200OK)]
     [ProducesResponseType(StatusCodes.Status401Unauthorized)]
     [ProducesResponseType(StatusCodes.Status404NotFound)]
     public async Task<IActionResult> GetMe()
     {
         var query = new GetCurrentUserQuery();
         var result = await _mediator.Send(query);

         if (!result.IsSuccess)
         {
             return result.Error.Type switch
             {
                 ErrorType.Unauthorized => Unauthorized(ErrorResponse.FromError(result.Error)),
                 _ => NotFound(ErrorResponse.FromError(result.Error)),
             };
         }
         return Ok(result.Value);
     }
     ```

- [ ] **Step 1.5: Run Backend Build to Verify Compile**
  Run: `scripe build backend`
  Expected: BUILD SUCCESS with 0 errors.

- [ ] **Step 1.6: Commit Changes**
  ```bash
  git add src/Host/API/Controllers/Auth/AdminAuthController.cs src/Host/API/Controllers/Identity/AdminsController.cs src/Host/API/Controllers/Auth/UserAuthController.cs src/Host/API/Controllers/Identity/UsersController.cs
  git commit -m "refactor: relocate identity profile endpoints to Admins/Users resource controllers"
  ```

---

### Task 2: Customization Route Decoupling

**Files:**
- Modify: `src/Host/API/Controllers/Customization/CustomizationController.cs`

**Interfaces:**
- Consumes: Customization queries and commands.
- Produces: Mapped paths under prefix `/api/v1/customization`.

- [ ] **Step 2.1: Update Class Route Attribute**
  In [CustomizationController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Customization/CustomizationController.cs), change class route attribute:
  ```csharp
  [Route("api/v{version:apiVersion}/customization")]
  ```

- [ ] **Step 2.2: Simplify Sub-Paths for Actions**
  Modify action route definitions inside `CustomizationController.cs`:
  - `[HttpGet("resolve")]` (keep as is)
  - `[HttpGet("my/branding")]` $\rightarrow$ `[HttpGet("branding")]`
  - `[HttpGet("my/settings")]` $\rightarrow$ `[HttpGet("settings")]`
  - `[HttpPut("my/settings")]` $\rightarrow$ `[HttpPut("settings")]`
  - `[HttpPost("my/settings/publish")]` $\rightarrow$ `[HttpPost("settings/publish")]`
  - `[HttpDelete("my/settings/draft")]` $\rightarrow$ `[HttpDelete("settings/draft")]`
  - `[HttpPut("{id}/safe-mode")]` (keep as is)
  - `[HttpPost("my/settings/rollback/{targetVersion:int}")]` $\rightarrow$ `[HttpPost("settings/rollback/{targetVersion:int}")]`
  - `[HttpPost("my/settings/reset")]` $\rightarrow$ `[HttpPost("settings/reset")]`
  - `[HttpGet("my/settings/audit-log")]` $\rightarrow$ `[HttpGet("settings/audit-log")]`
  - `[HttpGet("system/settings")]` (keep as is)
  - `[HttpPut("system/settings")]` (keep as is)
  - `[HttpGet("admins/my/settings")]` $\rightarrow$ `[HttpGet("admins/settings")]`
  - `[HttpPut("admins/my/settings")]` $\rightarrow$ `[HttpPut("admins/settings")]`
  - `[HttpGet("my/dashboard-presets")]` $\rightarrow$ `[HttpGet("dashboard-presets")]`
  - `[HttpPost("my/dashboard-presets/save")]` $\rightarrow$ `[HttpPost("dashboard-presets/save")]`
  - `[HttpPost("my/dashboard-presets/apply")]` $\rightarrow$ `[HttpPost("dashboard-presets/apply")]`
  - `[HttpDelete("my/dashboard-presets/{presetId}")]` $\rightarrow$ `[HttpDelete("dashboard-presets/{presetId}")]`

- [ ] **Step 2.3: Verify and Build**
  Run: `scripe build backend`
  Expected: BUILD SUCCESS with 0 errors.

- [ ] **Step 2.4: Commit Changes**
  ```bash
  git add src/Host/API/Controllers/Customization/CustomizationController.cs
  git commit -m "refactor: rename CustomizationController prefix to customization and flatten subroutes"
  ```

---

### Task 3: Media Uploads Relocation to EmailsController

**Files:**
- Delete: `src/Host/API/Controllers/Media/ImageUploadController.cs`
- Modify: `src/Host/API/Controllers/Communication/EmailsController.cs`

**Interfaces:**
- Consumes: `IFileService` (injected via constructor in EmailsController).
- Produces: `POST api/v1/emails/upload-image`, `POST api/v1/emails/upload-attachment`.

- [ ] **Step 3.1: Copy Upload Methods and Fields into EmailsController**
  Inject `IFileService _fileService` into the constructor of [EmailsController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Communication/EmailsController.cs). Add the constants and extensions hashsets, and the two action methods:
  ```csharp
  private readonly IFileService _fileService;
  // (Injected in constructor)

  private static readonly HashSet<string> AllowedImageExtensions = new(StringComparer.OrdinalIgnoreCase) { ".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp" };
  private static readonly HashSet<string> AllowedAttachmentExtensions = new(StringComparer.OrdinalIgnoreCase) { ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".png", ".jpg", ".jpeg" };
  private const long MaxImageSize = 5 * 1024 * 1024;
  private const long MaxAttachmentSize = 10 * 1024 * 1024;

  [HttpPost("upload-image")]
  [PermissionRequired("emails.create")]
  [Consumes("multipart/form-data")]
  public async Task<IActionResult> UploadImage(IFormFile file)
  {
      if (file == null || file.Length == 0) return BadRequest(new { error = "No file provided." });
      if (file.Length > MaxImageSize) return BadRequest(new { error = "File exceeds 5 MB limit." });

      var ext = Path.GetExtension(file.FileName);
      if (!AllowedImageExtensions.Contains(ext)) return BadRequest(new { error = $"File type '{ext}' is not allowed." });

      using var stream = file.OpenReadStream();
      var uniqueFileName = _fileService.GenerateUniqueFileName(file.FileName);
      var url = await _fileService.SaveFileAsync(stream, file.FileName, "email-images", uniqueFileName);
      return Ok(new { url });
  }

  [HttpPost("upload-attachment")]
  [PermissionRequired("emails.create")]
  [Consumes("multipart/form-data")]
  public async Task<IActionResult> UploadAttachment(IFormFile file)
  {
      if (file == null || file.Length == 0) return BadRequest(new { error = "No file provided." });
      if (file.Length > MaxAttachmentSize) return BadRequest(new { error = "File exceeds 10 MB limit." });

      var ext = Path.GetExtension(file.FileName);
      if (!AllowedAttachmentExtensions.Contains(ext)) return BadRequest(new { error = $"File type '{ext}' is not allowed." });

      using var stream = file.OpenReadStream();
      var uniqueFileName = _fileService.GenerateUniqueFileName(file.FileName);
      var url = await _fileService.SaveFileAsync(stream, file.FileName, "email-attachments", uniqueFileName);
      return Ok(new { fileName = file.FileName, size = file.Length, url, contentType = file.ContentType ?? "application/octet-stream" });
  }
  ```

- [ ] **Step 3.2: Delete ImageUploadController.cs**
  Delete [ImageUploadController.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/Media/ImageUploadController.cs).

- [ ] **Step 3.3: Run Backend Build to Verify Compile**
  Run: `scripe build backend`
  Expected: BUILD SUCCESS with 0 errors.

- [ ] **Step 3.4: Commit Changes**
  ```bash
  git rm src/Host/API/Controllers/Media/ImageUploadController.cs
  git add src/Host/API/Controllers/Communication/EmailsController.cs
  git commit -m "refactor: relocate email uploads endpoints to EmailsController and delete ImageUploadController"
  ```

---

### Task 4: Frontend API Alignments

**Files:**
- Modify: `src/core/config/api-endpoints/auth.endpoints.ts`
- Modify: `src/core/config/api-endpoints/tenants.endpoints.ts`
- Modify: `src/core/config/api-endpoints/messaging.endpoints.ts`
- Modify: `src/test/helpers/apiMocks.ts`

- [ ] **Step 4.1: Update Auth Endpoints in Frontend**
  In [auth.endpoints.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/config/api-endpoints/auth.endpoints.ts) (lines 109-122), update the `PROFILE` object mapping:
  ```typescript
  PROFILE: {
    ME: `${V1}/Admins/me`,
    UPDATE_ME: `${V1}/Admins/me`,
    AVATAR: `${V1}/Admins/me/avatar`,
    CHANGE_PASSWORD: (id: string) => `${V1}/Admins/${id}/change-password`,
    SESSIONS: `${V1}/Admins/me/sessions`,
    REVOKE_SESSION: (tokenId: string) => `${V1}/Admins/me/sessions/${tokenId}`,
    REVOKE_ALL_SESSIONS: `${V1}/Admins/me/sessions/revoke-all`,
    BACKUP_CODES_REGENERATE: `${V1}/Admins/me/2fa/backup-codes/regenerate`,
    SECURITY_LOG: `${V1}/Admins/me/security-log`,
    EXTERNAL_LOGINS: `${V1}/Admins/me/external-logins`,
    LINK_EXTERNAL_LOGIN: `${V1}/Admins/me/external-logins/link`,
    UNLINK_EXTERNAL_LOGIN: (id: string) => `${V1}/Admins/me/external-logins/${id}`,
  }
  ```

- [ ] **Step 4.2: Update Customization Endpoints in Frontend**
  In [tenants.endpoints.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/config/api-endpoints/tenants.endpoints.ts), change the sub-path values inside the `TENANTS` block (lines 18-31) to point to the new `/customization` prefix:
  - `RESOLVE: `${V1}/customization/resolve`,`
  - `MY_SETTINGS: `${V1}/customization/settings`,`
  - `MY_BRANDING: `${V1}/customization/branding`,`
  - `PUBLISH_BRANDING: `${V1}/customization/settings/publish`,`
  - `DISCARD_DRAFT: `${V1}/customization/settings/draft`,`
  - `ROLLBACK: (targetVersion: number) => `${V1}/customization/settings/rollback/${targetVersion}``,
  - `AUDIT_LOG: `${V1}/customization/settings/audit-log`,`
  - `RESET_BRANDING: `${V1}/customization/settings/reset`,`
  - `SYSTEM_SETTINGS: `${V1}/customization/system/settings`,`
  - `ADMIN_PREFERENCES: `${V1}/customization/admins/settings`,`
  - `DASHBOARD_PRESETS: `${V1}/customization/dashboard-presets`,`
  - `APPLY_PRESET: `${V1}/customization/dashboard-presets/apply`,`
  - `SAVE_PRESET: `${V1}/customization/dashboard-presets/save`,`

- [ ] **Step 4.3: Update Messaging Endpoints in Frontend**
  In [messaging.endpoints.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/config/api-endpoints/messaging.endpoints.ts) (line 23), change `UPLOAD_ATTACHMENT` path:
  ```typescript
  UPLOAD_ATTACHMENT: `${V1}/emails/upload-attachment`,
  ```

- [ ] **Step 4.4: Update API Mocks in Frontend Tests**
  In [apiMocks.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/test/helpers/apiMocks.ts) (line 39), change the GET handler route:
  ```typescript
  http.get("*/api/v1/Admins/me", () => {
  ```

- [ ] **Step 4.5: Run Frontend Build to Verify Compile**
  Run: `scripe build frontend`
  Expected: BUILD SUCCESS with 0 errors.

- [ ] **Step 4.6: Commit Changes**
  ```bash
  git add src/core/config/api-endpoints/auth.endpoints.ts src/core/config/api-endpoints/tenants.endpoints.ts src/core/config/api-endpoints/messaging.endpoints.ts src/test/helpers/apiMocks.ts
  git commit -m "refactor: align frontend API endpoints to resource routes"
  ```
