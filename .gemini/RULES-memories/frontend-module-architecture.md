# Frontend Module Architecture Enforcement

> **ABSOLUTE LAW**: Every frontend module MUST follow this exact clean architecture pattern. NO EXCEPTIONS.

---

## Required Module Structure

Every module in `src/modules/` MUST have this directory structure:

```
module-name/
├── di.ts                           # Module DI container (factory)
├── index.ts                        # Public API exports
└── src/
    ├── domain/                     # Business Logic (Pure TypeScript)
    │   ├── entities/               # Zod schemas / TypeScript types
    │   │   └── EntityName.ts       # Domain entity (e.g., Admin.ts)
    │   └── interfaces/             # Repository & Service contracts
    │       ├── IEntityRepository.ts
    │       └── IEntityService.ts   # Optional if service has complex API
    │
    ├── data/                       # Data Access Layer
    │   ├── models/                 # API DTOs (raw backend shapes)
    │   │   └── EntityModel.ts      # e.g., AdminModel.ts
    │   ├── mappers/                # DTO ↔ Entity converters
    │   │   └── EntityMapper.ts     # e.g., AdminMapper.ts
    │   ├── services/               # API call layer (uses IApiService)
    │   │   └── EntityService.ts    # e.g., AdminService.ts
    │   └── repositories/           # Implements domain interfaces
    │       └── EntityRepository.ts # e.g., AdminRepository.ts
    │
    └── presentation/               # UI Layer (SOLID pattern)
        ├── viewmodels/             # Hooks — ALL logic lives here
        │   └── useEntityViewModel.ts
        ├── views/                  # Pure UI (~60 lines max)
        │   └── EntityView.tsx
        ├── components/             # Section/reusable UI components
        │   └── EntitySection.tsx
        └── schemas/                # Optional: form validation schemas
            └── EntitySchema.ts
```

---

## Layer Responsibilities

### 1. `domain/entities/` — Domain Entities

- Pure TypeScript types or Zod schemas
- NO imports from `data/` or `presentation/`
- Represents the business model as the UI needs it

```typescript
// ✅ CORRECT: domain/entities/Admin.ts
export interface AdminData {
  id: string;
  email: string;
  name: string;
  roles: AdminRoleData[];
}
```

### 2. `domain/interfaces/` — Repository Contracts

- TypeScript interfaces only
- Defines what operations are available
- ViewModels depend on these, NOT on concrete implementations

```typescript
// ✅ CORRECT: domain/interfaces/IAdminRepository.ts
export interface IAdminRepository {
  getAll(params: AdminListParams): Promise<Admin[]>;
  getById(id: string): Promise<Admin>;
  create(data: CreateAdminRequest): Promise<string>;
}
```

### 3. `data/models/` — API DTOs

- Raw shapes matching backend API responses
- Only used inside `data/` layer
- NEVER imported by `presentation/` or `domain/`

```typescript
// ✅ CORRECT: data/models/AdminModel.ts
export interface AdminModel {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  // ... raw API shape
}
```

### 4. `data/mappers/` — DTO ↔ Entity Converters

- Static methods: `toEntity()`, `toListItem()`, etc.
- Converts Models → Entities
- Single responsibility: data transformation only

```typescript
// ✅ CORRECT: data/mappers/AdminMapper.ts
export class AdminMapper {
  static toEntity(model: AdminModel): Admin {
    return new Admin({ ... });
  }
}
```

### 5. `data/services/` — API Call Layer

- Receives `IApiService` via constructor (from `@core/di`)
- Makes HTTP calls using `this.api.get()`, `this.api.post()`, etc.
- Returns raw Models (DTOs)
- NEVER transforms data — that's the Mapper's job

```typescript
// ✅ CORRECT: data/services/AdminService.ts
export class AdminService {
  constructor(private readonly api: IApiService) {}

  async getAll(): Promise<AdminModel[]> {
    return this.api.get<AdminModel[]>(API_ENDPOINTS.ADMINS.LIST);
  }
}
```

### 6. `data/repositories/` — Glue Layer

- Implements the domain interface
- Uses Service to fetch data + Mapper to transform it
- This is the only layer that touches both Service and Mapper

```typescript
// ✅ CORRECT: data/repositories/AdminRepository.ts
export class AdminRepository implements IAdminRepository {
  constructor(private readonly service: AdminService) {}

  async getAll(): Promise<Admin[]> {
    const models = await this.service.getAll();
    return models.map(AdminMapper.toEntity);
  }
}
```

### 7. Parent Module `di.ts` — DI Container

> **CRITICAL**: DI containers live at the **parent module** level (`entitlements/di.ts`, `system/di.ts`), **NOT** at the sub-module level.

Sub-modules (like `subscriptions`, `editions`, `tenants`, `admin`) do NOT have their own `di.ts`.
The parent module wires ALL sub-module services and repositories in one place.

```typescript
// ✅ CORRECT: entitlements/di.ts (parent module)
import { getModuleApiService } from "@core/services/api-factory";
import { SubscriptionService } from "./subscriptions/src/data/services/SubscriptionService";
import { SubscriptionRepository } from "./subscriptions/src/data/repositories/SubscriptionRepository";
import { EditionService } from "./editions/src/data/services/EditionService";
import { EditionRepository } from "./editions/src/data/repositories/EditionRepository";

export function getEntitlementsContainer() {
  const apiService = getModuleApiService("ENTITLEMENTS");
  const subscriptionService = new SubscriptionService(apiService);
  const editionService = new EditionService(apiService);
  return {
    subscriptionRepository: new SubscriptionRepository(subscriptionService),
    editionRepository: new EditionRepository(editionService),
  };
}

export const entitlementsContainer = {
  get subscriptionRepository() { return getEntitlementsContainer().subscriptionRepository; },
  get editionRepository() { return getEntitlementsContainer().editionRepository; },
};
```

```typescript
// ❌ WRONG: subscriptions/di.ts (sub-module level DI)
// NEVER create a di.ts inside a sub-module!
```

### How ViewModels Access the DI

```typescript
// ✅ CORRECT: Sub-module ViewModel imports from parent module DI
import { entitlementsContainer } from "@modules/entitlements/di";
const data = await entitlementsContainer.subscriptionRepository.getAll();

// ✅ CORRECT: System sub-module ViewModel
import { systemContainer } from "@modules/system/di";
const admins = await systemContainer.adminRepository.getAll();

// ❌ WRONG: Importing from a sub-module DI
import { container } from "../../../di"; // NEVER — sub-modules don't have di.ts
```

---

## Data Flow

```
View → ViewModel → Repository (interface) → Repository (impl) → Service → API
                                                    ↑
                                              Mapper (transform)
```

**NEVER bypass this flow.** Every API call MUST go through:
1. **Service** — makes the HTTP call, returns Model (DTO)
2. **Mapper** — converts Model → Entity
3. **Repository** — orchestrates Service + Mapper, returns Entity
4. **ViewModel** — calls Repository via DI container

---

## Exceptions

The ONLY acceptable exception to the repository pattern:

### File Downloads (Blob Exports)

File download endpoints (Excel, CSV, PDF) may use direct `fetch` in a dedicated hook because:
- The response is a binary blob, not JSON
- `IApiService` is designed for JSON request/response
- This matches the core `use-export-report.ts` pattern

```typescript
// ✅ ACCEPTABLE: useExportSomething.ts — direct fetch for blob downloads
const token = getCoreContainer().apiService.getAuthToken();
const response = await fetch(fullUrl, { headers: { Authorization: `Bearer ${token}` } });
const blob = await response.blob();
```

**All other API calls MUST go through the Service → Repository → ViewModel chain.**

---

## Checklist Before Creating/Modifying a Module

- [ ] `domain/entities/` has typed domain entities
- [ ] `domain/interfaces/` has repository interface
- [ ] `data/models/` has API DTOs matching backend response
- [ ] `data/mappers/` has static conversion methods
- [ ] `data/services/` injects `IApiService`, returns Models
- [ ] `data/repositories/` implements interface, uses Service + Mapper
- [ ] `di.ts` wires everything together
- [ ] `index.ts` exports public API
- [ ] ViewModels use `container.entityRepository` from `di.ts`
- [ ] Views are pure UI (~60 lines max, zero `useState`)
- [ ] NO direct `fetch()` calls (except blob downloads)
- [ ] NO `axios` imports
- [ ] NO API URLs hardcoded in viewmodels or components

---

## Anti-Patterns

### ❌ NEVER: Direct fetch in ViewModel

```typescript
// BAD: Calling API directly in a ViewModel
const data = await fetch("/api/v1/admins");
```

### ❌ NEVER: Skipping the Mapper

```typescript
// BAD: Repository returning raw API models
async getAll() {
  return this.service.getAll(); // Returns Model, not Entity!
}
```

### ❌ NEVER: Service in ViewModel

```typescript
// BAD: ViewModel using Service directly
const service = new AdminService(api);
const data = await service.getAll();
```

### ❌ NEVER: Models in Presentation

```typescript
// BAD: Importing Model in a View or ViewModel
import { AdminModel } from "../../data/models/AdminModel";
```

### ✅ ALWAYS: Full chain

```typescript
// GOOD: ViewModel → DI Container → Repository → Service → Mapper
import { container } from "../../../di";
const { data } = useQuery({
  queryKey: ["admins"],
  queryFn: () => container.adminRepository.getAll(),
});
```
