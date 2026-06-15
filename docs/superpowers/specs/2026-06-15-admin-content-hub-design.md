# Admin Content Hub Design
**Date:** 2026-06-15  
**Stream:** B

## Scope
Two sub-systems with zero existing admin UI:
- **B1** — Onboarding Questions enhanced editor (options + conditions UI)
- **B2** — Welcome Content / Trust Marks / Customer Logos full admin CRUD

---

## B1: Onboarding Questions Enhanced Editor

### What Exists
- Backend CRUD commands for `OnboardingQuestion` (create, update, delete, reorder)
- Frontend: `OnboardingQuestionsCatalogView` — basic table with key/label/type
- No option management, no condition editor, no live preview

### Backend Additions

**CreateOnboardingAnswerOptionCommand**  
`POST /api/v1/admin/entitlements/onboarding/questions/{questionId}/options`  
Fields: `value (string), labelEn, labelAr, iconKey?, signalWeight (decimal 0–1), sortOrder, isSystem`

**UpdateOnboardingAnswerOptionCommand**  
`PUT /api/v1/admin/entitlements/onboarding/questions/{questionId}/options/{optionId}`  
Updates: labelEn, labelAr, iconKey, signalWeight, sortOrder, isActive

**DeleteOnboardingAnswerOptionCommand**  
`DELETE /api/v1/admin/entitlements/onboarding/questions/{questionId}/options/{optionId}`  
Soft-delete. Blocked if `isSystem = true`.

**UpdateOnboardingQuestionConditionCommand**  
`PUT /api/v1/admin/entitlements/onboarding/questions/{questionId}/condition`  
Updates: `{ conditionQuestionKey: string | null, conditionValue: string | null }` (null = no condition)

**ReorderOnboardingQuestionsCommand**  
`PUT /api/v1/admin/entitlements/onboarding/questions/reorder`  
Body: `{ orderedIds: string[] }` — sets sortOrder by array position

**GetOnboardingQuestionDetailQuery**  
`GET /api/v1/admin/entitlements/onboarding/questions/{questionId}`  
Returns full question with all options (including soft-deleted for audit display), condition info.

### Frontend: 3-Panel Layout

Replace `OnboardingQuestionsCatalogView` with `OnboardingQuestionsEditorView`:

**Left Sidebar (260px):** Question list
- Each row: drag handle (reorder), key slug, type icon, enable/disable toggle, option count
- `[+ Add Question]` button at top
- Active question highlighted

**Center Panel (flexible):** Question editor drawer (inline, not a modal)
- Fields: key (read-only if isSystem), labelEn, labelAr, question type, sortOrder, isActive
- Condition section: "Show this question when [question key] is [value]" — single condition per question, dropdown to pick question key, then dropdown to pick its values
- Options sub-list: each option row has drag handle, value, labelEn, labelAr, signalWeight, iconKey, isActive, delete button
- `[+ Add Option]` inline form at bottom of options list
- System options (isSystem=true) show lock icon, can't delete

**Right Panel (320px):** Live preview
- Shows the actual signup wizard step as it renders for a user (same component as signup)
- Updates on every edit (no save needed to see preview)
- EN/AR language toggle at top

### Localization Additions
```
entitlements.onboarding.questions.options.labelEn, .labelAr, .value, .signalWeight
entitlements.onboarding.questions.options.addOption, .deleteOption
entitlements.onboarding.questions.condition.label, .questionPlaceholder, .valuePlaceholder
entitlements.onboarding.questions.preview.title
```

---

## B2: Welcome Content / Trust Marks / Customer Logos Admin

### What Exists
- Domain entities with all fields (seeder only, no admin CRUD at all)
- `GetSignupWelcomeContentQuery` (read-only, public endpoint)
- `SignupWelcomeContentSeeder`: 1 content row, 4 trust marks, 6 logos

### Backend: All-New Admin CRUD

**Welcome Content (singleton row — update only, no create/delete):**  
`UpdateSignupWelcomeContentCommand`  
`PUT /api/v1/admin/entitlements/signup-content/welcome`  
Fields: headlineEn, headlineAr, subcopyEn, subcopyAr, ctaLabelEn, ctaLabelAr, trustedByCount, trustedByLabelEn, trustedByLabelAr, isActive

**Trust Marks:**  
`CreateSignupTrustMarkCommand` — POST  
`UpdateSignupTrustMarkCommand` — PUT /{id}: label EN/AR, iconKey, assetUrl, sortOrder, isActive, isRealData  
`DeleteSignupTrustMarkCommand` — DELETE /{id} (soft-delete, blocked if isSystem=true)  
`ReorderSignupTrustMarksCommand` — PUT /reorder: `{ orderedIds }`  
Endpoint prefix: `/api/v1/admin/entitlements/signup-content/trust-marks`

**Customer Logos:**  
`CreateSignupCustomerLogoCommand` — POST  
`UpdateSignupCustomerLogoCommand` — PUT /{id}: name, assetUrl, sortOrder, isActive, isRealData  
`DeleteSignupCustomerLogoCommand` — DELETE /{id} (soft-delete, blocked if isSystem=true)  
`ReorderSignupCustomerLogosCommand` — PUT /reorder  
Endpoint prefix: `/api/v1/admin/entitlements/signup-content/customer-logos`

**Get Admin Welcome Content Query:**  
`GET /api/v1/admin/entitlements/signup-content` — returns all: welcome row, trust marks (incl. isRealData), logos, current mode  
Returns the Mode flag from application config/settings table.

**SetSignupContentModeCommand:**  
`PUT /api/v1/admin/entitlements/signup-content/mode`  
Body: `{ mode: "Seeded" | "Live" }`  
Stores in a new `SignupContentSettings` table (single row) or application settings.  
Validation: `mode = "Live"` requires `≥ 3 trust marks with isRealData = true`.

**New entity: `SignupContentSettings`**  
`{ Mode: "Seeded" | "Live", UpdatedAt }`  
Singleton row (never more than 1). Seeded with `Mode = "Seeded"`.

### Frontend: Split-View Admin

New module at `/entitlements/signup-content` with two tabs: **Welcome Copy** and **Trust & Logos**

**Welcome Copy Tab** — split view (55% editor / 45% live preview):
- Editor: headlineEn/Ar, subcopyEn/Ar, ctaLabelEn/Ar, trustedByCount, trustedByLabelEn/Ar — all inline-editable fields
- EN/AR toggle for the text fields
- `[Save Changes]` button at bottom
- Live preview: renders `SignupWelcomePanel` component (reused from signup) with current values

**Trust & Logos Tab:**
- Trust Marks section: drag-to-reorder list, each row: icon preview, labelEN/AR, kind badge, `isRealData` toggle (green = verified), enable/disable toggle, edit inline, delete (locked if isSystem)
- Customer Logos section: image grid (URL input), enable/disable, isRealData toggle, add/remove, drag reorder
- **Go Live** footer bar:
  - Mode badge: `SEEDED` (amber) or `LIVE` (green)
  - Requirements checklist: "3+ verified trust marks", "1+ active logo"
  - "Switch to Live Mode" button (disabled until requirements met)
  - Confirmation dialog before switching

### Localization Additions
```
entitlements.signupContent.welcome.headline, .subcopy, .ctaLabel, .trustedByCount
entitlements.signupContent.trustMarks.add, .edit, .delete, .reorder, .verified, .unverified
entitlements.signupContent.logos.add, .edit, .delete
entitlements.signupContent.mode.seeded, .live, .switchToLive, .switchConfirm
entitlements.signupContent.mode.requirements.trustMarks, .logos
```

## Architecture Constraints
- Controllers: `[AdminOnly]`, route prefix `/api/v1/admin/entitlements/signup-content/`
- `isSystem = true` entities can be updated but not deleted (guard in handlers)
- Live preview uses the actual `SignupWelcomePanel` component (no duplication)
- `SetSignupContentMode` requires the mode requirements guard in the handler (not just frontend)
- All CRUD follows SCRIPE 3-project pattern: Domain → Application (commands/queries) → Infrastructure (EF config + repos)
- Migrations: 1 migration for `SignupContentSettings` table; no schema change to existing entities
