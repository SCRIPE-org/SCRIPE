---
name: scripe-frontend
description: Guides Next.js 16 frontend development, sub-module architecture, MVVM data flow, Nexus design tokens, and mandatory @core/ui/* primitives.
---

# SCRIPE Frontend Architecture & Design System Standards

> Mandatory engineering manual for all frontend development in the SCRIPE platform (Next.js 15/16, React 19, Tailwind CSS, TypeScript 5.7+).

---

## 1. Sub-Module Directory Isolation

Every module feature lives in a named sub-module directory (`src/modules/{workspace}/{module}/core/` or `src/modules/{module}/{sub-module}/`).
Module root contains ONLY:
- `di.ts` (sub-module DI container)
- `index.ts` (public barrel exports)
- `{sub-module}/` (one directory per feature/page)

> ⚠️ **STRICT PROHIBITION:**  
> **NEVER** create a root-level `src/` or `locales/` folder inside any module. All code and translations must live inside a named sub-module directory.

---

## 2. Strict SOLID Data Flow

```
View → ViewModel (hook) → Repository → Service → IApiService → HTTP
```

### Layer Rules
1. **Views & Components (`presentation/`):** Render UI only using `@core/ui/*` primitives. Never import `IApiService` or DTO models.
2. **ViewModels (`presentation/viewmodels/`):** React state, TanStack Query, and UI business logic. Consume repositories via the DI container.
3. **Repositories (`data/repositories/`):** Call data services and map DTO models to Domain Entities using Mappers.
4. **Services (`data/services/`):** Execute HTTP calls using `IApiService`. Endpoints are co-located in `*.endpoints.ts`.
5. **Entities (`domain/entities/`):** Pure models with computed getters and `.copyWith()`.

---

## 3. Mandatory `@core/ui/*` Design System

**NEVER use native HTML form elements.** Always import primitives from `@core/ui/*`:

| Native Element | Mandatory SCRIPE Primitive |
|---|---|
| `<input>` | `<Input>` from `@core/ui/input` |
| `<button>` | `<Button>` from `@core/ui/button` |
| `<select>` | `<Select>` from `@core/ui/select` |
| `<textarea>` | `<Textarea>` from `@core/ui/textarea` |
| `<dialog>` | `<Dialog>` from `@core/ui/dialog` |
| `<div className="rounded-xl border ...">` | `<Card>` from `@core/ui/card` |
| `<span className="badge">` | `<Badge>` from `@core/ui/badge` |

For complete token values, dark/light theme classes, and card anatomy rules, see [nexus-tokens.md](file:///d:/01_PROJECTS/SCRIPE/.agents/skills/scripe-frontend/references/nexus-tokens.md).

---

## 4. React 19 Compiler Discipline

1. **No Manual `useMemo` for Lightweight Expressions:** Let the React 19 Compiler handle memoization. Manual `useMemo` is only permitted for heavy O(N²) calculations or referential stability across external libraries.
2. **Stable Dependency Arrays:** **NEVER** pass optional chaining (`[item?.id]`) or nested object paths into `useEffect` or `useCallback` dependency arrays.

---

## 5. Verification Gate

```bash
# Verify Next.js compilation and type checks
scripe build frontend

# Run frontend test suite
scripe test frontend
```
