# Frontend Integration Plan — Entitlements Module

> **Living document**: Append to this file whenever backend changes need frontend integration.
> This tracks endpoints, validations, locale keys, and page structure for the frontend team.

---

## 📅 Last Updated: 2026-02-24

---

## 1. API Endpoints

### Features CRUD (`/api/v1/features`)
| Method | Endpoint | Permission | Request Body | Response |
|--------|----------|------------|-------------|----------|
| GET | `/api/v1/features?page=1&pageSize=20&search=` | `features.view` | — | `PagedResult<FeatureListResponse>` |
| GET | `/api/v1/features/{id}` | `features.view` | — | `FeatureResponse` |
| POST | `/api/v1/features` | `features.create` | `CreateFeatureRequest` | `{ id: string }` |
| PUT | `/api/v1/features/{id}` | `features.update` | `UpdateFeatureRequest` | `204` |
| DELETE | `/api/v1/features/{id}` | `features.delete` | — | `204` |

#### DTOs
```typescript
// FeatureListResponse
{ id: string, name: string, valueType: "Boolean"|"Numeric"|"String", defaultValue: string, module: string, isSystem: boolean, createdAt: string }

// FeatureResponse
{ id: string, name: string, valueType: string, defaultValue: string, module: string, description?: string, isSystem: boolean, createdAt: string, modifiedAt?: string }

// CreateFeatureRequest
{ name: string, valueType: "Boolean"|"Numeric"|"String", defaultValue: string, module: string, description?: string }

// UpdateFeatureRequest
{ name: string, valueType: "Boolean"|"Numeric"|"String", defaultValue: string, module: string, description?: string }
```

### Editions CRUD (`/api/v1/editions`)
| Method | Endpoint | Permission | Request Body | Response |
|--------|----------|------------|-------------|----------|
| GET | `/api/v1/editions?page=1&pageSize=20&search=&includeRetired=false` | `editions.view` | — | `PagedResult<EditionListResponse>` |
| GET | `/api/v1/editions/{id}` | `editions.view` | — | `EditionResponse` |
| POST | `/api/v1/editions` | `editions.create` | `CreateEditionRequest` | `{ id: string }` |
| PUT | `/api/v1/editions/{id}` | `editions.update` | `UpdateEditionRequest` | `204` |
| PUT | `/api/v1/editions/{editionId}/features/{featureId}` | `editions.update` | `{ value: string }` | `204` |
| DELETE | `/api/v1/editions/{id}` | `editions.delete` | — | `204` |

#### DTOs
```typescript
// EditionListResponse
{ id: string, name: string, displayNameEn?: string, displayNameAr?: string, isSystem: boolean, isRetired: boolean, featureCount: number, createdAt: string }

// EditionResponse (detail)
{ id: string, name: string, displayNameEn?: string, displayNameAr?: string, description?: string, isSystem: boolean, isRetired: boolean, createdByTenantId?: string, features: EditionFeatureDto[], createdAt: string, modifiedAt?: string }

// EditionFeatureDto
{ featureId: string, featureName: string, value: string, valueType: "Boolean"|"Numeric"|"String" }

// CreateEditionRequest
{ name: string, displayNameEn?: string, displayNameAr?: string, description?: string, features?: { featureId: string, value: string }[] }

// UpdateEditionRequest
{ name: string, displayNameEn?: string, displayNameAr?: string, description?: string }
```

---

## 2. Validation Rules (Frontend Must Enforce)

### Features
| Field | Rule |
|-------|------|
| `name` | Required, max 200 chars, unique (API returns 409 on conflict) |
| `valueType` | Required, must be "Boolean", "Numeric", or "String" |
| `defaultValue` | Required, max 500 chars. If Numeric: must be valid integer. If Boolean: must be "true"/"false" |
| `module` | Required, max 100 chars |
| `description` | Optional, max 500 chars |
| `isSystem` features | Read-only — cannot be edited or deleted (show warning/disable buttons) |

### Editions
| Field | Rule |
|-------|------|
| `name` | Required, max 200 chars, unique |
| `displayNameEn` | Optional, max 300 chars |
| `displayNameAr` | Optional, max 300 chars |
| `description` | Optional, max 1000 chars |
| `isSystem` editions | Cannot be deleted (disable delete button) |
| `isRetired` editions | Hidden from list by default (add "Show Retired" toggle) |

### Edition Feature Values
| Feature Type | Value Validation |
|-------------|-----------------|
| Boolean | Must be "true" or "false" — use Switch component |
| Numeric | Must be valid integer, -1 = unlimited — use NumberInput with "Unlimited" checkbox |
| String | Free text, max 500 chars — use TextInput |

---

## 3. Frontend Pages Needed

### `/entitlements/features` — Feature Catalog
- **Type**: CRUD List (Scenario 1 from SOLID patterns)
- **Table columns**: Name, Module, ValueType, DefaultValue, IsSystem (badge), CreatedAt
- **Filters**: search by name, filter by module dropdown
- **Actions**: Create (dialog form), Edit (dialog form), Delete (confirm dialog)
- **Notes**: IsSystem features show lock icon, system badge, edit restricted
- **Permission gate**: `features.view`, `features.create`, `features.update`, `features.delete`

### `/entitlements/editions` — Edition Management
- **Type**: CRUD List (Scenario 1)
- **Table columns**: Name, DisplayName (locale-aware), FeatureCount, IsSystem (badge), IsRetired (badge), CreatedAt
- **Filters**: search, "Show Retired" toggle
- **Actions**: Create (full page or dialog), Edit, Delete, View Details
- **Permission gate**: `editions.view`, `editions.create`, `editions.update`, `editions.delete`

### `/entitlements/editions/[id]` — Edition Detail (Phase 2 consideration)
- **Type**: Detail page (Scenario 3)
- **Sections**: Metadata tab, Features tab (data grid of all features with editable values)
- **Features tab**: Table of all features, each row shows: Feature Name, Type, Current Value (editable), Default Value
- **Value editing**: Inline edit — switch for Boolean, number input for Numeric, text for String

---

## 4. Locale Keys Added

### English (`en.ts`)
```
entitlements.features (Features section)
entitlements.editions (Editions section)
```

### Arabic (`ar.ts`)
```
entitlements.features (same structure)
entitlements.editions (same structure)
```

---

## 5. Menu Items Seeded

| Slug | Label (EN/AR) | Route | Icon | Permission |
|------|---------------|-------|------|------------|
| `editions` | Editions / الإصدارات | `/entitlements/editions` | Crown | `editions.view` |
| `features` | Features / الميزات | `/entitlements/features` | ToggleRight | `features.view` |

Both under the **System** sidebar group, after Webhooks.

---

## 6. Integration Checklist (Frontend Team)

- [ ] Create `entitlements` module folder (`src/modules/entitlements/`)
- [ ] Domain → entities, interfaces (Zod schemas matching above DTOs)
- [ ] Data → repositories (API calls to above endpoints)
- [ ] Presentation → views, viewmodels, components
- [ ] Add routes: `/entitlements/features`, `/entitlements/editions`
- [ ] Add locale keys to `en.ts` and `ar.ts`
- [ ] Test CRUD flows for both Features and Editions
- [ ] Test edition feature value editing (Boolean/Numeric/String)
