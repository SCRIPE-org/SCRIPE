# SCRIPE Academy — RSC Build Recovery Report

**Date**: 2026-11-04  
**Status**: VERIFIED PASS  
**Next.js Version**: 16.4.2 (Turbopack)  

---

## 1. Problem Summary & Root Cause

During production builds (`next build`), Next.js 16.4.2 with Turbopack strictly enforces React Server Component (RSC) and Client Component boundaries. The following error trace was identified:

```
src/modules/academy/trials/src/presentation/viewmodels/useAcademyTrialsViewModel.ts
-> src/modules/academy/trials/index.ts
-> src/app/(modules)/(workspace-academy)/academy/trials/page.tsx
```

### Root Causes
1. **Missing `"use client";` in React ViewModels**:
   - `useAcademyTrialsViewModel.ts`
   - `useAcademyAthletesViewModel.ts`
   - `useAcademyEnrollmentsViewModel.ts`
   All three interactive custom hooks imported React hooks (`useState`, `useCallback`, `useEffect`) without the `"use client";` boundary directive at line 1.
2. **Cross-Boundary Barrel Re-exports in App Router Server Pages**:
   - The App Router pages in `src/app/(modules)/(workspace-academy)/academy/*/page.tsx` were importing views from module barrel files (`@modules/academy/trials`, `@modules/academy/athletes`, etc.).
   - Barrel files (`index.ts`) re-exported both client-side hooks/views and server-side entities, repositories, and endpoints. Turbopack pulled the entire barrel export graph into the Server Component evaluation tree, causing cross-boundary contamination.

---

## 2. Remediation Applied

### 2.1 ViewModels Demarcated as Client Components
Added explicit `"use client";` directive at line 1 of:
- `src/modules/academy/athletes/src/presentation/viewmodels/useAcademyAthletesViewModel.ts`
- `src/modules/academy/enrollments/src/presentation/viewmodels/useAcademyEnrollmentsViewModel.ts`
- `src/modules/academy/trials/src/presentation/viewmodels/useAcademyTrialsViewModel.ts`

### 2.2 Server-Safe Connector Imports in App Router Pages
Updated all Academy App Router Server Component pages to import views directly from their presentation paths rather than through mixed barrel files:
- `/academy/athletes/page.tsx` -> `@modules/academy/athletes/src/presentation/views/AcademyAthletesView`
- `/academy/enrollments/page.tsx` -> `@modules/academy/enrollments/src/presentation/views/AcademyEnrollmentsView`
- `/academy/groups/page.tsx` -> `@modules/academy/groups/src/presentation/views/AcademyGroupsView`
- `/academy/groups/[id]/page.tsx` -> `@modules/academy/groups/src/presentation/views/TrainingGroupDetailView`
- `/academy/locations/page.tsx` -> `@modules/academy/locations/src/presentation/views/ExternalLocationsView`
- `/academy/offerings/page.tsx` -> `@modules/academy/offerings/src/presentation/views/ProgramOfferingsView`
- `/academy/programs/page.tsx` -> `@modules/academy/programs/src/presentation/views/AcademyProgramsView`
- `/academy/seasons/page.tsx` -> `@modules/academy/seasons/src/presentation/views/AcademySeasonsView`
- `/academy/trials/page.tsx` -> `@modules/academy/trials/src/presentation/views/AcademyTrialsView`
- `/academy/page.tsx` -> Already imported from `@modules/academy/academy-overview/src/presentation/views/AcademyOverviewView`

Existing module barrel files (`@modules/academy/*/index.ts`) remain intact so external consumers of services, repositories, and domain models are unaffected.

---

## 3. Verification Evidence

### 3.1 TypeScript Typecheck
- **Command**: `pnpm exec tsc --noEmit`
- **Result**: Exit code `0` (0 errors)

### 3.2 Production Next.js Build
- **Command**: `pnpm build` (`next build`)
- **Result**: Exit code `0`
- **Build Stats**:
  - Compiled successfully in 46s
  - Generating static pages: 158/158 pages generated
  - All 10 Academy routes verified:
    - `ƒ /academy`
    - `ƒ /academy/athletes`
    - `ƒ /academy/enrollments`
    - `ƒ /academy/groups`
    - `ƒ /academy/groups/[id]`
    - `ƒ /academy/locations`
    - `ƒ /academy/offerings`
    - `ƒ /academy/programs`
    - `ƒ /academy/seasons`
    - `ƒ /academy/trials`

### 3.3 Vitest Unit & Integration Tests
- **Command**: `pnpm exec vitest run src/modules/academy`
- **Result**: 12/12 test files passed, 42/42 tests passed.
