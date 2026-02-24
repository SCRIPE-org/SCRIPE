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

---

## 7. Subscription Management (Phase 2)

### Endpoints (`/api/v1/tenants/{tenantId}/subscription`)
| Method | Endpoint | Permission | Request Body | Response |
|--------|----------|------------|-------------|----------|
| POST | `/api/v1/tenants/{tenantId}/subscription` | `editions.assign` | `AssignEditionRequest` | `{ id: string }` |
| PUT | `/api/v1/tenants/{tenantId}/subscription` | `editions.assign` | `ChangeEditionRequest` | `204` |
| DELETE | `/api/v1/subscriptions/{id}` | `editions.assign` | — | `204` |
| GET | `/api/v1/tenants/{tenantId}/subscriptions` | `editions.view` | — | `SubscriptionListResponse[]` |
| GET | `/api/v1/subscriptions/{id}` | `editions.view` | — | `SubscriptionResponse` |

### DTOs
```typescript
// AssignEditionRequest
{ editionId: string }

// ChangeEditionRequest
{ editionId: string }

// SubscriptionListResponse
{ id: string, tenantId: string, editionId: string, editionName: string, type: "Base"|"Trial"|"AddOn", status: "Active"|"Canceled"|"Trialing"|"Expired", startDate: string, createdAt: string }

// SubscriptionResponse
{ id: string, tenantId: string, editionId: string, editionName: string, type: string, status: string, startDate: string, endDate?: string, createdAt: string, modifiedAt?: string }
```

---

## 8. Feature Overrides + Resolved Features (Phase 2)

### Endpoints (`/api/v1/tenants/{tenantId}/features`)
| Method | Endpoint | Permission | Request Body | Response |
|--------|----------|------------|-------------|----------|
| GET | `/api/v1/tenants/{tenantId}/features/overrides` | `features.view` | — | `FeatureOverrideResponse[]` |
| GET | `/api/v1/tenants/{tenantId}/features/resolved` | `features.view` | — | `ResolvedFeatureDto[]` |
| PUT | `/api/v1/tenants/{tenantId}/features/{featureId}` | `features.override` | `SetOverrideRequest` | `{ id: string }` |
| DELETE | `/api/v1/tenants/{tenantId}/features/{featureId}` | `features.override` | — | `204` |

### DTOs
```typescript
// SetOverrideRequest
{ value: string, reason?: string }

// FeatureOverrideResponse
{ id: string, tenantId: string, featureId: string, featureName: string, value: string, valueType: string, reason?: string, createdAt: string, modifiedAt?: string }

// ResolvedFeatureDto
{ featureId: string, name: string, valueType: "Boolean"|"Numeric"|"String", effectiveValue: string, source: "Default"|"Edition"|"Override" }
```

---

## 9. Phase 2 Validation Rules

### Subscriptions
| Rule | Description |
|------|-------------|
| Edition must not be retired | API returns 400 if edition is retired |
| One base subscription per tenant | API returns 409 if assigning when one exists (use PUT to change instead) |
| Cannot revoke already-canceled | API returns 400 |

### Feature Overrides
| Rule | Description |
|------|-------------|
| Boolean values | Must be `"true"` or `"false"` |
| Numeric values | Must be valid integer |
| Feature must exist | API returns 404 otherwise |

---

## 10. Phase 2 Frontend Pages

### Tenant Subscription Panel (within tenant detail page)
- Shows current active subscription with edition name and status badge
- **Actions**: Assign Edition (edition dropdown), Change Edition, Revoke
- Status badges: Active (green), Canceled (red), Trialing (blue), Expired (gray)

### Tenant Features Panel (within tenant detail page)
- **Resolved Features Table**: Shows all features with effective value + source badge
- Source badges: Default (gray), Edition (blue), Override (orange)
- **Override Actions**: Set Override (inline edit), Remove Override (delete icon)
- Override reason shown as tooltip or secondary text

---

## 11. Phase 2 Locale Keys Added

### English (`en.ts`)
```
entitlements.subscriptions.*  (24 keys)
entitlements.overrides.*      (19 keys)
```

### Arabic (`ar.ts`)
```
entitlements.subscriptions.*  (24 keys, Arabic translations)
entitlements.overrides.*      (19 keys, Arabic translations)
```

---

## 12. Phase 2 New Permissions

| Permission | Description |
|-----------|-------------|
| `features.override` | Set/remove per-tenant feature overrides |
| `features.resolve` | View resolved feature values for a tenant |

