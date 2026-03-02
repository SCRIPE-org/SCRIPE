# Editions

Editions are **subscription plans** that define what features and quotas a tenant gets. They are the central commercial entity in the entitlements system.

## Data Model

```
Edition
├── Id (Guid)
├── Name (string, unique)
├── DisplayNameEn / DisplayNameAr
├── Description
├── IsSystem (bool) — system-created editions (not editable by tenants)
├── IsRetired (bool) — retired editions can't be assigned to new tenants
├── CreatedByTenantId (Guid?) — null = system, non-null = retailer-created
├── OverflowPolicy (enum) — Block | GracefulFreeze | SoftDeactivate
├── Features → EditionFeatureValue[] (feature name → value mapping)
└── Versions → EditionVersion[] (version history)
```

## Edition Scoping

Different actors see different editions:

| Actor | Visible Editions |
|-------|-----------------|
| System SuperAdmin | All editions (system + retailer) |
| Tenant Admin (retailer) | System editions + own retail editions |
| Tenant Admin (non-retailer) | Only their assigned edition |

Scoping is enforced in `GetEditionsQueryHandler` via `ICurrentUser.TenantId`.

## Retail Model (Child ≤ Parent Iron Law)

When a retailer creates a custom edition, every feature value is validated against the parent's edition:

| Feature Type | Constraint |
|-------------|-----------|
| Boolean | Child `false` ≤ Parent `true` ✅, Child `true` > Parent `false` ❌ |
| Numeric | Child value ≤ Parent value. `-1` (unlimited) > any number |
| String | Child must be subset if applicable |

This is enforced by `EditionConstraintValidator` at edition creation time.

## Overflow Policies

When a downgrade causes resource overflow, the edition's overflow policy determines what happens:

| Policy | Behavior |
|--------|----------|
| **Block** | Prevent the downgrade entirely |
| **GracefulFreeze** | Excess resources become read-only |
| **SoftDeactivate** | Excess resources are deactivated (LIFO order) |

Protected resources (e.g., last SuperAdmin) are **never** affected by overflow policies.

## API

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/v1/editions` | List editions (scoped) |
| GET | `/api/v1/editions/{id}` | Get edition details with features |
| POST | `/api/v1/editions` | Create edition |
| PUT | `/api/v1/editions/{id}` | Update edition |
| DELETE | `/api/v1/editions/{id}` | Delete/retire edition |
| PUT | `/api/v1/editions/{id}/features` | Set feature values |
| POST | `/api/v1/editions/{id}/features/apply` | Direct apply (bypasses versioning) |
