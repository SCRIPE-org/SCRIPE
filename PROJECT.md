# Project: SCRIPE Profile & Security Suite Transcendence & Enterprise Account Settings Expansion

## Architecture
- **Backend**: .NET 10 Modular Monolith, Clean Architecture 3-project setup (`Identity.Domain`, `Identity.Application`, `Identity.Infrastructure`), AstraFlow CQRS with `Result<T>`, ADR-040 Idempotency policy with ambient keys (`BE-035`), schema isolation (`identity.*`), WebAuthn Level 3 FIDO2 challenge-response engine with dual-index cache (`stdBase64` and `b64Url`), automated EF Core tenant isolation query filters via `BaseDbContext`.
- **Frontend**: Next.js 16 (App Router with Turbopack), React 19, Tailwind CSS 3.4.17, Nexus Design Token System (`--nx-*`), mandatory `@core/ui/*` primitives, strict MVVM data flow (`View -> ViewModel -> Repository -> Service -> IApiService`), bilingual localization with 100% key parity and zero static inline ternaries.
- **Dual Track Architecture**:
  * **Implementation Track**: Toolchain Blocker Resolution (M1) -> Backend Identity & Security Engine Parity (M2) -> Frontend Sovereign Profile & Security Suite Transcendence (M3).
  * **E2E Testing & Review Track**: Opaque-box requirement-driven test suite (Tiers 1-4) + Real Browser Playwright automation with full-resolution PNG screenshots + Multi-Disciplinary Review Sign-Offs (Backend, Frontend, UI/UX, Security, QA) (M4).

---

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Toolchain & Turbopack Blocker Resolution | Resolve tailwindcss version mismatch between package.json (3.4.17) and pnpm-lock.yaml (4.3.3), repair junction pointing to `.pnpm/tailwindcss@3.4.17`, verify clean `scripe build frontend` and `scripe build backend` | M1 | ORIGINAL_REQUEST R1 |
| 2 | WebAuthn Level 3 FIDO2 Handshake & Security | Verify challenge-response handshake, dual-index challenge caching (`stdBase64` and `b64Url`), Base64URL padding normalization, attestation verification, clone detection via `SignatureCounter`, biometric sudo token issuance | M2 | BLUEPRINT §1 |
| 3 | Passkey Credential Lifecycle Management | Enforce CRUD operations on passkeys: list registered credentials, rename label, remove credential with sudo authorization check | M2 | BLUEPRINT §2 |
| 4 | Two-Factor Authentication TOTP Lifecycle | TOTP enrollment with QR code, 6-digit confirmation, disable with sudo verification, generation and verification of 10 single-use emergency backup recovery codes | M2 | BLUEPRINT §2 |
| 5 | Workstation Session Fleet Control | List all active sessions with device/telemetry info and current session indicator, revoke single session by tokenId, 1-click cluster kill (`RevokeAllOtherSessions`) | M2 | BLUEPRINT §3 |
| 6 | SOC2 Security Audit Activity Log | Security event streaming, query filters (IP, actor, event type, outcome), formatted JSON forensic drawer payload, client/server CSV export | M2 | BLUEPRINT §4 |
| 7 | Executive Profile Dossier & Avatar Lifecycle | Profile retrieval (`GET /me`), update details (`PUT /me`), avatar image upload (`POST /me/avatar`), avatar deletion (`DELETE /me/avatar`) with audit logging | M2 | BLUEPRINT §2 |
| 8 | Identity Account Parity (Admin & User) | Ensure self-service account, security, and session endpoints operate seamlessly across both Admin and Client User identities without 403 Forbidden | M2 | Backend Survey |
| 9 | ADR-040 Idempotency & Tenant Query Filters | Ensure all mutating CQRS commands implement `IIdempotentCommand` with ambient key resolution (`Rule BE-035`) and automated global tenant query filters | M2 | Monorepo Law |
| 10 | Sovereign Profile Console Shell & Rail Layout | App Router layout at `src/app/(account)/profile/layout.tsx` hosting `ProfileTelemetryHud` and `ProfileRailLayout` with reactive active tab navigation | M3 | BLUEPRINT §2 |
| 11 | View 1: `ProfileDossierView` | Executive personal info form, drag-and-drop avatar uploader with instant preview, club affiliation badge, operational availability toggle | M3 | BLUEPRINT §2 |
| 12 | View 2: `ProfileSecurityView` | Passkey vault card list, 3-card enrollment modal, 2FA wizard modal, password change form with live rule validation, biometric sudo modal, emergency lockdown dialog | M3 | BLUEPRINT §2 |
| 13 | View 3: `ProfileSessionsView` | Dedicated Current Workstation telemetry slab with pulse badge, Other Active Sessions list, single session kill, cluster revocation button | M3 | BLUEPRINT §3 |
| 14 | View 4: `ProfileActivityView` | Security event audit table, IP/actor/outcome filters, slide-out `ForensicPayloadDrawer` with JSON payload copy, CSV export | M3 | BLUEPRINT §4 |
| 15 | View 5: `ProfilePreferencesView` | Relay vNext Theme Mode (Dark/Light/System), 4 club accent hues (Signal Lime, Electric Emerald, Tactical Cyan, Executive Amber), UI density selector, timezone picker | M3 | BLUEPRINT §5 |
| 16 | View 6: `ProfileIntegrationsView` | Connected SSO Identity Providers (Google, Microsoft, Apple) link/unlink, Developer Personal Access Tokens (PAT) management | M3 | BLUEPRINT §6 |
| 17 | Design System Primitives Compliance | Enforce 100% `@core/ui/*` primitives: replace raw HTML `<button>` elements in `ForceChangePasswordView.tsx` with `<Button>` from `@core/ui/button` | M3 | Frontend Survey |
| 18 | Nexus Token & Flat Matte Card Anatomy | Eliminate resting `shadow-xs` across profile layout and cards, map surfaces to `--nx-ground`/`--nx-surface`/`--nx-raised`, replace raw palette colors (`emerald-500`, `amber-500`) with semantic status tokens (`success`, `warning`) | M3 | Frontend Survey |
| 19 | Bilingual Localization Parity & Zero Ternaries | 100% EN/AR key parity in `profile.en.ts` and `profile.ar.ts`, eliminate hardcoded status literals in `ProfileActivityView.tsx` via `profile.activity.outcomeSuccess` and `outcomeFailed` | M3 | Frontend Survey |
| 20 | Requirement-Driven E2E Test Suite | Design and verify opaque-box test cases across Tiers 1-4 for all 6 profile views and security workflows, publishing `TEST_READY.md` | M4 | Project Pattern |
| 21 | Real Browser Automation & Screenshot Evidence Pack | Execute live browser automation (Playwright), verify end-to-end user journeys against live API/UI, capture full-resolution PNG screenshots into artifact bundle | M4 | ORIGINAL_REQUEST R4 |
| 22 | Multi-Disciplinary Review & Verification Sign-Offs | Formal sign-offs from Backend Reviewer, Frontend Reviewer, UI/UX Expert, OWASP Security Auditor, QA Test Lead, and Forensic Auditor (`teamwork_auditor`) with universal `scripe check` | M4 | ORIGINAL_REQUEST R4 |

---

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Toolchain & Turbopack Blocker Resolution | Feature 1 (Resolve tailwindcss lockfile discrepancy, repair junction, verify `scripe build frontend` & `scripe build backend`) | none | DONE |
| M2 | Backend Identity & Security Engine Parity | Features 2, 3, 4, 5, 6, 7, 8, 9 (WebAuthn FIDO2, passkey CRUD, 2FA, session fleet, audit log, self-service endpoints, ADR-040 idempotency) | M1 | IN_PROGRESS |
| M3 | Frontend Sovereign Profile & Security Suite Transcendence | Features 10, 11, 12, 13, 14, 15, 16, 17, 18, 19 (6 modular views, `@core/ui/*` primitives, Nexus tokens, card anatomy, bilingual EN/AR parity) | M1 | IN_PROGRESS |
| M4 | E2E Testing, Real Browser Verification & Multi-Disciplinary Review Pipeline | Features 20, 21, 22 (Requirement-driven E2E tests, live browser screenshots, Backend/Frontend/UI-UX/Security reviews, forensic audit, `scripe check`) | M2, M3 | PLANNED |

---

## Interface Contracts
### Passkey Handshake Contracts
- `POST /api/v1/auth/passkeys/registration/begin` -> `PasskeyRegistrationOptionsResponse`
- `POST /api/v1/auth/passkeys/registration/complete` -> `Result<PasskeyDto>`
- `POST /api/v1/auth/passkeys/authentication/begin` -> `PasskeyAuthenticationOptionsResponse`
- `POST /api/v1/auth/passkeys/authentication/verify` -> `Result<AuthResponse>`
- `POST /api/v1/auth/passkeys/sudo-verify` -> `Result<SudoTokenResponse>` (5-min token)
- `DELETE /api/v1/auth/passkeys/{id}` -> `Result`

### Session Management Contracts
- `GET /api/v1/auth/admin/sessions` (and `/auth/me/sessions`) -> `List<WorkstationSessionDto>`
- `DELETE /api/v1/auth/admin/sessions/{tokenId}` -> `Result`
- `POST /api/v1/auth/admin/sessions/revoke-all` -> `Result<RevokeAllSessionsResponse>`

### Profile Dossier Contracts
- `GET /api/v1/Admins/me` (and `/api/v1/auth/me`) -> `AdminProfileDto`
- `PUT /api/v1/Admins/me` (and `/api/v1/auth/me`) -> `Result<AdminProfileDto>`
- `POST /api/v1/Admins/me/avatar` -> `Result<AvatarUploadResponse>`
- `DELETE /api/v1/Admins/me/avatar` -> `Result`

---

## Code Layout & File Boundaries
- **Milestone 1 Exclusive Files**:
  - `SCRIPE-Frontend/package.json`
  - `SCRIPE-Frontend/pnpm-lock.yaml`
  - `SCRIPE-Frontend/node_modules/tailwindcss`
  - `SCRIPE-Frontend/node_modules/tailwindcss-animate`
- **Milestone 2 Exclusive Files**:
  - `SCRIPE-Backend/src/Modules/Identity/**`
  - `SCRIPE-Backend/src/Host/API/Controllers/Auth/**`
  - `SCRIPE-Backend/src/Host/API/Controllers/Identity/**`
- **Milestone 3 Exclusive Files**:
  - `SCRIPE-Frontend/src/app/(account)/profile/**`
  - `SCRIPE-Frontend/src/modules/shared/profile/**`
  - `SCRIPE-Frontend/src/modules/shared/auth/signin/**`
- **Milestone 4 Exclusive Files & Artifacts**:
  - `TEST_INFRA.md`
  - `TEST_READY.md`
  - `tests/**` (E2E Playwright test specs)
  - `SCRIPE_PROFILE_EVIDENCE_PACK/**` (Screenshots, audit logs, review reports)
