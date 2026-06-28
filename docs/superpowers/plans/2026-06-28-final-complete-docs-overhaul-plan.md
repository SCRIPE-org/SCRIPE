# Complete Documentation Overhaul Plan (Phase 3)

We will perform a comprehensive scan and rewrite of all remaining documentation portal pages to align them with the C# and Next.js codebases.

## Proposed Changes

We will spawn **8 parallel subagents** (Group C) to audit the code and rewrite the remaining content files and all 7 translations:

### 1. Security & Data Protection (Subagent C1)
- **Files:** `security/data-protection.ts` & `security/api-security.ts` & `security/middleware-pipeline.ts` and translations.
- **Scope:** AES ID encryption keys, PKCE authorization server configurations, rate limit policies, and ASP.NET Core middleware ordering.

### 2. Notifications, Email & Webhooks (Subagent C2)
- **Files:** `features/notification-system.ts` & `features/email-system.ts` & `features/webhook-system.ts` and translations.
- **Scope:** SignalR client-hub connections, templated email sending tasks, webhook retry policies, and signature verification headers.

### 3. User, Menu & Recycle Bin Management (Subagent C3)
- **Files:** `features/user-management.ts` & `features/menu-system.ts` & `features/recycle-bin.ts` and translations.
- **Scope:** RegisterUser command validators, dynamic menu hierarchies, and EF Core soft-delete recycle bin query filters.

### 4. File Uploads, Exports & Templates (Subagent C4)
- **Files:** `features/file-upload.ts` & `features/download-export.ts` & `features/message-templates.ts` and translations.
- **Scope:** Chunked multipart file uploads, CSV/Excel export builders, and dynamic template rendering gates.

### 5. Theme Marketplace, Branding & Login Customizers (Subagent C5)
- **Files:** `features/theme-marketplace.ts` & `features/multi-page-branding.ts` & `features/login-customizer.ts` and translations.
- **Scope:** Themes billing engines, tenant custom domains verification, and CSS overrides preview states.

### 6. Low-Code Visual Builders & Dashboard Hub (Subagent C6)
- **Files:** `features/login-page-builder.ts` & `features/dashboard-builder.ts` & `features/dashboard-hub.ts` & `features/tenant-context-gate.ts` and translations.
- **Scope:** Builder canvas layouts metadata, widget query mappings, SignalR chart updates, and workspace routing middleware.

### 7. Custom Plugins & SDK sandboxing (Subagent C7)
- **Files:** `modules/plugins/plugins-overview.ts` & `modules/plugins/plugins-sdk.ts` and translations.
- **Scope:** Plugin definitions, execution isolation sandbox constraints, API gateways, and authorization filters.

### 8. Compliance & Legal Standards (Subagent C8)
- **Files:** `modules/compliance/compliance-overview.ts` & `compliance-retention.ts` & `compliance-inventory.ts` & `compliance-reports.ts` and translations.
- **Scope:** Data inventory matrices, retention purger tasks, and official regulator reporting formats.

---

## Verification Plan

### Automated Checks
- Run `scripe validate-locales` to ensure key parity.
- Run `scripe build frontend` to check Turbopack compilation.
