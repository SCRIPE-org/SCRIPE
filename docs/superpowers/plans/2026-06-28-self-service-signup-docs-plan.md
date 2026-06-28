# Self-Service Signup & B2B2C Onboarding Plan

We will add a new documentation page and translations dedicated to the B2B2C Self-Service Signup Saga, detailing the 2-phase orchestration, billing integration, safety validations, and rollback compensation flows.

## Proposed Changes

### Documentation Portal

#### [NEW] [self-service-signup.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/content/features/self-service-signup.ts)
- Implement a detailed content structure showing:
  - **Phase 1 (Identity):** Subdomain validation, reserved subdomain list, password hashing, Tenant + TenantSettings auto-provisioning, Super Admin/Default role creation, and Admin owner account activation.
  - **Phase 2 (Entitlements):** Edition resolve, checkout mode routing (free, trial, checkout), Stripe checkout session generation, attachment, and compensation/abandonment handlers.
  - **Email Verification Tickets:** OTP verification, HMAC-signed token validation, and expiry.
  - **Saga Flowchart:** A multi-node flowchart showing the validation gates, phase steps, Stripe redirect, and compensation/abandonment paths.

#### [MODIFY] [registry.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/content/registry.ts)
- Register `self-service-signup.ts` import.

#### [MODIFY] [navigation.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/data/navigation.ts)
- Add "Self-Service Signup" to the sidebar list under "Features".

### Localization Parity

#### [MODIFY] [locales/pages/features/{en|ar|fr|es|de|ru|zh}.ts](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/docs/src/locales/pages/features/en.ts)
- Add `selfServiceSignup` block containing translations for all section titles and intro keys across all 7 translation files with 100% key parity.

---

## Verification Plan

### Automated Checks
- Run `scripe validate-locales` to check key parity.
- Run `scripe build frontend` to check Turbopack compilation.
