# Frontend Module System

> **Source**: `src/modules/` structure
> **Depth**: Module isolation, Clean Architecture layers, DI containers.

---

## Module Structure

Each module follows Clean Architecture:

```
src/modules/{module-name}/
├── locales/                      # Co-located locale files (lazy-loaded)
│   ├── {module-name}.en.ts       # English translations
│   ├── {module-name}.ar.ts       # Arabic translations
│   └── index.ts                  # Barrel: re-exports { en } and { ar }
├── di.ts                         # Module DI Container
├── index.ts                      # Public API exports
└── src/
    ├── domain/
    │   ├── entities/             # Zod schemas (TypeScript types)
    │   └── interfaces/           # Repository interfaces
    ├── data/
    │   ├── models/               # API response DTOs
    │   ├── mappers/              # DTO ↔ Entity mappers
    │   └── repositories/         # API implementations
    └── presentation/
        ├── viewmodels/           # All logic hooks
        ├── views/                # Pure UI components (register locale via useModuleLocales)
        └── components/           # Section components
```

---

## Module Boundaries

**ABSOLUTE LAW**: Modules cannot import from each other.

```
✅ @core/*            → Shared infrastructure
✅ @modules/{self}/*  → Own module files
✅ External packages   → npm dependencies

❌ @modules/other/*   → NEVER
❌ ../../../modules/  → NEVER
```

---

## Module DI Container

```typescript
// src/modules/admin/user-management/di.ts
import { AdminRepository } from './src/data/repositories/AdminRepository';

export const container = {
  adminRepository: new AdminRepository(),
};
```

Used in viewmodels:
```typescript
import { container } from '../../di';

export function useAdminListViewModel() {
  const repo = container.adminRepository;
  return useQuery({
    queryKey: ['admins'],
    queryFn: () => repo.getAll(),
  });
}
```

---

## Data Flow

```
View → ViewModel → Repository Interface → Repository Implementation → API Service → Backend
```

### Zod Entity (Domain)
```typescript
export const AdminSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string(),
  isBlocked: z.boolean(),
  tenantId: z.string().uuid(),
});
export type Admin = z.infer<typeof AdminSchema>;
```

### API Model (Data)
```typescript
export interface AdminApiResponse {
  id: string;
  email: string;
  full_name: string;    // snake_case from API
  is_blocked: boolean;
  tenant_id: string;
}
```

### Mapper (Data)
```typescript
export class AdminMapper {
  static toDomain(api: AdminApiResponse): Admin {
    return {
      id: api.id,
      email: api.email,
      fullName: api.full_name,      // camelCase conversion
      isBlocked: api.is_blocked,
      tenantId: api.tenant_id,
    };
  }
}
```
