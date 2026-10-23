---
name: scripe-frontend
description: SCRIPE Frontend Sub-Module Architecture, MVVM Data Flow, and Design System Mandate
---

# SCRIPE Frontend Architecture & UI Standards

> Mandatory engineering manual for all web frontend development in the SCRIPE platform (Next.js 15/16 App Router, React 19, Tailwind CSS).

---

## 1. Sub-Module Directory Isolation

Every feature lives strictly inside its own sub-module directory:
`src/modules/{module-name}/{sub-module-name}/`

### Module Root Invariant
The root of any module contains ONLY:
- `di.ts` — Dependency Injection container registering all sub-modules
- `index.ts` — Public barrel exports
- `{sub-module}/` — Feature sub-modules

⚠️ **CRITICAL RULE:** NEVER create a root-level `src/` or `locales/` folder inside any module root directory.

### Sub-Module Internal Structure
```
{sub-module}/
├── index.ts                           # Sub-module barrel export
├── locales/                           # Sub-module owned translations
│   ├── {sub-module}.en.ts
│   ├── {sub-module}.ar.ts
│   └── index.ts
└── src/
    ├── domain/
    │   ├── entities/                  # Rich domain models with copyWith()
    │   └── interfaces/                # Contracts (IRepository, IService)
    ├── data/
    │   ├── models/                    # DTOs and API response types
    │   ├── services/                  # HTTP callers (IApiService)
    │   ├── repositories/              # Repository implementations
    │   └── mappers/                   # DTO <-> Domain Entity mappers
    └── presentation/
        ├── viewmodels/                # Custom React hooks (useCrudViewModel)
        ├── views/                     # Full page or container components
        ├── components/                # Reusable presentation parts
        └── schemas/                   # Zod validation schemas
```

---

## 2. Strict SOLID Data Flow Invariant

```
View → ViewModel (hook) → Repository → Service → IApiService → HTTP
```

### Prohibited Leakage
- **NEVER** import `IApiService`, `getModuleApiService`, or API endpoint constants in Views or ViewModels.
- **NEVER** import DTO models in presentation code (Views, ViewModels, Components) — always map to Domain Entities.
- **NEVER** execute `fetch()` or direct HTTP calls inside presentation hooks.
- **NEVER** instantiate Repositories or Services manually inside hooks — always resolve via `di.ts`.

---

## 3. Mandatory `@core/ui/*` Design System Mandate

Native HTML form elements are strictly forbidden in SCRIPE. All interactive UI elements must use the centralized design system primitives:

| Prohibited Native Element | Required SCRIPE Component |
|---|---|
| `<input type="text">` | `<Input>` from `@core/ui/input` |
| `<input type="password">` | `<PasswordInput>` from `@core/ui/password-input` |
| `<button>` | `<Button>` from `@core/ui/button` |
| `<select>` | `<Select>` from `@core/ui/select` |
| `<textarea>` | `<Textarea>` from `@core/ui/textarea` |
| `<input type="checkbox">` | `<Checkbox>` from `@core/ui/checkbox` |
| `<label>` | `<Label>` from `@core/ui/label` |
| `<dialog>` | `<Dialog>` from `@core/ui/dialog` |

*(Exception: Customizer Studio compact sidebar panels with an explicit `// UI-EXCEPTION: compact studio layout` comment).*

---

## 4. React 19 & React Compiler Discipline

- **No Redundant Memoization:** Do NOT wrap lightweight derived values (`.find()`, `.filter()`, string formatting) in manual `useMemo`. Let the React Compiler handle auto-memoization.
- **No Optional Chaining in Deps:** NEVER pass optional-chaining (`[field?.id]`) or nested member expressions into `useEffect` or `useCallback` dependency arrays. Extract to a stable local variable first:
  ```typescript
  // ✅ Correct
  const fieldId = field?.id;
  useEffect(() => { ... }, [fieldId]);

  // ❌ Prohibited
  useEffect(() => { ... }, [field?.id]);
  ```

---

## 5. Locales & Bilingual Support (EN / AR)

- Each sub-module owns its own `locales/` directory.
- Primary sub-module absorbs shared keys (navigation titles, common actions).
- All sub-module locales must be registered in `src/core/locales/module-registry.ts`.
- English and Arabic keys must maintain 100% key parity.

---

## 6. Verification Commands

```powershell
# Build frontend
pnpm --dir SCRIPE-Frontend build

# Lint frontend
pnpm --dir SCRIPE-Frontend lint

# Test frontend
pnpm --dir SCRIPE-Frontend test
```
