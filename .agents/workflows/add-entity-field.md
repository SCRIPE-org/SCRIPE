---
description: How to add a new field to an existing entity (backend + frontend)
---

## Backend Steps

1. **Add property to domain entity:**
   - File: `src/Modules/{Module}/{Module}.Domain/Entities/{Entity}.cs`
   - Add the new property to the entity class

2. **Update DTOs:**
   - `{Entity}Response.cs` — add to response DTO
   - `Create{Entity}Request.cs` — add if user-writable on create
   - `Update{Entity}Request.cs` — add if user-writable on update
   - `{Entity}ListResponse.cs` — add if needed in list views
   - Files in: `src/Modules/{Module}/{Module}.Application/DTOs/{Feature}/`

3. **Update command records (if writable):**
   - File: `{Entity}Commands.cs` or `TenantQueries.cs` (for tenant settings)
   - Add parameter to relevant command records

4. **Update handlers:**
   - Create handler: map new field from request → entity
   - Update handler: map new field from request → entity
   - Query handler: field auto-maps via AstraFlow Mapper (if mapping profile exists)

5. **Update AstraFlow Mapper profile (if needed):**
   - File: `src/Modules/{Module}/{Module}.Application/Mapping/{Entity}MappingProfile.cs`
   - Usually auto-maps by convention. Only update if names differ.

6. **Create migration:**
// turbo
```bash
scripe db add-migration Add{FieldName} -m {Module}
```

7. **Apply migration:**
// turbo
```bash
scripe db update -m {Module}
```

8. **Build to verify (MANDATORY):**
// turbo
```bash
scripe build backend
```
Must be **0 errors**.

## Frontend Steps

9. **Update data model (DTO type):**
   - File: `src/modules/{module}/src/data/models/{Entity}Model.ts`
   - Add new field to the JSON/DTO interface

10. **Update domain entity:**
    - File: `src/modules/{module}/src/domain/entities/{Entity}.ts`
    - Add to `{Entity}Data` interface and add getter to entity class

11. **Update mapper:**
    - File: `src/modules/{module}/src/data/mappers/{Entity}Mapper.ts`
    - Map the new DTO field → entity field (null-coalesce: `dto.field ?? ""`)

12. **Update views/forms (if user-visible):**
    - Add field to form schemas, create/edit field configs in viewmodel
    - Add column to list view if needed

13. **Build frontend:**
// turbo
```bash
scripe build frontend
```
