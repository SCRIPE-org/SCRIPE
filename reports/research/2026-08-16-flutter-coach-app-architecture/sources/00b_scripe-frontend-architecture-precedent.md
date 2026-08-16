# SCRIPE-Frontend — In-House Architecture Precedent at 91 Modules (repo-internal primary evidence)

- URL: n/a — local repository `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` (Next.js web client)
- Retrieved: 2026-08-16
- Type: repo-internal / primary source code
- Credibility (1-5): **5** for "what this organisation actually does at scale"; **3** for
  "what the Flutter community should do" (different platform, different idioms).
- Recency: current working tree
- Bias: none as an incentive; the risk is over-generalising a React/Next pattern onto Flutter.

---

## 1. Measured layer usage across the production web client

Directory counts under `SCRIPE-Frontend/src/modules` (measured 2026-08-16):

| Layer directory | Module count |
|---|---|
| `src/` module roots | 91 |
| `presentation/viewmodels/` | **88** |
| `domain/` | 84 |
| `data/repositories/` | 84 |
| `data/services/` | 84 |
| `usecases/` / `use_cases/` / `use-cases/` | **0** |

Zero modules use per-operation use-case classes. This is not a small sample or an early-stage
codebase — it is 91 shipped modules.

## 2. The canonical module shape

Example, `src/modules/admin/customization/branding/src`:

```
data/
  demo/  mappers/  models/  repositories/  services/
domain/
  entities/  interfaces/  types/
presentation/
  components/  constants/  hooks/  viewmodels/  views/
```

Reading of the pattern:

- **feature-first at the top** (`modules/<area>/<module>`), layer-second inside the module.
- **MVVM** explicitly: `presentation/viewmodels` + `presentation/views`.
- **Repository pattern** with `data/mappers` translating DTO -> domain entity.
- **Dependency inversion**: `domain/interfaces` declares the contracts, `data/repositories`
  implements them.
- **No use-case layer.** Orchestration lives in `data/services` and `presentation/viewmodels`.

This is "Clean-lite": the two Clean Architecture ideas that pay for themselves (a domain model
independent of transport, and inverted repository dependencies) are kept; the one with the worst
boilerplate-to-value ratio at small team size (a class per operation) is dropped.

## 3. Localization is co-located per module

- **81** `locales/` directories under `src/`.
- Each holds e.g. `roles.ar.ts`, `roles.en.ts`, `index.ts`.

Localization is a module-local concern, not one central mega-file. Relevant to the Flutter
decision because Flutter's `gen-l10n` defaults to one ARB set per package — matching this
precedent implies either per-package l10n (each feature package gets its own `l10n.yaml`) or an
accepted deviation from house style.

## 4. RTL is handled by direction plumbing plus manual icon mirroring

`src/app/layout.tsx`:
> ```tsx
> <html lang={language} dir={direction} suppressHydrationWarning>
> ```

`src/app/global-error.tsx`:
> ```tsx
> <html lang={language} dir={language === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
> ```

`src/core/crud/components/generic-tree-view.tsx`:
> ```tsx
> const isRtl = direction === "rtl";
> const FirstPageIcon = isRtl ? ChevronsRight : ChevronsLeft;
> const PrevPageIcon = isRtl ? ChevronRight : ChevronLeft;
> const NextPageIcon = isRtl ? ChevronLeft : ChevronRight;
> const LastPageIcon = isRtl ? ChevronsLeft : ChevronsRight;
> ```

The same `isRtl ? A : B` icon-swap appears in `context-menu.tsx`, `dropdown-menu.tsx`,
`dialog.tsx`. On the web this is unavoidable manual work. Noted here because it is a place where
Flutter is *better* than the house precedent rather than equal to it — Flutter resolves
directional icons and directional insets automatically once `Directionality` is set, so the
mobile app should **not** port this manual-mirroring idiom.

## 5. Tenant branding is server-driven — theming is not a static asset

- Backend: `SCRIPE-Backend/src/Host/API/Controllers/Customization/ThemesController.cs`
- Frontend: `branding/src/data/{repositories,services}/ThemeBundle*`, `ThemeMarketplace*`,
  `data/models/ThemeBundleTypes.ts`, plus `src/core/plugins/plugin-sdk/PluginThemeSync.ts`
  and `src/core/providers/signup-theme.tsx`.

There is a theme **bundle** concept and a theme **marketplace**, fetched per tenant. Any mobile
theming design that assumes a single compile-time brand palette contradicts the platform this app
plugs into. The mobile theme layer must be able to take colour/typography values at runtime.

## 6. The web token strategy MUST NOT be copied to mobile

`src/core/common/secure-token-service.ts`:
> ```
> * Manages access token storage IN-MEMORY ONLY for maximum security.
> * The access token is NEVER persisted to localStorage or sessionStorage.
> *
> * On page reload, the token is gone — the app silently refreshes it
> * via the httpOnly refresh token cookie (handled by CookieAuthMiddleware).
> *
> * Refresh tokens are managed exclusively by httpOnly cookies
> * set by the backend CookieAuthMiddleware — never stored client-side.
> ```

This is correct **for a browser**, where httpOnly is the only way to keep a refresh token out of
reach of XSS. It does not transfer: a mobile app has no httpOnly cookie threat model, cannot rely
on a cookie jar surviving reinstall semantics predictably, and must persist the refresh token
itself. The mobile analogue of "httpOnly cookie" is OS-keystore-backed storage.

Usefully, the backend already supports both transports — `UserAuthController.RefreshToken` takes
`RefreshTokenRequest([Required] string RefreshToken)` from the **body** and is `[AllowAnonymous]`,
so the mobile path exists today and needs no backend change.

## What this supports / refutes

- **Supports (strongly):** feature-first + MVVM + repository is the house architecture, proven at
  91 modules. A Flutter app adopting the same shape inherits one shared mental model across web
  and mobile — a real onboarding/hiring benefit for a 1-3 dev team.
- **Refutes:** that full Clean Architecture with per-operation use-cases is needed to scale.
  This codebase reached 91 modules with zero use-case classes.
- **Supports:** runtime-configurable theming (rules out a purely compile-time token approach).
- **Refutes:** copying the web's in-memory-token / httpOnly-cookie scheme to mobile.
- **Caveat (recorded honestly):** this is a React/Next codebase. It is strong evidence about
  *organisational* fit and about the use-case question, and weak evidence about Flutter-specific
  idioms. It cannot alone satisfy the three-source rule for any Flutter-community claim.
