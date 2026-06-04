---
description: How to add or update translation keys for a module
---
// turbo-all

## Steps

1. **Determine key location** — module-specific or shared:
   - **Module key** → `src/modules/{module}/locales/{module}.en.ts` and `{module}.ar.ts`
   - **Shared core key** → `src/core/locales/en.ts` and `ar.ts` (only if used by core or 2+ modules)
   - **Docs module key** → see "Docs Module" section below

2. **Add key to EN file** with English value:
   ```typescript
   // In {module}.en.ts
   export const en = {
     myFeature: {
       title: "My Feature",
       description: "This is my feature",
     },
   };
   ```

3. **Add matching key to AR file** with Arabic value (native UTF-8, no `\uXXXX` escapes):
   ```typescript
   // In {module}.ar.ts
   export const ar = {
     myFeature: {
       title: "ميزتي",
       description: "هذه هي ميزتي",
     },
   };
   ```

4. **Module registry** — if this is a **new module** (not an existing one), ensure it's registered in `module-registry.ts`:
   - `scripe new-module` handles this automatically
   - For manual additions: add import + spread entry in `src/core/locales/module-registry.ts`
   - For existing modules: no changes needed — the module's locales are already eagerly loaded

5. **`useModuleLocales` (optional)** — the hook is still safe to use as a no-op guard, but is no longer required since all module translations are eagerly loaded via `module-registry.ts`:
   ```typescript
   // Optional — translations already available via module-registry.ts
   import { useModuleLocales } from "@core/hooks/use-module-locales";

   export function MyView() {
     useModuleLocales(() => import("../../../locales"), "my-module");
     const { t } = useI18n();
     return <h1>{t("myFeature.title")}</h1>;
   }
   ```

6. **Verify parity** — EN and AR must have identical key structures:
   ```bash
   node src/test/validate-locales.js
   ```

7. **Build to confirm:**
   ```bash
   scripe build frontend
   ```

---

## Docs Module (Special: Lazy-Loading Per-Page Architecture)

The docs module uses a **separate, isolated i18n system** (`DocsI18nProvider`) with 7 languages (EN, AR, FR, RU, ZH, ES, DE) and lazy-loaded locale chunks per page section. The provider uses **module-scoped state** to persist translations across Next.js route navigations.

### Adding keys to an existing docs section

1. Add keys to `src/modules/docs/src/locales/pages/{section}.en.ts`
2. Add matching keys to all 6 other language files: `{section}.ar.ts`, `{section}.fr.ts`, `{section}.ru.ts`, `{section}.zh.ts`, `{section}.es.ts`, `{section}.de.ts`

### Adding a new docs section

1. Create `{section}.en.ts` in `locales/pages/` (tech) or `locales/comm-pages/` (commercial)
2. Create files for all 6 other languages: `{section}.{lang}.ts`
3. Each file exports a named constant matching the language code: `export const ar = { ... }`
4. Add ONE entry to `TECH_SLUG_MAP` or `COMM_SLUG_MAP` in `DocsI18nProvider.tsx`
5. Build to confirm: `scripe build frontend`

### File naming convention
```
locales/pages/{section}.{lang}.ts      # Technical docs
locales/comm-pages/{section}.{lang}.ts # Commercial docs
```

---

## Key Rules

- **NEVER add module-specific keys to `core/locales/`** — they belong in the module's `locales/` directory
- **ALWAYS maintain EN↔AR parity** — identical key structures in both files
- **ALWAYS use native UTF-8** in AR files — no unicode escape sequences
- **New modules must be registered** in `module-registry.ts` (CLI does this automatically)
- **Cross-module keys** — if module A needs a key from module B, create a local alias rather than importing from another module
- **Docs module** — uses its own isolated i18n; never import docs locales from core or other modules
- **Docs parity** — all 7 languages must have identical key structures; ensure all `{section}.{lang}.ts` files have matching keys
