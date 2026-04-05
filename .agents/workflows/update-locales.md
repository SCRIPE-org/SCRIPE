---
description: How to add or update translation keys for a module
---
// turbo-all

## Steps

1. **Determine key location** — module-specific or shared:
   - **Module key** → `src/modules/{module}/locales/{module}.en.ts` and `{module}.ar.ts`
   - **Shared core key** → `src/core/locales/en.ts` and `ar.ts` (only if used by core or 2+ modules)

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

4. **Register in view** — ensure `useModuleLocales` is called in any view using the keys:
   ```typescript
   import { useModuleLocales } from "@core/hooks/use-module-locales";

   export function MyView() {
     useModuleLocales(() => import("../../../locales"), "my-module");
     const { t } = useI18n();
     return <h1>{t("myFeature.title")}</h1>;
   }
   ```

5. **Verify parity** — EN and AR must have identical key structures:
   ```bash
   node src/test/validate-locales.js
   ```

6. **Build to confirm:**
   ```bash
   nexora build frontend
   ```

## Key Rules

- **NEVER add module-specific keys to `core/locales/`** — they belong in the module's `locales/` directory
- **ALWAYS maintain EN↔AR parity** — identical key structures in both files
- **ALWAYS use native UTF-8** in AR files — no unicode escape sequences
- **ALWAYS register with `useModuleLocales`** before using `t()` with module keys
- **Cross-module keys** — if module A needs a key from module B, create a local alias (e.g., `entitlementLabels.*` pattern in tenants module) rather than importing from another module
