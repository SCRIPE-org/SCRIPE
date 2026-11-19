# Design Specification — Multi-Tenant SSO UX, All-Tenant Verification, 6-Phase Security Audit, Architecture Review & SCRIPE CLI Evolution

> **Date:** 2026-11-19  
> **Scope:** `SCRIPE-Backend`, `SCRIPE-Frontend`, `SCRIPE-Dev-Tools/scripe-cli`, `SCRIPE-Docs-Portal` (`/archify`), and full 6-phase `/security-audit`

---

## 1. Login Page SSO Button Layout (Smart Adaptive Hierarchy)

- **1 Provider:** Full-width (`gridTemplateColumns: "minmax(0, 1fr)"`).
- **2 Providers:** Always side-by-side 2-column grid (`gridTemplateColumns: "repeat(2, minmax(0, 1fr))"`), aligning visually with the 2×2 alternative auth methods grid (`Magic link` / `Passkey` / `Phone` / `QR Code`) above it.
  - Clean brand icon (`<BrandIcon>` or resolved custom icon) + compact label (`Google`, `Microsoft`, `Apple`, `GitHub`, `Facebook`, or custom `buttonLabel`).
  - Remove the redundant small circular color dot inside `<SsoButton>` (`buttonColor` remains used on hover border/subtle glow).
- **3+ Providers:**
  - Any Organization-scoped provider (`scope === "organization"`) renders as a full-width hero button (`col-span-2`) at the top with the crisp `[Org]` scope badge (`border-nx-accent/40 bg-nx-accent-wash text-nx-accent`).
  - Global providers render below in a balanced 2-column grid (`repeat(2, minmax(0, 1fr))`), with a single trailing odd global button spanning `col-span-2` only if the global count is odd.
- **Resilience & Accessibility:**
  - Error alerts include `role="alert"`.
  - Pre-auth SSO discovery (`useSsoProviders.ts`) captures errors (such as `429 Too Many Requests` or transient failure) and exposes `discoveryError` + `retryProviders()` so `SsoProviderButtons` displays a subtle accessible retry bar without blocking credential login.

---

## 2. Multi-Tenant Dev Seeding & All-Tenant Screenshot Coverage

Preserve all 6 canonical seeded clubs plus Platform Root and Unknown fail-closed states, configuring realistic IdP policies across them in `IdentityDevDataSeeder`:

| Tenant / Domain | Mode | Seeded Identity Providers | Visual Verification Target |
|---|---|---|---|
| **Platform Root (`localhost:3000/login`)** | Global | Google Workspace SSO, Microsoft Entra ID | 2 Global side-by-side buttons |
| **`AHLY` (`?_tenant=AHLY`, `ahly.localhost:3000/login`)** | `inherit` | `ahly-okta` (`OIDC`, `Sign in with Ahly Corporate ID`, `#D32F2F`) + Google + Microsoft | 1 Org Hero full-width + 2 Global side-by-side; plus `custom` mode capture |
| **`CITY` (`?_tenant=CITY`, `city.localhost:3000/login`)** | `inherit` | Global Google + Microsoft | 2 Global side-by-side buttons + City branding |
| **`FALCON` (`?_tenant=FALCON`, `falcon.localhost:3000/login`)** | `custom` | `falcon-entra` (`OIDC`, `Sign in with Falcons SSO`, `#E5A93C`) | 1 Custom-Only Org button (`0` global leakage) |
| **`APEX` (`?_tenant=APEX`, `apex.localhost:3000/login`)** | `inherit` | Global Google + Microsoft | 2 Global side-by-side buttons + Apex branding |
| **`COMMUNITY` (`?_tenant=COMMUNITY`, `community.localhost:3000/login`)** | `inherit` | Global Google + Microsoft | 2 Global side-by-side buttons + Community AR/EN branding |
| **`ACFC` (`?_tenant=ACFC`, `acfc.localhost:3000/login`)** | `inherit` | `acfc-saml` (`SAML`, `Sign in with ACFC SAML ID`, `#FACC15`) + Google + Microsoft | 1 SAML Org Hero + 2 Global side-by-side + ACFC gold crest branding |
| **Unknown (`?_tenant=UNKNOWN_999`)** | Fail-Closed | None | Clean `Organization Not Found`, `0` SSO buttons leaked |

---

## 3. Deferred Backend, Frontend & Next.js Remediations

- **Backend Rate Limits & Pre-Checks:**
  - `OidcClientController`: Apply `[EnableRateLimiting("read-api")]` to `GetAdminProviders` and `GetUserProviders` (keeping `[EnableRateLimiting("Login")]` on `Challenge`, `Callback`, etc.).
  - `RateLimitingConfiguration`: Increase `PasskeyAuthLimit` default from `5` to `12` per 15 minutes so multi-step WebAuthn ceremonies + retries succeed smoothly.
  - `AdminRepository.UsernameExistsAsync`: Query `DbSet.IgnoreQueryFilters().AsNoTracking()` with `!a.IsDeleted` matching global `IX_Admins_Username`.
  - `IRoleRepository` / `RoleRepository` / `CreateRoleCommandHandler`: Add explicit `Guid? tenantId` overload for `CodeExistsAsync` using `IgnoreQueryFilters()` when Platform Admin creates a role targeting an explicit tenant.
- **Frontend Admin IdP & Accessibility Polish:**
  - `tenants.en.ts` & `tenants.ar.ts`: Fix `"Require2FA"` -> `"Require 2FA"` and descriptive `"Password Expiry Help"` copy with full EN/AR parity.
  - `IdentityProviderDetailView.tsx` & `SSOButtonPreview.tsx`: Unify to one live, non-dimmed preview using `<BrandIcon>`, `buttonColor` hover border, and `useResolvedFileUrl(unresolveFileUrl(...))`; add `rtl:rotate-180` on `<ArrowLeft>`.
  - `IdentityProviderCard.tsx`: Render `<BrandIcon>` fallback parity, `min-w-0` truncation safety, and hex regex guard on `brandColor`.
  - `IdentityProviderFormSections.tsx`: Match `id="idp-color"`, swatch `aria-label` + active ring, Access Control `<Switch>` `id`/`htmlFor`/`aria-label`, and `dir="ltr"` on technical fields in AR RTL.
  - `IdentityProvidersView.tsx`: Add `aria-pressed` on filter pills and distinct 0-match filter empty state with "Clear filters" action.
  - `DelegationScopeChecklistField.tsx`: Replace native `<label>` with `@core/ui/label`.
- **Next.js Dependency Hygiene:**
  - Remove stray `"next-server": "^9.0.5"` and mismatched `"eslint-config-next"` from `SCRIPE-Frontend/package.json`; validate latest stable patched `next` 16.4.x with full `pnpm run build` + prerender + Vitest (or cleanly restore `16.4.2` if upstream `workStore` prerender issue persists).

---

## 4. SCRIPE CLI Evolution (`SCRIPE-Dev-Tools/scripe-cli`)

- Fix global `--confirm` option propagation in `dbResetCommand` (and audit any sibling commands) using `cmd.optsWithGlobals()`.
- Fix `checkBackendCoverage` in `src/utils/coverage-checker.ts` to deduplicate Cobertura `<line>` records by `(className, lineNumber)` keeping `Math.max(hits)` across all test assemblies.
- Update `healthCommand` default URL to `http://localhost:5035`, add `--no-browser` to `dev backend`, and add `--project <browser>` to `e2eCommand`.
- Add regression tests in `SCRIPE-Dev-Tools/scripe-cli/tests/`, run `pnpm test`, `pnpm build`, `pnpm run export:manifest`, and update `.agents/rules/cli-tools.md`.

---

## 5. Full 6-Phase `/security-audit` & `/scripe-architecture-review`

- Execute the complete 6-phase `/security-audit` workflow in `C:/Users/seifmoustafa/security-audit-skill/SCRIPE/run-1` (strict write isolation, validated `findings.json`, validated `coverage-ledger.json`, `REPORT.md`, `FINDINGS-DETAIL.md`, `NEEDS-VALIDATION.md`) plus `/scripe-architecture-review`.
- Remediate 100% of confirmed vulnerabilities, architectural violations, or UX defects, re-run verification gates (`scripe check`, `scripe arch-check`, `scripe test --all`, all-tenant Playwright E2E + visual UX sign-off, Archify SSOT), and deliver final PM-approved artifacts.
