# Next.js Architecture

> **Source**: `NEXORA-Frontend/src/app/`, `NEXORA-Frontend/src/core/`, `NEXORA-Frontend/src/modules/`
> **Depth**: App Router, page structure, connector pattern.

---

## Directory Structure

```
NEXORA-Frontend/src/
├── app/                          # Next.js App Router (CONNECTORS ONLY)
│   ├── (modules)/                # Grouped routes (layout shared)
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx      # Server Component → imports DashboardView
│   │   │   ├── user-management/
│   │   │   │   └── page.tsx      # Server Component → imports UserManagementView
│   │   │   └── ...
│   │   └── layout.tsx            # Admin layout (sidebar, topbar)
│   ├── auth/
│   │   ├── login/page.tsx        # Login page connector
│   │   └── register/page.tsx     # Register page connector
│   ├── layout.tsx                # Root layout (providers)
│   └── page.tsx                  # Home redirect
│
├── core/                         # Shared infrastructure
│   ├── ui/                       # Shadcn UI components
│   ├── providers/                # Context providers
│   ├── locales/                  # Shared kernel: ar.ts, en.ts (common keys only)
│   ├── hooks/                    # use-module-locales (lazy locale registry)
│   ├── store/                    # Zustand stores
│   ├── network/                  # API service
│   ├── crud/                     # Generic CRUD system
│   └── common/                   # Result, AppError, utils
│
└── modules/                      # Business modules
    ├── auth/                     # Auth module
    ├── home/                     # Home module
    └── admin/                    # Admin module
        ├── locales/              # Co-located EN + AR locale files
        │   ├── admin.en.ts       # English translations
        │   ├── admin.ar.ts       # Arabic translations
        │   └── index.ts          # Barrel re-export
        ├── dashboard/            # Dashboard submodule
        ├── user-management/      # User management submodule
        └── ...
```

> **Locale Architecture**: Each module owns its translations in a `locales/` directory. Views register
> them lazily via `useModuleLocales(() => import("./locales"), "module-name")`. Only truly shared keys
> (validation, common UI, navigation) remain in `core/locales/`.

---

## Connector Pattern

Every `page.tsx` in `src/app/` is a thin connector:

```typescript
// src/app/(modules)/admin/user-management/page.tsx
import { Metadata } from 'next';
import { UserManagementView } from '@modules/admin/user-management/src/presentation/views/UserManagementView';

export const metadata: Metadata = {
  title: 'User Management | NEXORA',
};

export default function UserManagementPage() {
  return <UserManagementView />;
}
```

### Rules
1. `src/app/` files are **Server Components** (no `'use client'`)
2. They **only** import views from modules and render them
3. All logic, state, and interactivity lives in the module views
4. `metadata` export for SEO is the only "work" done in page files

---

## Root Layout

```typescript
// src/app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <MainProvider>
          {children}
        </MainProvider>
      </body>
    </html>
  );
}
```

`MainProvider` wraps:
1. `QueryClientProvider` — TanStack Query
2. `LanguageProvider` — i18n with RTL support
3. `TooltipProvider` — Shadcn tooltips
4. `Toaster` — Toast notifications

---

## Path Aliases

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@core/*": ["./src/core/*"],
      "@modules/*": ["./src/modules/*"]
    }
  }
}
```
