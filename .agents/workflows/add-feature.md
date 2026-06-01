---
description: How to add a new CRUD feature/entity to an existing module
---
// turbo-all

## Steps

1. Run the CLI command from the SCRIPE root directory:
```bash
scripe new-feature <Module> <Entity> -p "<properties>"
```

**Property syntax:** `Name:Type[:modifier1][:modifier2]`, comma-separated.

Types: `string`, `int`, `long`, `decimal`, `double`, `float`, `bool`, `datetime`, `guid`, `FK:TargetEntity`, `enum(Val1|Val2)`

Modifiers: `required`, `max(N)`, `min(N)`, `maxLength(N)`, `minLength(N)`, `email`, `url`, `default(V)`

**Example:**
```bash
scripe new-feature Products Invoice -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required:default(Draft)"
```

2. Build backend:
```bash
scripe build backend
```

3. Build frontend:
```bash
scripe build frontend
```

4. Create and apply migration:
```bash
scripe db add-migration Add<Entity> -m <Module>
scripe db update -m <Module>
```

5. **Update module locale files** with feature-specific keys:
   - Add new keys to `modules/{module}/locales/{module}.en.ts` and `{module}.ar.ts`
   - Ensure EN↔AR parity — both files MUST have identical key structures
   - Ensure `useModuleLocales` is called in the generated ListView
   - Run `node src/test/validate-locales.js` to verify
   - See `/update-locales` workflow for the full localization guide

6. **Generated files (18 backend + 8 frontend):**

| Backend | Frontend |
|---|---|
| Entity, IRepository, SearchSpec | Entity, IRepository, IService |
| Commands (Create, Update, Delete) | Model, Mapper, Repository |
| Queries (GetAll, GetById) | Service, ViewModel, ListView |
| DTOs (Response, ListResponse, CreateReq, UpdateReq) | Route page |
| Mapping profile, Repository, EF Config, Controller | — |
