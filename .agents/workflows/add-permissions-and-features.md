---
description: How to add or modify permissions and feature gating
---

## Adding New Permissions (Backend)

### 1. Seed the Permission

In `PermissionSeeder.cs`, add:
```csharp
new Permission("my_entity.view", "View My Entities", "عرض الكيانات", "My Module", RequiredModule: "MyModule"),
new Permission("my_entity.create", "Create My Entity", "إنشاء كيان", "My Module", RequiredModule: "MyModule"),
new Permission("my_entity.update", "Update My Entity", "تعديل كيان", "My Module", RequiredModule: "MyModule"),
new Permission("my_entity.delete", "Delete My Entity", "حذف كيان", "My Module", RequiredModule: "MyModule"),
```

### 2. Protect Controller Endpoints

```csharp
[HttpGet]
[PermissionRequired("my_entity.view")]
public async Task<IActionResult> GetAll(...) { }
```

### 3. Frontend Permission Constants

In `src/core/common/types/permissions.ts`:
```typescript
export const SYSTEM_PERMISSIONS = {
  // ... existing
  MY_ENTITY: {
    VIEW: "my_entity.view",
    CREATE: "my_entity.create",
    UPDATE: "my_entity.update",
    DELETE: "my_entity.delete",
  },
};
```

### 4. Route Permission Mapping

```typescript
export const PAGE_PERMISSIONS: Record<string, string[]> = {
  // ... existing
  "/my-entities": [SYSTEM_PERMISSIONS.MY_ENTITY.VIEW],
};
```

### 5. Use in Frontend Components

```tsx
const canCreate = usePermission(SYSTEM_PERMISSIONS.MY_ENTITY.CREATE);

<PermissionGate permission={SYSTEM_PERMISSIONS.MY_ENTITY.DELETE}>
  <DeleteButton />
</PermissionGate>
```

---

## Adding Feature Gating (Entitlements)

### 1. Seed the Feature

In `FeatureSeeder.cs`:
```csharp
new Feature("MyModule.MaxItems", FeatureValueType.Numeric, "-1", "MyModule", "Maximum items per tenant"),
new Feature("MyModule.AdvancedSearch", FeatureValueType.Boolean, "false", "MyModule", "Enable advanced search"),
```

### 2. Gate a Command With Feature Check

```csharp
public record CreateMyEntityCommand(...) : ICommand<Guid>, IRequireFeature
{
    public string FeatureName => "MyModule.MaxItems";
    public FeatureCheckType CheckType => FeatureCheckType.QuotaCheck;
}
```

### 3. Configure Edition Values

In `EditionSeeder.cs` or via admin UI:
- Free: `MyModule.MaxItems = "10"`, `MyModule.AdvancedSearch = "false"`
- Standard: `MyModule.MaxItems = "100"`, `MyModule.AdvancedSearch = "true"`
- Enterprise: `MyModule.MaxItems = "-1"` (unlimited)

### 4. Build and Verify
// turbo
```bash
nexora build backend
```

**Remember:** `-1` means unlimited (no limit enforced).
