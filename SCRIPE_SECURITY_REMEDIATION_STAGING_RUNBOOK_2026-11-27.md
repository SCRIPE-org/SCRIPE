# SCRIPE — Security Remediation Staging & Production Rollout Runbook

**Date:** 2026-11-27  
**Target Branch:** `security/unified-identity-platform-remediation`  
**Audience:** Platform Operators, Release Engineers, Security Owners

> **Important:** Per authorization boundaries, this remediation program made **zero** live changes to Cloudflare, Railway, Vercel, DNS, Redis, SMTP, SMS, or production databases. Complete every prerequisite below in Staging first, verify every post-deploy probe, and record live evidence before closing the remaining `NOT_VERIFIED` ledger items.

---

## 1. Pre-Deployment Configuration & Secret Rotation Checklist

### 1.1 Production AppSettings & Environment Variables (`SCRIPE-Backend` on Railway)
Align Railway environment variables and `appsettings.Production.json` with `src/Host/API/appsettings.Production.example.json`:

1. **Forwarded Headers & Cloudflare Origin Trust (`INFRA-FWD-01`):**
   - Set `ForwardedHeaders__Enabled=true`
   - Set `ForwardedHeaders__ForwardLimit=2`
   - Set `ForwardedHeaders__TrustPrivateProxyNetworks=true` (enables RFC1918 + Railway CGNAT proxy ranges while remaining fail-closed to spoofed public sources)
   - Set `ForwardedHeaders__TrustLoopback=false`
   - Confirm Cloudflare Authenticated Origin Pulls / proxy verification header configuration matches `IsCloudflareOriginVerified()` before relying on `CF-Connecting-IP`.
2. **Distributed Locking & Distributed Rate Limiting (`LOCK-MEM-01`, `RATE-MEM-01`, `RATE-GLOBAL-01`):**
   - Ensure `Cache__Mode=Redis` and `Redis__ConnectionString` is provisioned and TLS-enabled.
   - Ensure `DistributedLock__Provider=Redis` (startup now fails closed in Production if left at `Memory` when `Cache:Mode=Redis` without explicit single-instance override).
3. **SMS Fail-Closed Guard (`SMS-DEV-01`):**
   - Set `Sms__Mode=Disabled` (or configure live Twilio `Sms__AccountSid`, `Sms__AuthToken`, `Sms__FromNumber`). Startup rejects `Sms:Mode=Dev` outside Development/Testing.
4. **RabbitMQ / EventBus Credentials (`CRED-02`):**
   - Remove any legacy `"guest"` credentials from runtime config/secrets. Set real EventBus credentials strictly via Railway secret env vars (never inside `appsettings.Production.json`).
5. **Central Federation Flag Coherence (`TENANT-FED-DRIFT-01`):**
   - Verify Railway & Vercel runtime flags agree (`Authentication__CentralFederation__Enabled` matching `EnableCentralOidcGetCallback`, `DecoupleIdpInteractiveFrontendUrl`, `Tenancy__AuthBaseUrl`, `OpenIddict__FrontendBaseUrl`). Contradictory combinations now fail closed at startup (`ValidateFederationFlagCoherence`).
6. **Canonical Hosts & Plaintext GUID Binder Hardening (`ALLOWEDHOSTS-DRIFT`, `GUID-BINDER-01`):**
   - Set `AllowedHosts=api.scripe.org` (removing stale `scripe-backend.onrender.com`).
   - Confirm `IdEncryption__AllowPlaintextGuidRouteFallback=false` (default fail-closed).

### 1.2 Vercel (`SCRIPE-Frontend`) Environment Verification
- Verify `VERCEL_ENV` is `production` on production domains so `https://vercel.live` remains excluded from production CSP (`VERCEL-PREVIEW-CSP-01`) and allowed only in Preview deployments.
- Verify shared HMAC relay secrets between Vercel BFF (`/api/auth/session/*`) and Railway backend match without whitespace drift (`BFF-IP-SPOOF-01`).

### 1.3 Git History Purge Advisory for `.auth-storage-state.json` (`CRED-01` / `HYGIENE-E2E-01`)
- `SCRIPE-Frontend/e2e/helpers/.auth-storage-state.json` has been untracked/deleted in this branch and Gitleaks CI (`.github/workflows/secret-scan.yml`) added to both Backend and Frontend.
- **Operator Action:** Rotate any dev/staging sessions/cookies previously captured in that file, and schedule an explicit maintainer-coordinated `git filter-repo` history cleanup + force-push window if historical commits remain reachable internally.

---

## 2. Database Migration Deployment Order

Run the additive `SecurityIdentityRemediationFields` EF Core migration against Staging (then Production) **before** shifting traffic to the new Backend image:

- **PostgreSQL:** `20261127151428_SecurityIdentityRemediationFields` (`PostgreSqlIdentityDbContext`)
- **SQL Server:** `20261127151433_SecurityIdentityRemediationFields` (`SqlServerIdentityDbContext`)
- **Oracle:** `20261127151437_SecurityIdentityRemediationFields` (`OracleIdentityDbContext`)

Schema changes applied:
- `identity.tenant_settings`: `authentication_mode` (`int`, default `0` = `Hybrid`), `allow_owner_break_glass_local_login` (`bool`, default `true`)
- `identity.password_reset_tokens`: `target_admin_id` (`uuid?`), `initiated_by_admin_id` (`uuid?`), index `IX_PwdResetTok_TargetAdmin`
- `identity.admins`: `require_mfa_re_enrollment` (`bool`, default `false`)
- `identity.tenant_domains`: `revalidation_failure_count` (`int`, default `0`), `last_revalidated_at` (`timestamptz?`), `revalidation_failed_since_utc` (`timestamptz?`)

All new columns use backward-compatible defaults (`Hybrid` mode, break-glass enabled) so zero existing workspaces lose login access on upgrade.

---

## 3. Post-Deploy Staging Verification Probes (To Close `NOT_VERIFIED` Items)

1. **HTTPS & HSTS Behind Cloudflare/Railway (`INFRA-FWD-01`, `USEHSTS-DUP-01`):**
   - `curl -sSI https://api.scripe.org/health/live` -> verify HTTP `200`, minimal JSON without internal details (`HEALTH-AUTH-SPLIT-01`), single `Strict-Transport-Security` header, and trusted client IP extraction in logs.
2. **Distributed Rate Limiting (`RATE-GLOBAL-01`, `RATE-MEM-01`, `NEW-12`):**
   - Send controlled burst from a staging probe IP across 2 replicas -> verify deterministic HTTP `429` backed by Redis without impacting separate client IPs.
3. **Request Smuggling / Header Normalization (`NEW-10`):**
   - Run staging proxy framing probe (`CL.TE` / `TE.CL` check) through Cloudflare -> Vercel -> Railway and verify clean `400` rejection at the edge.
4. **Removed Test Workflows & New Security UX (`PWD-01..07`, `PWD-05`):**
   - Confirm `POST /api/v1/admins/manual-setup` returns `404`/`405`.
   - Confirm Create Admin sends invitation email with `#token=` setup fragment and no manual password field.
   - Confirm Reset Password sends reset magic link with Sudo prompt and revokes existing sessions.
   - Confirm `POST /api/v1/admins/{id}/reset-mfa` disables target TOTP/backup codes and enforces MFA re-enrollment on next sign-in.
   - Confirm `SsoOnly` tenant rejects regular password sign-in and audits Owner break-glass sign-in (`BreakGlassLocalLoginUsed`).
   - Run `pnpm exec playwright test e2e/identity-security-remediation.spec.ts` against Staging.

---

## 4. Rollback Procedure

1. **Application Rollback (Zero-Schema-Breakage Compatible):**
   - Redeploy the prior Backend API container and prior Frontend Vercel deployment. Because all new DB columns (`authentication_mode`, `allow_owner_break_glass_local_login`, `require_mfa_re_enrollment`, `target_admin_id`, `initiated_by_admin_id`, `revalidation_*`) are additive or nullable with legacy defaults, the prior application binary reads existing rows safely without rolling back the database first.
2. **SsoOnly Emergency Bypass (Without Full Rollback):**
   - If a tenant prematurely locked itself into `SsoOnly` due to IdP outage and disabled Break-Glass, a platform Super Admin can restore `AuthenticationMode = Hybrid (0)` via Platform Tenant Settings (`PUT /api/v1/tenants/{id}/settings`).
3. **Database Migration Rollback (Only If Required):**
   - Execute `dotnet ef database update <PreviousMigrationName>` for the active provider context before reverting entity mappings.
