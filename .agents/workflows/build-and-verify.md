---
description: How to build and verify the entire platform
---
// turbo-all

## Full Build & Verify

1. Build backend:
```bash
scripe build backend
```
**Required:** 0 errors. Warnings are acceptable (except NU190x security warnings — those must be fixed).

2. Build frontend:
```bash
scripe build frontend
```
**Required:** Clean compile, no module-not-found errors.

3. Build everything (shortcut):
```bash
scripe build all
```

## Quick Checks

**Backend only (fast):**
```bash
dotnet build --nologo 2>&1 | Select-String "error CS"
```

**Check for security vulnerabilities:**
```bash
dotnet build --nologo 2>&1 | Select-String "NU190"
```
If any NU190x warnings appear, update the vulnerable packages in the relevant `.csproj` files.

**Frontend type check:**
```bash
cd SCRIPE-Frontend && npx tsc --noEmit
```

## After Making Changes Checklist

- [ ] Backend builds with 0 errors
- [ ] Frontend builds with 0 errors  
- [ ] No NU190x security warnings
- [ ] Migrations applied (if entity changes)
- [ ] EF tools version matches runtime (`dotnet tool update dotnet-ef --global`)
