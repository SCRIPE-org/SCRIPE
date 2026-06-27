# Security ASVS Audit and Remediation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Conduct a comprehensive OWASP Top 10 and ASVS Level 1/2/3 security audit of SCRIPE's backend and frontend custom security controls, and actively remediate the 88 frontend package vulnerabilities.

**Architecture:** Use static code analysis and validation scripts to audit custom middleware (`CsrfMiddleware`, `ReplayProtectionMiddleware`, `InputSanitizationMiddleware`, `ScripeSecureIdCodec`), remediate frontend vulnerabilities via package upgrades, and verify with automated checks (`scripe audit` and `scripe check`).

**Tech Stack:** .NET 10 (C#), Next.js 16, pnpm, scripe CLI.

## Global Constraints
- Target ASVS Levels: 1, 2, and 3.
- Do not bypass any security controls or introduce timing-attack vectors.
- Ensure all code conforms to Clean Architecture and MVVM rules.

---

### Task 1: Deep Code Audit of Custom Security Middleware (OWASP ASVS Verification)

**Files:**
- Audit: `SCRIPE-Backend/src/Host/API/Middleware/CsrfMiddleware.cs`
- Audit: `SCRIPE-Backend/src/Host/API/Middleware/ReplayProtectionMiddleware.cs`
- Audit: `SCRIPE-Backend/src/Host/API/Middleware/InputSanitizationMiddleware.cs`
- Audit: `SCRIPE-Backend/src/Core/Core.Application/Security/ScripeSecureIdCodec.cs`
- Audit: `SCRIPE-Backend/src/Host/API/Middleware/CookieAuthMiddleware.cs`
- Audit: `SCRIPE-Backend/src/Host/API/Middleware/TenantContextMiddleware.cs`

**Interfaces:**
- Consumes: Custom middleware implementations on the HTTP request pipeline.
- Produces: Detailed code-level security validation findings report.

- [ ] **Step 1: Inspect CsrfMiddleware.cs for cryptographic strength and timing attack resistance**
    - Check token length (must be >= 32 bytes) and verify that comparison uses constant-time equals (`CryptographicOperations.FixedTimeEquals`).
    - Verify that safe HTTP methods (GET, HEAD, OPTIONS) bypass validation, while mutating methods strictly require validation.

- [ ] **Step 2: Inspect ReplayProtectionMiddleware.cs for nonce validation**
    - Verify how nonces are validated (must use distributed cache lookup) and confirm the timestamp drift limit (maximum 5 minutes).

- [ ] **Step 3: Inspect TenantContextMiddleware.cs for multi-tenant isolation**
    - Confirm that the `TenantId` is securely resolved from claims/tokens and is never trusted from client-writable query params or headers.

- [ ] **Step 4: Inspect ScripeSecureIdCodec.cs for ID encryption**
    - Check the encryption algorithm, key derivation, and padding mode. Ensure PKCS7 padding is used and is protected against padding oracle side channels.

- [ ] **Step 5: Document findings in a new Spec file**
    - Save findings directly to `docs/superpowers/specs/2026-06-27-security-asvs-findings.md`.

---

### Task 2: Frontend Dependency Vulnerability Remediation

**Files:**
- Modify: `SCRIPE-Frontend/package.json`
- Modify: `SCRIPE-Frontend/pnpm-lock.yaml`

**Interfaces:**
- Consumes: `scripe audit` command outputs.
- Produces: Clean dependency audit (0 high/critical vulnerabilities).

- [ ] **Step 1: Audit current dompurify version**
    - Run: `pnpm list dompurify` to check current version.
    - Check for vulnerable occurrences (target is < 3.4.9).

- [ ] **Step 2: Upgrade dompurify in package.json**
    - Update `dompurify` directly in `package.json` dependencies to `^3.4.9`.
    - If `dompurify` is in `devDependencies`, update it there as well.

- [ ] **Step 3: Run package installation and audit fix**
    - Run: `pnpm install` in `SCRIPE-Frontend` directory to update lockfile.
    - Run: `pnpm audit --fix` to resolve transitively vulnerable sub-packages.

- [ ] **Step 4: Verify remaining vulnerability count**
    - Run: `scripe audit` from workspace root.
    - Expected: 0 High/Critical vulnerabilities (low/moderates accepted if locked by Next.js tree).

---

### Task 3: Security Configuration Validation

**Files:**
- Audit: `SCRIPE-Backend/src/Host/API/appsettings.json`
- Audit: `SCRIPE-Backend/src/Host/API/Extensions/CorsConfiguration.cs`

**Interfaces:**
- Consumes: ASP.NET Core configurations.
- Produces: Verified secure deployment config findings.

- [ ] **Step 1: Inspect CORS configuration for wildcards**
    - Verify in `CorsConfiguration.cs` that `AllowAnyOrigin()` is not called when credentials are enabled.

- [ ] **Step 2: Verify TLS/HSTS configurations**
    - Verify that HSTS (`app.UseHsts()`) and HTTPS redirection (`app.UseHttpsRedirection()`) are active in the non-development pipeline.

---

### Task 4: Compilation and Integration Verification

**Files:**
- Verify: Full codebase

**Interfaces:**
- Consumes: Cleaned dependency tree and verified codebases.
- Produces: Passing pre-push quality gate verification.

- [ ] **Step 1: Run pre-push quality gate**
    - Run: `scripe check`
    - Expected: Lint, format, backend compilation, frontend compilation, and tests pass successfully.
