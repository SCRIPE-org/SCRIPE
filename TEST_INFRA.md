# SCRIPE Profile & Security Suite — Test Infrastructure & Coverage Specification (TEST_INFRA.md)

> **Document Type:** Sovereign E2E Test Infrastructure & Systematic 4-Tier Test Architecture  
> **Target Subsystem:** Sovereign Account Console (`/profile/*`), WebAuthn Level 3 FIDO2 Passkey Vault, Enterprise Account & Security Settings, SOC2 Audit Trail, Session Fleet Control  
> **Author:** QA Test Writer Agent (`test_writer_e2e_1`)  
> **Date:** November 2026  
> **Governing Standards:** AGENTS.md, PROJECT.md, spec_report.md, SCRIPE_PROFILE_SECURITY_BLUEPRINT.md, W3C WebAuthn Level 3, SOC2 Type II  

---

## 1. Test Philosophy & Core Invariants

### 1.1 Opaque-Box & Requirement-Driven Architecture
The SCRIPE Sovereign Profile & Security Suite test architecture is strictly **opaque-box** and **requirement-driven**:
1. **Opaque-Box Boundary:** Tests interact strictly through the public browser interface (DOM accessibility locators, keyboard navigation, user events) and observable network contracts (`HTTP /api/v1/*`). No private component states, internal hook variables, or database internals are accessed directly.
2. **Authoritative Output Derivation:** Every expected assertion is derived directly from user specifications and contracts defined in `ORIGINAL_REQUEST.md`, `PROJECT.md`, `spec_report.md`, and the `SCRIPE_PROFILE_SECURITY_BLUEPRINT.md`.
3. **Deterministic State & Independence:** Each test file and suite is completely self-contained. Suites initialize required auth tokens and mock API intercepts or connect to live seed endpoints without depending on test run order.
4. **Adversarial & Fuzz-Resistant Testing:** Tests verify boundary and edge conditions including cryptographic challenge padding mismatches, biometric sudo TTL expirations, clone detection, high-contrast WCAG violations, and multilingual layout shifts.

### 1.2 Non-Negotiable Test Invariants
- **100% `@core/ui/*` Primitive Verification:** Assert that all interactive elements render with valid design system primitives; no raw unstyled HTML `<button>` or `<input>` tags exist.
- **Signal Lime High Contrast Law:** Assert that any element rendered with `--nx-accent` or `--nx-accent-fill` uses dark ink text (`text-nx-on-fill` / `#0d0d0e`), never white text (`text-white`).
- **Bilingual Localization & Zero Ternaries:** Validate that text labels match i18n dictionaries (`profile.en.ts` and `profile.ar.ts`) with identical keys and zero inline static ternaries (`isAr ? ... : ...`).
- **No SVG Monster Scaling:** Ensure Lucide React icons render with constrained dimensions (`width: 16-20px`, `height: 16-20px`).

---

## 2. Feature Inventory Mapping (6 Modular Views)

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                             SCRIPE SOVEREIGN PROFILE SUITE MAP                              │
├───────────────────┬──────────────────────────────┬──────────────────────────────────────────┤
│ Route             │ View Component               │ Core Architectural Responsibilities      │
├───────────────────┼──────────────────────────────┼──────────────────────────────────────────┤
│ /profile          │ ProfileDossierView           │ Executive Bio, Avatar Drag & Drop,       │
│                   │                              │ Staff Code Badge, Campus Switcher,       │
│                   │                              │ Operational Availability Switch          │
├───────────────────┼──────────────────────────────┼──────────────────────────────────────────┤
│ /profile/security │ ProfileSecurityView          │ WebAuthn L3 Passkey Vault, 3-Tier Wizard,│
│                   │                              │ TOTP 2FA Setup, 10 Backup Codes,         │
│                   │                              │ Password Rotation, Biometric Sudo Mode,  │
│                   │                              │ Nuclear Emergency Lockdown Dialog        │
├───────────────────┼──────────────────────────────┼──────────────────────────────────────────┤
│ /profile/sessions │ ProfileSessionsView          │ Current Workstation Slab & Pulse Badge,  │
│                   │                              │ Active Fleet List, Remote Session Kill,  │
│                   │                              │ Cluster Kill (Revoke All Other Sessions) │
├───────────────────┼──────────────────────────────┼──────────────────────────────────────────┤
│ /profile/activity │ ProfileActivityView          │ SOC2 Compliance Audit Log Ledger,        │
│                   │                              │ Multi-Criteria Filtering (Search, Event, │
│                   │                              │ Outcome), Forensic JSON Drawer, CSV Export│
├───────────────────┼──────────────────────────────┼──────────────────────────────────────────┤
│ /profile/preferences│ ProfilePreferencesView     │ Relay vNext Theme Mode (Dark/Light/Auto),│
│                   │                              │ 4 Club Accent Hues, Density Mode,        │
│                   │                              │ Bilingual EN/AR (RTL) Flip, Timezone     │
├───────────────────┼──────────────────────────────┼──────────────────────────────────────────┤
│ /profile/integrations│ ProfileIntegrationsView   │ Enterprise SSO Identity Federation,      │
│                   │                              │ Developer Personal Access Tokens (PAT),  │
│                   │                              │ Custom Scopes, 1-Time Secret Display     │
└───────────────────┴──────────────────────────────┴──────────────────────────────────────────┘
```

---

## 3. Systematic 4-Tier Test Coverage Methodology

The test suite enforces a comprehensive 4-tier testing hierarchy guaranteeing deep coverage from atomic feature behaviors up to full-system operational workflows.

```
                  ┌────────────────────────────────────────┐
                  │   TIER 4: Real-World Scenarios (3)    │
                  │   Executive Onboarding, Incident       │
                  │   Lockdown, Campus Transfer & PAT      │
                  ├────────────────────────────────────────┤
                  │   TIER 3: Cross-Feature Combos (7)     │
                  │   Passkey+2FA, Cluster Kill+Token Inv, │
                  │   Theme+RTL Flip, Avatar+Bio Sync      │
                  ├────────────────────────────────────────┤
                  │   TIER 2: Boundary & Corner Cases (15) │
                  │   Sudo TTL, Challenge Padding, Clone   │
                  │   Detect, Avatar >3MB, Keyword Guard   │
                  ├────────────────────────────────────────┤
                  │   TIER 1: Feature Coverage (35+)       │
                  │   >=5 Happy-Path Cases per View Across │
                  │   All 6 Sovereign Profile Modules      │
                  └────────────────────────────────────────┘
```

---

### 3.1 Tier 1: Feature Coverage (>=5 Test Cases per View)

#### Feature 1: `ProfileDossierView` (`/profile`)
- **TC-1.1:** Render executive dossier header, personal info form, staff code badge (`#SCR-ADM`), and club affiliation.
- **TC-1.2:** Update personal details (first name, last name, phone number) and assert successful submission feedback.
- **TC-1.3:** Drag-and-drop / select valid avatar image (PNG/JPG $\le 3$MB) with instant local preview and upload.
- **TC-1.4:** Remove profile avatar action and assert revert to user initials fallback badge.
- **TC-1.5:** Toggle operational availability switch ("Active • In Session" to "Standby • Off Duty") and verify instant status change in `ProfileTelemetryHud`.
- **TC-1.6:** Switch active campus via `ProfileRailLayout` campus dropdown and verify operational branch update.

#### Feature 2: `ProfileSecurityView` (`/profile/security`)
- **TC-2.1:** Render passkeys card listing enrolled credentials with device badges (Windows, Apple, YubiKey) and last-used telemetry.
- **TC-2.2:** Execute 3-tier passkey enrollment wizard: select Platform mode, configure device name, complete ceremony, and assert new passkey card appears.
- **TC-2.3:** Execute single passkey revocation and assert removal from credential vault.
- **TC-2.4:** Execute TOTP Two-Factor Authentication activation wizard: display QR code, copy manual base32 secret, submit valid 6-digit verification code.
- **TC-2.5:** Generate and display 10 emergency recovery backup codes with one-click clipboard copy and text file download.
- **TC-2.6:** Execute password rotation form with current password verification, new password complexity rules, and submit.
- **TC-2.7:** Trigger Biometric Sudo Mode step-up modal and verify active sudo badge with countdown timer (`Expires: ...`).
- **TC-2.8:** Open Emergency Account Shield dialog, input required keyword, and trigger nuclear session revocation.

#### Feature 3: `ProfileSessionsView` (`/profile/sessions`)
- **TC-3.1:** Render dedicated Current Workstation slab with green pulse indicator, client browser, OS, and IP address.
- **TC-3.2:** Render Other Active Workstations fleet list displaying remote devices, locations, and connection times.
- **TC-3.3:** Detect and badge administrative impersonation sessions (`@superadmin • Managed Session`).
- **TC-3.4:** Terminate individual remote session via "Kill Session" button and assert immediate removal from list.
- **TC-3.5:** Execute 1-click cluster revocation ("Revoke All Other Sessions") and assert session count decrements to 1.
- **TC-3.6:** Trigger manual sessions list refresh via the header refresh button.

#### Feature 4: `ProfileActivityView` (`/profile/activity`)
- **TC-4.1:** Render SOC2 compliance audit log table with event type, timestamp, IP address, user-agent, and status pill badges.
- **TC-4.2:** Filter audit ledger using full-text search input (filtering by IP address and event keywords).
- **TC-4.3:** Filter audit ledger using Event Type dropdown (e.g. `LoginSuccess`, `PasskeyRegistered`, `PasswordChanged`).
- **TC-4.4:** Filter audit ledger using Outcome dropdown (`All Outcomes`, `Success Only`, `Failures Only`).
- **TC-4.5:** Click an audit row to open the slide-out `ForensicPayloadDrawer` displaying syntax-highlighted raw JSON metadata.
- **TC-4.6:** Copy forensic JSON payload to clipboard and trigger formatted `.json` file download.
- **TC-4.7:** Trigger CSV export button and assert download of formatted audit trail spreadsheet.

#### Feature 5: `ProfilePreferencesView` (`/profile/preferences`)
- **TC-5.1:** Toggle Relay vNext Theme Mode between Tactical Dark (`#050506`), Clean Light (`#f7f8f5`), and System Auto, verifying document theme classes.
- **TC-5.2:** Select each of the 4 Club Accent Hue swatches (Signal Lime, Electric Emerald, Tactical Cyan, Amber Gold) and verify `data-accent` attribute updates.
- **TC-5.3:** Switch interface density between Comfortable and Compact, verifying `data-density` attribute persistence.
- **TC-5.4:** Switch bilingual locale between English (LTR) and العربية (RTL), verifying `dir="rtl"` attribute and Arabic UI copy.
- **TC-5.5:** Select regional operational timezone from dropdown (Cairo, Riyadh, Dubai, London, New York) and verify setting persistence.

#### Feature 6: `ProfileIntegrationsView` (`/profile/integrations`)
- **TC-6.1:** Render connected enterprise SSO Identity Providers (Google Workspace, Microsoft Entra ID, Apple ID) with status badges.
- **TC-6.2:** Execute disconnect/unlink action on linked external identity provider with confirmation dialog.
- **TC-6.3:** Render Developer Personal Access Tokens (PAT) list showing masked prefix (`scr_pat_*`), authorized scopes, and expiration.
- **TC-6.4:** Open PAT generator dialog, enter token name, select expiration TTL, configure granular scopes (`academy:read`, `tactics:read`, `pitch:write`), and generate.
- **TC-6.5:** Display one-time plaintext secret key with security warning banner and one-click copy to clipboard.
- **TC-6.6:** Revoke active personal access token and assert immediate removal from integrations view.

---

### 3.2 Tier 2: Boundary & Corner Cases

- **TC-2.B01 [Phone Validation Boundary]:** Entering malformed phone number (e.g. "abc", too short) blocks profile submission and renders localized error `profile.errors.phoneInvalid`.
- **TC-2.B02 [Avatar Size Limit Boundary]:** Attempting to upload image $> 3$MB rejects upload with size threshold warning.
- **TC-2.B03 [Avatar MIME Type Boundary]:** Attempting to select invalid file types (e.g. `.exe`, `.pdf`, `.zip`) rejects selection.
- **TC-2.B04 [Lockdown Keyword Case Guard]:** Entering lowercase `"lockdown"` or incorrect phrase in `EmergencyLockdownDialog` keeps the "Execute Global Lockdown" button strictly disabled.
- **TC-2.B05 [Biometric Sudo TTL Expiration]:** Sudo authorization expires after 300 seconds; subsequent privileged action returns 401 SudoExpired and re-opens `BiometricSudoModal`.
- **TC-2.B06 [WebAuthn Challenge Padding Normalization]:** Client returns unpadded Base64URL challenge (`...HyJF3w`); server dual-index cache normalizes padding to match stored entry without 401 expiration error.
- **TC-2.B07 [Authenticator Clone Detection]:** Authenticator assertion returning duplicate or declining `SignatureCounter` flags potential cloned key and rejects assertion.
- **TC-2.B08 [Resident Key Discoverable Credential]:** Initiating login with empty username activates discoverable passkey flow with empty `allowCredentials: []`.
- **TC-2.B09 [2FA TOTP Code Length & Format]:** Entering fewer than 6 digits or non-numeric characters blocks TOTP verification.
- **TC-2.B10 [Password Complexity Boundary]:** New password missing uppercase letter, number, or special character keeps requirement checklist marked red and blocks submit.
- **TC-2.B11 [Audit Log Zero Search Results]:** Submitting query with no matching records displays empty state without table breakdown or JavaScript errors.
- **TC-2.B12 [Audit Log Pagination Ceiling]:** Requesting $> 100$ items is constrained to `pageSize = 100` preventing memory exhaustion.
- **TC-2.B13 [PAT Empty Name Guard]:** Submitting PAT generator form with empty or whitespace-only name keeps "Generate Token" button disabled.
- **TC-2.B14 [Revocation Non-Existent Session]:** Revoking an already expired or non-existent tokenId is handled gracefully with an error toast without crashing the view.
- **TC-2.B15 [Signal Lime High-Contrast Law]:** Elements styled with Signal Lime (`--nx-accent-fill` / `#c6ff00`) are verified to use dark ink text (`text-nx-on-fill`), maintaining $> 12:1$ WCAG AAA contrast ratio.

---

### 3.3 Tier 3: Cross-Feature Combinations

- **TC-3.C01 [Passkey + 2FA Simultaneous Enforcement]:** Admin with registered Passkey and `IsTwoFactorEnabled = true` authenticates via Passkey; verifier returns `Requires2FA: true` and presents TOTP challenge rather than bypassing multi-factor policy.
- **TC-3.C02 [Cluster Session Revocation + Token Invalidation]:** Triggering "Revoke All Other Sessions" in Tab A immediately invalidates active refresh token in Tab B, redirecting Tab B to login upon next API interaction.
- **TC-3.C03 [Theme Mode Change + LTR/RTL Layout Flip]:** Switching to Light Theme and Arabic language simultaneously applies `.light` class and `dir="rtl"` without broken CSS alignment or text collision on `ProfileRailLayout`.
- **TC-3.C04 [Avatar Upload + Bio Edit Single Session]:** Uploading a new avatar and editing name/phone in the same session persists both changes cleanly without race conditions.
- **TC-3.C05 [PAT Creation + Audit Trail Emission]:** Generating a new PAT token in `ProfileIntegrationsView` emits an immutable `AuditEventTypes.PersonalAccessTokenCreated` record visible in `ProfileActivityView`.
- **TC-3.C06 [Campus Switcher + Telemetry HUD Synchronization]:** Switching active facility in `ProfileRailLayout` immediately updates `activeBranchName` displayed in `ProfileTelemetryHud`.
- **TC-3.C07 [Emergency Lockdown + Global Session Purge]:** Executing "LOCKDOWN" revokes all active sessions in `ProfileSessionsView` and forces immediate redirect to `/login`.

---

### 3.4 Tier 4: Real-World Application Scenarios

#### Scenario 1: Executive Onboarding & Hardening Journey
- **Flow:**
  1. New Club Director navigates to `/profile`.
  2. Completes Executive Dossier: sets full name, phone number, uploads official club avatar.
  3. Navigates to `/profile/security`: enrolls workstation passkey via Platform Authenticator.
  4. Activates TOTP Two-Factor Authentication: scans QR code, enters verification code, copies and downloads 10 emergency backup codes.
  5. Navigates to `/profile/preferences`: activates Tactical Dark theme, Signal Lime accent, and Cairo timezone.
  6. Verifies `ProfileTelemetryHud` reflects updated Security Posture score (95% Hardened) and Active status.

#### Scenario 2: SOC2 Security Incident Investigation & Nuclear Lockdown
- **Flow:**
  1. Club Security Officer detects suspicious activity and navigates to `/profile/sessions`.
  2. Inspects Other Active Workstations: detects anomalous session from unrecognized IP.
  3. Kills the suspicious remote session individually.
  4. Navigates to `/profile/activity`: filters audit records by `Outcome: Failed` and suspect IP.
  5. Opens `ForensicPayloadDrawer`: inspects raw JSON telemetry, copies record for incident ticket.
  6. Navigates to `/profile/security`: triggers Emergency Account Shield, enters `"LOCKDOWN"`, revoking all active sessions across all devices.

#### Scenario 3: Staff Campus Transfer & Automation Setup
- **Flow:**
  1. Head Academy Coach transfers from Central HQ to North Campus.
  2. Uses Campus Switcher in `ProfileRailLayout` to switch active operational node.
  3. Navigates to `/profile/security`: rotates password with new complexity credentials.
  4. Navigates to `/profile/integrations`: links Google Workspace enterprise account.
  5. Generates Personal Access Token (`scr_pat_*`) for pitch-side video analysis script with `tactics:read` and `pitch:write` scopes.
  6. Copies one-time secret key and confirms token appears in active tokens list.

---

## 4. Test Suite Execution & Runner Architecture

### 4.1 Directory Topology
```
SCRIPE-Frontend/tests/e2e/profile/
├── fixtures/
│   ├── profile-mock-data.ts        # Deterministic fixtures for Profile, Sessions, Audit, Passkeys
│   └── test-helpers.ts             # Auth interceptors, WebAuthn mocks, theme validators
├── playwright.config.ts            # Self-contained Playwright test configuration
├── profile-dossier.spec.ts         # Feature 1 tests (Dossier, Bio, Avatar, Availability, Campus)
├── profile-security.spec.ts        # Feature 2 tests (Passkeys, 2FA, Backup codes, Password, Sudo)
├── profile-sessions.spec.ts        # Feature 3 tests (Current workstation, Remote kill, Cluster kill)
├── profile-activity.spec.ts        # Feature 4 tests (Audit ledger, Search/Filter, Forensic drawer, CSV)
├── profile-preferences.spec.ts     # Feature 5 tests (Theme, Accent hues, Density, EN/AR RTL, Timezone)
├── profile-integrations.spec.ts    # Feature 6 tests (SSO federation, PAT generator, Scopes, Revoke)
└── profile-cross-tier.spec.ts      # Tier 2, Tier 3, and Tier 4 real-world scenarios
```

### 4.2 Runner Commands
```bash
# Run all profile E2E suites via dedicated Playwright config
pnpm --dir SCRIPE-Frontend exec playwright test --config tests/e2e/profile/playwright.config.ts

# Run specific view suite
pnpm --dir SCRIPE-Frontend exec playwright test --config tests/e2e/profile/playwright.config.ts profile-dossier.spec.ts
pnpm --dir SCRIPE-Frontend exec playwright test --config tests/e2e/profile/playwright.config.ts profile-security.spec.ts
pnpm --dir SCRIPE-Frontend exec playwright test --config tests/e2e/profile/playwright.config.ts profile-sessions.spec.ts
pnpm --dir SCRIPE-Frontend exec playwright test --config tests/e2e/profile/playwright.config.ts profile-activity.spec.ts
pnpm --dir SCRIPE-Frontend exec playwright test --config tests/e2e/profile/playwright.config.ts profile-preferences.spec.ts
pnpm --dir SCRIPE-Frontend exec playwright test --config tests/e2e/profile/playwright.config.ts profile-integrations.spec.ts
pnpm --dir SCRIPE-Frontend exec playwright test --config tests/e2e/profile/playwright.config.ts profile-cross-tier.spec.ts

# Headed mode for visual debugging
pnpm --dir SCRIPE-Frontend exec playwright test --config tests/e2e/profile/playwright.config.ts --headed

# Via SCRIPE CLI
scripe e2e tests/e2e/profile
```

---

## 5. Traceability Matrix & Metric Target

| Feature / View | Tier 1 (Happy Path) | Tier 2 (Boundary/Edge) | Tier 3 (Cross-Feature) | Tier 4 (Real-World) | Total Target |
|---|---|---|---|---|---|
| View 1: Dossier | 6 | 3 | 2 | 2 | 13 |
| View 2: Security | 8 | 5 | 2 | 2 | 17 |
| View 3: Sessions | 6 | 2 | 2 | 2 | 12 |
| View 4: Activity | 7 | 2 | 1 | 2 | 12 |
| View 5: Preferences | 5 | 2 | 1 | 1 | 9 |
| View 6: Integrations | 6 | 1 | 1 | 1 | 9 |
| **Total Test Cases** | **38** | **15** | **9** | **10** | **72** |
