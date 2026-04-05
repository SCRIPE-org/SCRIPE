---
description: How to add a new CRUD feature/entity to an existing module
---
// turbo-all

## Steps

1. Run the CLI command from the NEXORA root directory:
```bash
nexora new-feature <Module> <Entity> -p "<properties>"
```

**Property syntax:** `Name:Type[:modifier1][:modifier2]`, comma-separated.

Types: `string`, `int`, `long`, `decimal`, `double`, `float`, `bool`, `datetime`, `guid`, `FK:TargetEntity`, `enum(Val1|Val2)`

Modifiers: `required`, `max(N)`, `min(N)`, `maxLength(N)`, `minLength(N)`, `email`, `url`, `default(V)`

**Example:**
```bash
nexora new-feature Products Invoice -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required:default(Draft)"
```

2. Build backend:
```bash
nexora build backend
```

3. Build frontend:
```bash
nexora build frontend
```

4. Create and apply migration:
```bash
nexora db add-migration Add<Entity> -m <Module>
nexora db update -m <Module>
```

5. **Generated files (18 backend + 8 frontend):**

| Backend | Frontend |
|---|---|
| Entity, IRepository, SearchSpec | Entity, IRepository, IService |
| Commands (Create, Update, Delete) | Model, Mapper, Repository |
| Queries (GetAll, GetById) | Service, ViewModel, ListView |
| DTOs (Response, ListResponse, CreateReq, UpdateReq) | Route page |
| Mapping profile, Repository, EF Config, Controller | — |

5. **Update module locales** with feature-specific translation keys:
   - Add keys to `modules/{module}/locales/{module}.en.ts` (English)
   - Add matching keys to `modules/{module}/locales/{module}.ar.ts` (Arabic)
   - Ensure `useModuleLocales` is called in the generated ListView
   - Run `node src/test/validate-locales.js` to verify parity
