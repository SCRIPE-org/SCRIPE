# SCRIPE --- Unified Identity, Authentication & Platform Security Remediation Master Plan

**Prepared:** 2026-11-27\
**Execution Completed:** 2026-11-27 (isolated worktree `D:\01_PROJECTS\SCRIPE\.worktrees\security-remediation`, branch `security/unified-identity-platform-remediation`)\
**Status:** Execution complete — see [Findings Ledger](./SCRIPE_SECURITY_REMEDIATION_FINDINGS_LEDGER_2026-11-27.md), [Implementation Report](./SCRIPE_SECURITY_REMEDIATION_IMPLEMENTATION_REPORT_2026-11-27.md), and [Staging Runbook](./SCRIPE_SECURITY_REMEDIATION_STAGING_RUNBOOK_2026-11-27.md) for final per-finding disposition, verified checks, remaining live-environment `NOT_VERIFIED` items, and deployment prerequisites.\
**Purpose:** Consolidate the independent security re-audit,
password/credential supplemental audit, and JSENTINEL report
reconciliation into one actionable implementation baseline.

------------------------------------------------------------------------

## 1. Executive Decision

SCRIPE will complete one coordinated security-hardening program covering
identity lifecycle, authentication, authorization, sessions,
multi-tenant origin isolation, SSO/federation, Passkeys, MFA recovery,
proxy trust, distributed rate limiting/locking, secrets hygiene, and
domain security.

The objective is not to chase a scanner score or introduce a new
security architecture. It is to close every validated, actionable
finding in the reports, remove test-only credential workflows, preserve
controls that are already working, and prove the result with code-level,
automated, and staging evidence.

### Explicitly approved product decisions

1.  **Remove the test-only `manual-setup` workflow completely.** It must
    no longer let an administrator activate another administrator's
    account or set their password.
2.  **Remove administrator-entered password reset completely.** An
    administrator must never choose, generate, see, or know another
    person's password.
3.  **Keep the administrative Reset Password capability as an email-link
    initiation action only.** The administrator requests a reset; the
    target receives a short-lived, single-use link and chooses their own
    password.
4.  **Remove `CreateAdmin(SendSetupEmail = false)` / manual-password
    account creation from normal application workflows.** Admin creation
    must use an invitation/setup flow. Controlled environment-based
    bootstrap and Development-only seeders remain separate, guarded
    mechanisms.
5.  **Do not silently activate pending accounts.** Pending accounts use
    account-setup invitation/resend, preserving required setup fields
    and onboarding controls.
6.  **Every validated, actionable finding is mandatory to close,
    including Low and Informational hardening items.** Keep the
    technically accurate severity; do not relabel everything Critical
    merely to express priority.
7.  **False positives are not code defects.** Prove and document them;
    do not damage third-party libraries or working first-party controls
    to make a scanner report look cleaner.

------------------------------------------------------------------------

## 2. Evidence Base, Baseline and Limitations

### 2.1 Inputs consolidated

-   `SCRIPE_INDEPENDENT_SECURITY_REAUDIT_AND_FINDINGS_2026-11-27.md`
-   `SCRIPE_PASSWORD_SECURITY_AND_CREDENTIAL_EXPOSURE_SUPPLEMENTAL_AUDIT_2026-11-27.md`
-   `report.html` --- JSENTINEL scan dated 2026-11-23
-   `JSENTINEL Report — scripe.admin.scripe.org.html` --- JSENTINEL scan
    dated 2026-11-26
-   Current SCRIPE project references, `book.md`, repository
    `AGENTS.md`, security rules, source code, migrations, tests, and
    current Git state.

### 2.2 Audit baseline recorded by the primary re-audit

The primary audit recorded the following historical baseline:

  ------------------------------------------------------------------------------------------------------------------
  Repository              Recorded branch                               Recorded revision
  ----------------------- --------------------------------------------- --------------------------------------------
  Root                    `feat/central-identity-federation`            `95f79a14bf7e5c6c5fdc5119060d9e4021fcd4a4`

  Backend                 `feat/central-identity-federation`            `5d3531cdd3c02078f87efffb4f22960297d920f8`

  Frontend                `feat/central-identity-federation`            `28443135fd02d90a841a5c5a51f93f72f111208d`

  Docs Portal             `feat/central-identity-federation`            `f2cbefe47213e0b66481617b2d345461fc715619`

  Coach App               `security/identity-auth-complete-hardening`   `2ffac9f255a019139ff8b284f68b1d9c27180f82`

  Website                 `main`                                        `3d1433c0a5434158d0ed7e40645ad7748a1c2ef7`

  Dev Tools               `fix/secrets-generator-complete-coverage`     `6e70824e6b843f45688221a08c5f4d292a78fb73`
  ------------------------------------------------------------------------------------------------------------------

These revisions are **audit references, not instructions to reset or
check out those commits**. The implementation agent must inspect the
actual current branch, worktrees, submodules, dirty files, and active
work before changing anything. The original audit recorded pre-existing
dirty entries in the root and Dev Tools repositories; preserve all
current uncommitted work.

### 2.3 Scanner evidence must be interpreted correctly

-   2026-11-23 JSENTINEL: 48 findings; 0 Critical, 2 High, 15 Medium, 19
    Low, 12 Info.
-   2026-11-26 JSENTINEL: 31 findings; 0 Critical, 2 High, 9 Medium, 12
    Low, 8 Info.
-   Both crawled only one unauthenticated page and neither performed
    authenticated tenant/admin journeys. All scanner entries were
    heuristic/suspected; neither scan confirmed an exploit.
-   The `100/100` and `81/100` values are scanner **risk scores**, not
    security pass percentages.
-   The primary re-audit verified many scanner alerts as false
    positives, third-party implementation details, duplicates, or
    informational observations. It also found real code/configuration
    defects outside the scanner's shallow coverage.
-   The supplemental audit independently traced password lifecycle and
    credential findings and ran isolated local test suites. Those test
    results do not prove live Cloudflare/Railway/Vercel configuration or
    authenticated production behavior.

**Rule:** Revalidate every finding against current code and deployment
state. Do not copy old findings into the current ledger as if their
status were unchanged.

------------------------------------------------------------------------

## 3. Unified Finding Register

The following is the required coverage register. The implementation team
must maintain a row for every ID, with current status, evidence, owner,
code change, tests, and closure proof. Similar findings may share a fix,
but IDs must remain traceable. Do not add counts by simply summing
reports; deduplicate overlapping IDs.

### 3.1 Identity, passwords, account recovery and credential hygiene

  ------------------------------------------------------------------------------------------
  ID                                Reported severity Required outcome
  ---------------------- ---------------------------- --------------------------------------
  `PWD-01`                                       High Remove test-only manual account setup;
                                                      no admin-entered password, silent
                                                      activation, bypassable mandatory
                                                      rotation, missing Sudo, or missing
                                                      notification path. Retire
                                                      endpoint/command/UI/contracts/tests.

  `PWD-02`                                       High Replace admin-entered reset password
                                                      with an admin-initiated,
                                                      email-delivered, single-use reset
                                                      link. Enforce protected-target and
                                                      target-privilege checks server-side.

  `PWD-03`                                Medium-High Add explicit Hybrid vs SSO-only policy
                                                      semantics. SSO-only principals cannot
                                                      establish/use local passwords through
                                                      login, Forgot Password, setup, or
                                                      alternate local paths. Preserve a
                                                      deliberate break-glass path.

  `PWD-04`                                     Medium Remove pre-password account-state
                                                      disclosure and automatic setup-email
                                                      resend from login. Return uniform
                                                      invalid-credential behavior; use
                                                      explicit, rate-limited resend flows.

  `PWD-05` /                             Medium / Low Move setup tokens out of query strings
  `SETUP-QUERY-TOK-01`                                into URL fragments and header-only API
                                                      submission. Preserve a bounded
                                                      compatibility window for
                                                      already-issued invitations.

  `PWD-06`                                     Medium Add dummy password-hash verification
                                                      on missing/ineligible login paths and
                                                      verify timing behavior statistically.

  `PWD-07`                                     Medium Secure lost-MFA recovery, remove or
                                                      harden dormant delegated 2FA-disable
                                                      logic, and audit/protect account
                                                      unlock operations.

  `CRED-01` /                     Medium / Low-Medium Untrack Playwright auth-state cookies,
  `HYGIENE-E2E-01`                                    ignore generated auth state, scan
                                                      repository/submodule histories and add
                                                      Gitleaks coverage to relevant CI.

  `CRED-02`                                       Low Remove dormant `guest/guest`
                                                      Production defaults; fail closed if
                                                      RabbitMQ is selected without valid
                                                      credentials; apply breached-password
                                                      validation to production bootstrap
                                                      credentials.

  `FP-PWD-01`                          False Positive Keep evidence that `reset-password` /
                                                      `forgot-password` are UI route
                                                      identifiers, not credentials. Do not
                                                      change working UI logic to appease the
                                                      scanner.
  ------------------------------------------------------------------------------------------

### 3.2 Cross-origin, sessions, tenant isolation and federation

  --------------------------------------------------------------------------------
  ID                                   Reported severity Required outcome
  ------------------------- ---------------------------- -------------------------
  `ADMIN-CROSS-ORIGIN-01`                           High Bind refresh-token
                                                         redemption to the exact
                                                         verified origin and the
                                                         token's tenant/principal
                                                         scope, or implement a
                                                         demonstrably safer
                                                         host-locked BFF cookie
                                                         model. No
                                                         cross-tenant/platform
                                                         token delivery to another
                                                         tenant origin.

  `ADMIN-ORIGIN-02`                               Medium Platform administrators
                                                         cannot perform native
                                                         platform login from
                                                         tenant
                                                         subdomain/custom-tenant
                                                         origins. Permit only
                                                         approved platform origins
                                                         and explicitly configured
                                                         native clients.

  `BFF-IP-SPOOF-01`                               Medium Stop trusting
                                                         caller-controlled
                                                         `CF-Connecting-IP` on
                                                         Vercel-hosted BFF routes.
                                                         Derive client IP only
                                                         from the verified
                                                         deployment proxy chain
                                                         before signing relay
                                                         headers.

  `CORS-MULTI-LVL-01`                                Low Restrict tenant wildcard
                                                         matching to the intended
                                                         single tenant-label
                                                         depth; reject multi-level
                                                         and malformed subdomains.

  `TENANT-FED-DRIFT-01`                    High / Config Align Central Federation
                                                         backend flags, frontend
                                                         routing, secrets, and
                                                         Railway/Vercel deployment
                                                         settings. Do not blindly
                                                         enable flags; verify
                                                         intended custom-domain
                                                         production state and fail
                                                         closed with clear
                                                         readiness diagnostics.
  --------------------------------------------------------------------------------

### 3.3 Infrastructure, proxy trust, rate limits and distributed controls

  ------------------------------------------------------------------------
  ID                               Reported severity Required outcome
  --------------------- ---------------------------- ---------------------
  `INFRA-FWD-01`                                High Configure and test
                                                     the real trusted
                                                     Cloudflare/Railway
                                                     proxy chain. Correct
                                                     `X-Forwarded-Proto` /
                                                     client IP handling
                                                     without trusting
                                                     arbitrary forwarded
                                                     headers. Ensure HSTS
                                                     is emitted on HTTPS
                                                     API responses.

  `RATE-GLOBAL-01`                              High Replace the single
                                                     shared global limiter
                                                     bucket with
                                                     appropriately
                                                     partitioned
                                                     protection so one
                                                     caller cannot exhaust
                                                     capacity for every
                                                     tenant.

  `RATE-MEM-01`                               Medium Make
                                                     security-sensitive
                                                     rate limits shared
                                                     across replicas
                                                     (Redis or a verified
                                                     edge-plus-shared
                                                     strategy).
                                                     In-memory-only
                                                     enforcement is not
                                                     acceptable for
                                                     horizontally scaled
                                                     production.

  `LOCK-MEM-01`                               Medium Use a real
                                                     shared/distributed
                                                     lock or atomic
                                                     persistence strategy
                                                     for TOTP replay,
                                                     Sudo, and other
                                                     cross-instance
                                                     security operations.

  `SMS-DEV-01`                                Medium Production must fail
                                                     closed when an
                                                     enabled SMS
                                                     authentication/OTP
                                                     flow is configured
                                                     with a
                                                     development/no-op
                                                     sender.
  ------------------------------------------------------------------------

### 3.4 Custom domains, Passkeys, public assets and API hardening

  -------------------------------------------------------------------------
  ID                                Reported severity Required outcome
  ---------------------- ---------------------------- ---------------------
  `WEBAUTHN-CUSTOM-01`                     Low-Medium Support Passkeys on
                                                      verified active
                                                      custom tenant domains
                                                      only when exact
                                                      Origin/RP ID rules
                                                      are valid; reject
                                                      unverified domains
                                                      and cross-tenant RP
                                                      confusion.

  `TENANT-DNS-TTL-01`                      Low-Medium Periodically
                                                      revalidate
                                                      tenant-domain
                                                      ownership with a safe
                                                      grace/alert process
                                                      before deactivation;
                                                      avoid lockouts caused
                                                      by transient DNS
                                                      failures.

  `FILES-LOGOS-01`                                Low Make public
                                                      login-page tenant
                                                      logos accessible
                                                      anonymously as
                                                      documented, while
                                                      keeping private files
                                                      authenticated and
                                                      tenant-isolated.

  `GUID-BINDER-01`                                Low Review plaintext GUID
                                                      fallback; remove it
                                                      only after all
                                                      legitimate callers
                                                      migrate. Never weaken
                                                      authorization, tenant
                                                      scope, or backward
                                                      compatibility
                                                      accidentally.

  `SIGNUP-ORACLE-01`                         Info-Low Normalize signup
                                                      cooldown responses so
                                                      they do not disclose
                                                      account/email
                                                      existence or
                                                      inconsistent state.
  -------------------------------------------------------------------------

### 3.5 Additional platform hardening and unresolved scanner candidates

  --------------------------------------------------------------------------------
  ID                        Reported                Required outcome
                            severity/status         
  ------------------------- ----------------------- ------------------------------
  `USEHSTS-DUP-01`          Info                    Remove duplicate HSTS
                                                    middleware registration while
                                                    preserving correct HTTPS
                                                    behavior.

  `RESPCACHE-ORDER-01`      Info-Low                Ensure
                                                    authenticated/cookie-bearing
                                                    responses cannot enter shared
                                                    response caches. Correct
                                                    middleware order or add
                                                    equivalent structural
                                                    protection and tests.

  `HEALTH-AUTH-SPLIT-01`    Info                    Document and configure probes
                                                    to use intended anonymous
                                                    liveness/readiness endpoints;
                                                    do not expose sensitive health
                                                    details.

  `VERCEL-PREVIEW-CSP-01`   Info                    Verify Vercel Toolbar/preview
                                                    assets are absent from
                                                    production unless
                                                    intentionally required; align
                                                    CSP per environment without
                                                    weakening production policy.

  `BRAND-CSS-URL-01`        Info-Low                Restrict tenant branding CSS
                                                    external URL loading to
                                                    approved/verified media
                                                    origins or an equally safe
                                                    policy.

  `EMAIL-SANDBOX-01`        Info-Low                Review removal of
                                                    `allow-same-origin` from email
                                                    preview sandbox if compatible;
                                                    retain DOMPurify and no-script
                                                    isolation.

  `ALLOWEDHOSTS-DRIFT`      Info                    Remove stale hosting
                                                    references and align
                                                    allowed-host /
                                                    canonical-domain configuration
                                                    with the actual deployment
                                                    topology.

  `NEW-10`                  Inconclusive            Safely verify HTTP request
                                                    framing through
                                                    Vercel-to-upstream in
                                                    non-production. Fix only if
                                                    the issue is reproducible; do
                                                    not test destructive smuggling
                                                    payloads in production.

  `NEW-12`                  Suspected / needs       Verify endpoint throttling
                            reconciliation          through the real edge and
                                                    backend path. The shallow
                                                    scanner's six-request probe is
                                                    not sufficient proof of absent
                                                    rate limiting.

  `NEW-28` / `NEW-29`       Candidate / no          Retain the recorded result
                            confirmed SQLi          that no SQL injection was
                                                    confirmed. Reinspect
                                                    first-party dynamic SQL
                                                    changes only; do not rewrite
                                                    safe parameterized SQL.

  `NEW-01`, `NEW-03..09`,   Mostly false positive / Preserve the item-level
  `NEW-11`, `NEW-13..27`,   third-party / duplicate reconciliation and source
  `NEW-31` and related      / informational per     evidence. Reopen only if
  `PREV-*`                  primary re-audit        current code or a new
                                                    authenticated test contradicts
                                                    the prior conclusion.
  --------------------------------------------------------------------------------

------------------------------------------------------------------------

## 4. Target Password and Account Lifecycle

### 4.1 Admin creation

-   Normal admin creation always sends an invitation/setup email.
-   The invitee chooses their own password and completes required setup
    fields.
-   Remove `SendSetupEmail = false` and all UI/API paths that allow a
    creator to assign the new admin's password.
-   Keep Production bootstrap credentials as a separate, explicit,
    environment-supplied, fail-closed bootstrap mechanism; do not
    introduce a committed default or master password.
-   Keep Development seeders opt-in and impossible to execute in
    Staging/Production.

### 4.2 Admin-initiated reset

The admin action becomes **Send Password Reset Link**, not **Set
Password**.

1.  Require `admins.reset_password`, strict Sudo step-up, active tenant
    scope, and server-side target checks.
2.  Reject protected targets and targets above the actor's privilege
    ceiling. UI hiding is not authorization.
3.  If the target is not activated, use the account-setup
    invitation/resend flow; do not silently activate or convert
    onboarding into password reset.
4.  Reject local reset for SSO-only principals.
5.  Generate a cryptographically random token (target: 256-bit CSPRNG),
    store only its SHA-256 digest, bind it to the exact target principal
    and tenant, and apply a short TTL (target: 30 minutes, configurable
    only within a safe bounded range).
6.  Deliver a trusted tenant URL using `ITenantUrlResolver` / verified
    tenant-domain data. Never derive reset URLs from request `Host` or
    `X-Forwarded-Host`.
7.  Keep the token out of query strings, logs, telemetry, analytics, and
    admin responses. Use the existing fragment-to-header pattern where
    appropriate.
8.  Enforce single-use atomic consumption, attempt limits, cooldowns,
    password policy, personal-information checks, breach checks, and
    password history **before token burn**.
9.  Notify the target when reset is initiated and when the password
    changes. Record initiator, target, tenant, timestamp, outcome, and
    request context in the security audit trail without recording
    secrets.
10. Revoke target sessions at the agreed containment point and again on
    successful password change. Confirm refresh-token, access-token
    revocation cache, SignalR, and Sudo invalidation behavior.
11. Use the existing email/outbox reliability pattern. Do not report
    success if the reset message was not safely queued/delivered;
    invalidate an unusable token on dispatch failure.

### 4.3 SSO-only and Hybrid authentication

-   Model authentication mode explicitly (`Hybrid` vs `SsoOnly`) at the
    correct tenant/principal scope.
-   Preserve existing tenants' behavior unless their intended policy is
    explicitly configured.
-   In SSO-only mode, local login, local Forgot Password, local password
    setup, and any alternate local-password creation route must be
    blocked consistently.
-   Do not infer SSO-only solely because an IdP is configured; many
    tenants may intentionally use Hybrid.
-   Define a deliberate break-glass recovery route for the tenant
    owner/platform operator that cannot be abused as a routine
    local-login bypass.
-   Keep external IdP suspension, tenant suspension, account activation,
    MFA policy, and membership checks consistent across all auth entry
    points.

------------------------------------------------------------------------

## 5. Implementation Phases and Release Gates

All phases are mandatory. Sequencing is for dependency management, not
permission to drop lower-severity items.

### Phase 0 --- Safe baseline and current-state reconciliation

-   Inspect all current Git worktrees, branches, submodules, dirty
    files, active agents, and current Authentication/SSO work.
-   Create a dedicated isolated branch/worktree following repository
    naming conventions.
-   Reconcile every finding against current source, config, migrations,
    tests, and deployment manifests.
-   Produce a live-vs-code configuration matrix for Railway, Cloudflare,
    Vercel, Redis, email and SMS providers.
-   Do not change application code until this baseline is recorded.

### Phase 1 --- Remove test-only password workflows and secure password lifecycle

-   Retire `manual-setup` endpoint, command, handler, DTOs, frontend
    dialog/service, permissions references if now unused, translations,
    API docs, and tests.
-   Remove manual `NewPassword` input from admin reset. Replace with
    email-link initiation.
-   Remove `CreateAdmin(SendSetupEmail=false)` and equivalent
    manual-password creation.
-   Implement target binding, Sudo, protected-target and
    privilege-ceiling checks, pending-account handling, short-lived
    hashed tokens, notifications, audit, cooldowns, and session
    revocation.
-   Add SSO-only enforcement to every local-password path.

### Phase 2 --- Origin, cookie, session and federation isolation

-   Enforce exact Origin-to-tenant/principal binding for login and
    refresh.
-   Prevent Platform Admin login from tenant origins.
-   Restrict CORS wildcard matching to one tenant label and verified
    custom domains.
-   Validate multi-workspace switching through explicit
    handoff/re-authentication rather than cross-tenant refresh-cookie
    reuse.
-   Correct BFF client-IP trust order.
-   Align Central Federation configuration and frontend behavior with
    verified production intent.

### Phase 3 --- Proxy trust and distributed protection

-   Correct trusted proxy configuration for the actual Cloudflare →
    Railway chain.
-   Verify HSTS and Secure cookie behavior behind HTTPS termination.
-   Partition global and authentication rate limits by trusted client IP
    and appropriate tenant/principal dimensions.
-   Make security rate limits and TOTP/Sudo replay locks effective
    across replicas.
-   Fail closed on Production SMS development/no-op configuration.
-   Keep health endpoints, readiness probes, and caching behavior
    intentional.

### Phase 4 --- MFA, Passkeys and recovery

-   Remove/harden dormant delegated 2FA-disable logic.
-   Implement a formal, scoped, audited, Sudo-protected MFA recovery
    operation with mandatory re-enrollment and target notification.
-   Secure `UnlockUser` with permission/scope checks, Sudo where
    required, audit reason, notification, and tests.
-   Validate Passkey origin/RP ID handling for verified custom domains.
-   Preserve last-credential lockout protection and existing strong
    TOTP/backup-code controls.

### Phase 5 --- Domain, token, file and configuration hardening

-   Migrate setup tokens to fragment/header transport with a bounded
    legacy-invite compatibility period.
-   Revalidate custom-domain ownership periodically with alert/grace
    handling.
-   Correct public tenant-logo access without widening private media
    access.
-   Resolve GUID binder fallback deliberately.
-   Normalize signup cooldown behavior.
-   Remove dormant RabbitMQ defaults, validate provider configuration,
    and harden bootstrap password checks.
-   Review branding CSS URLs, email iframe sandbox, duplicate HSTS,
    response-cache order, Vercel preview artifacts, and stale host
    configuration.

### Phase 6 --- Full verification and release readiness

-   Run all unit, integration, API, frontend, mobile, migration,
    architecture, secret-scan, and E2E suites affected by the changes.
-   Add authenticated E2E coverage across platform, multiple tenants,
    SSO/Hybrid, custom domains, admin/user, Passkey, MFA, and account
    recovery.
-   Resolve the HTTP request-smuggling candidate safely in staging.
-   Perform a final independent review of the complete diff and every
    finding ID.
-   Produce a release-readiness report with PASS / FAIL / NOT VERIFIED
    per control and no unsupported claims.

------------------------------------------------------------------------

## 6. Required Test Matrix

At minimum, prove:

### Identity and password lifecycle

-   No `manual-setup` route or manual setup command remains reachable.
-   No normal admin creation API/UI accepts a caller-chosen password or
    `SendSetupEmail=false`.
-   Admin reset API accepts no password field and never returns a token.
-   Reset initiation requires permission, strict Sudo, correct scope,
    target privilege ceiling, and non-protected target.
-   Pending accounts use invitation resend and are not silently
    activated.
-   Token expired, replayed, wrong-target, wrong-tenant, over-attempt,
    and concurrent-consumption cases fail safely.
-   Password policy, personal-info exclusion, breach check, and history
    validation occur before token consumption.
-   Email dispatch failure does not leave a usable orphan token or a
    false success response.
-   Initiation/completion alerts and audit records identify actor,
    target, tenant and outcome without secrets.
-   Existing refresh/access sessions and Sudo grants are invalidated as
    intended.

### Origin, cookies and tenant boundaries

-   Tenant A refresh works only from Tenant A's exact verified origin.
-   Tenant B origin cannot redeem Tenant A or Platform refresh state.
-   Platform Admin login from `*.admin.scripe.org` and tenant custom
    domains is rejected.
-   Platform login from approved platform origins remains functional.
-   Multi-level subdomains such as `a.b.admin.scripe.org` are rejected
    unless explicitly designed and verified.
-   Verified custom domains map to exactly one tenant.
-   Invalid, missing, spoofed, and conflicting Origin/forwarded headers
    fail closed.
-   Workspace switching does not leak access tokens across tenant
    origins.

### SSO, MFA and Passkeys

-   Hybrid tenants retain explicitly allowed local and IdP paths.
-   SSO-only accounts cannot create/use local passwords via Forgot
    Password or alternate endpoints.
-   IdP outage/break-glass recovery is deliberate, scoped, audited,
    rate-limited, and cannot become a general bypass.
-   Delegated MFA reset rejects cross-tenant, protected, and
    higher-privilege targets.
-   Successful MFA recovery forces re-enrollment and sends security
    notifications.
-   TOTP replay and Sudo concurrency protection work across multiple API
    instances.
-   Passkeys work on supported verified tenant custom domains and fail
    on unverified origins/RP IDs.

### Infrastructure and operational security

-   Trusted Cloudflare/Railway forwarding preserves the real client IP
    and HTTPS scheme.
-   Untrusted `X-Forwarded-*` and forged `CF-Connecting-IP` cannot
    influence rate-limit identity.
-   HSTS appears on HTTPS API responses.
-   Rate limits are independent by caller and cannot be exhausted
    globally by one tenant.
-   Redis/shared rate limits and locks behave consistently across two or
    more instances.
-   Production startup fails if an enabled SMS/RabbitMQ flow uses a
    development/no-op/default credential configuration.
-   Authenticated responses cannot be cached/shared.
-   Public logo access works anonymously; private file access remains
    protected.
-   DNS ownership loss follows the configured alert/grace/deactivation
    policy.

### Frontend, secrets and regression

-   Setup/reset tokens never appear in query strings, referrers, logs,
    analytics or telemetry.
-   No auth-state snapshot or real credential is tracked.
-   Gitleaks scans root and relevant submodules in CI.
-   No first-party unsafe `postMessage`, DOM sink, or raw SQL regression
    is introduced.
-   Existing CSP, nonce, Trusted Types, HSTS, XFO, XCTO,
    Referrer-Policy, Permissions-Policy, COOP and no-store behavior
    remains intact on all intended domains.
-   EN/AR localization, RTL, accessibility, and mobile/Coach App
    authentication flows remain functional.

------------------------------------------------------------------------

## 7. Architecture and Engineering Constraints

-   Follow current repository `AGENTS.md`, `SECURITY.md`,
    `.agents/rules/*`, and existing code conventions.
-   Identity owns authentication, principals, memberships, sessions,
    permissions, and security events.
-   Preserve the Modular Monolith and Clean Architecture boundaries. No
    cross-module project references, DbContext access, repositories, or
    table joins. Use existing Core contracts/events/outbox patterns for
    legitimate cross-module communication.
-   Reuse existing `PasswordResetToken`, password mutation, URL
    resolution, Sudo, revocation, audit, email, Redis, and
    domain-verification capabilities where they are sound.
-   Do not create new microservices, generic security frameworks, or
    abstraction layers without a concrete need.
-   Do not replace the existing `$s2$` SHA-256-prehash + BCrypt password
    format or introduce a new hashing scheme without a separate
    evidence-based decision.
-   Preserve tenant scoping, field-level security, encrypted IDs, role
    hierarchy, Platform-vs-Tenant principal separation, and non-web
    clients.
-   Add provider-compatible migrations for PostgreSQL, SQL Server and
    Oracle wherever the existing repository supports them. Report
    providers not executable in the environment as `NOT VERIFIED`, not
    PASS.
-   Do not weaken working security headers, CSP, sanitization,
    `postmessage-security.ts`, or DOMPurify-backed flows to silence
    scanner heuristics.

------------------------------------------------------------------------

## 8. Operational Boundaries

The agent is authorized to implement and test the approved remediation
scope on a dedicated branch.

The agent is **not** authorized by this document to: - merge into
protected/shared branches; - deploy to Production; - change live
Cloudflare, Railway, Vercel, DNS, SMTP/SMS, Redis, or secret-manager
settings; - rotate live production secrets or revoke real user
sessions; - run destructive or exploitative tests against Production; -
delete or overwrite pre-existing user work.

For inaccessible provider settings, produce an exact operator checklist
with variable names, expected values/conditions, validation steps, and
rollback notes. Never claim live verification without evidence.

------------------------------------------------------------------------

## 9. Definition of Done

The program is complete only when:

1.  Every finding ID in Section 3 has a final status: `FIXED`,
    `FALSE_POSITIVE`, `NOT_APPLICABLE`, or `NOT_VERIFIED`, with evidence
    and an owner/action for any remaining `NOT_VERIFIED`.
2.  Every confirmed vulnerability/misconfiguration has a regression test
    or a documented reason why an automated test cannot represent it.
3.  All actionable Low/Info findings are either fixed or explicitly
    proven non-applicable; none disappear silently.
4.  Manual setup and manual password assignment/reset paths are gone
    from normal application workflows.
5.  Authenticated multi-tenant E2E tests pass for platform, at least two
    tenant workspaces, SSO/Hybrid, and supported custom domains.
6.  Build, unit, integration, API, frontend, mobile, architecture,
    migration, and secret-scan gates pass for the affected scope.
7.  No pre-existing dirty work or concurrent Authentication work was
    lost or overwritten.
8.  The final report includes changed files, migrations, commits, tests
    with exact results, residual risks, deployment prerequisites, and
    `NOT VERIFIED` items.

**Release decision:** No production security sign-off while any
confirmed High/Medium issue remains open, any tenant-origin/session
isolation scenario fails, or any critical provider configuration remains
unverified.
