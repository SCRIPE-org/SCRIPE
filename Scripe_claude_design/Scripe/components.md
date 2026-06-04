# components.md — Auth Component Catalog & Conventions

**To the agent:** Scripe already ships a full UI primitive library at
`src/core/ui/*` (shadcn/Radix + Tailwind + CVA, themed via CSS variables). The
redesign **uses and restyles these primitives — it does not replace them.** Apply
the Scripe palette through the token layer (`design.md`) so every component
inherits the brand automatically. **Do not hardcode colors in components.**

---

## 1. Where things live

- **UI primitives:** `src/core/ui/*` — `button`, `input`, `password-input`,
  `input-otp`, `label`, `checkbox`, `card`, `alert`, `badge`, `loading-spinner`,
  `dialog`, `toast`/`sonner`, `tooltip`, `select`, `tabs`, etc.
- **Auth-specific components:** `src/modules/auth/signin/src/presentation/components/`
  — `CredentialsForm`, `TwoFactorForm`, `SsoProviderButtons`,
  `PostCredentialWorkspaceSelector`, `WorkspaceCard`, `LoginBranding`,
  `LoginTopActions`, `LoginFormRouter`, `LoginLayoutRouter`.
- **Layouts:** `.../components/layouts/*` — 25+ login layouts (Glassmorphism,
  DualPanel, SplitLeft/Right, Spotlight, Magazine, …) chosen by branding config.
- **Content blocks:** `.../components/blocks/*` — composable branded blocks
  (Heading, Cta, FeatureList, Testimonial, Stats, LogoCloud, …).

## 2. Theming model (how the brand reaches components)

Components read **semantic CSS variables / Tailwind tokens**, not raw hex:

`--primary`, `--primary-foreground`, `--background`, `--foreground`,
`--muted`, `--muted-foreground`, `--border`, `--ring`, `--destructive`, `--card`.

→ The Scripe redesign maps these tokens to the palette in `design.md` (primary =
violet `#7C3AED`, gradient for the primary CTA, etc.). Set them once in the theme
layer; every primitive + auth component updates. **Never** write `#7C3AED` inside
a component — use `bg-primary`, `text-primary`, `border-border`, `ring-ring`, …

## 3. Core auth components — required states

Every interactive component must define all visual states:
`default · hover · focus-visible · active · disabled · loading · error`.

| Component | Built on | Notes |
| --- | --- | --- |
| **Primary CTA** | `button` (CVA) | uses Scripe **gradient** bg; spinner + disabled on submit; `active:scale-[0.98]` |
| **Text field** | `input` + `label` | focus ring = `--ring`; inline error via `aria-describedby`; **`box-sizing:border-box`** (the RTL overflow bug) |
| **Password field** | `password-input` | show/hide toggle on the inline-end side; value stays LTR |
| **OTP / 2FA code** | `input-otp` | 6 slots (3–3 group); **`dir="ltr"` even in RTL**; `onComplete` auto-submits |
| **Backup code** | `input` | mono, `XXXX-XXXX`, LTR |
| **Checkbox ("stay signed in")** | `checkbox` | brand check fill |
| **SSO buttons** | `button` variant | provider icon + label; equal-width row via flex `gap` |
| **Workspace card** | `card` | logo, name, disabled/suspended reason; keyboard-selectable |
| **Error banner** | `alert` | `role="alert"`, `--destructive`; generic copy |
| **Toast** | `sonner`/`enhanced-toast` | success/error; RTL-aware |
| **Spinner** | `loading-spinner` | inline in CTA, `showText={false}` |

## 4. Conventions (match the existing code)

1. **Layout with flex/grid + `gap`** — never bare inline siblings or per-element
   margins (SSO row, chip row, button groups).
2. **RTL via logical utilities** — `ltr:mr-2 rtl:ml-2`, `inset-inline`,
   `text-start`. Code/OTP inputs are the exception (forced LTR).
3. **Icons:** `lucide-react` (e.g. `ShieldCheck`, `KeyRound`, `ArrowLeft/Right`).
   Don't hand-draw SVGs.
4. **i18n:** all copy through `t("auth.…")` (`auth.en.ts` / `auth.ar.ts`). No
   hardcoded strings.
5. **Variants via CVA**, not ad-hoc className soup; extend existing variants.
6. **Sizing:** keep hit targets ≥ 44px; the existing forms use `h-12`/`h-14`
   inputs and CTA — match that rhythm.
7. **Branding-aware:** components render inside branded layouts and must survive
   safe-mode fallback (`rules.md`).

## 5. Don't

- Don't fork a primitive to change a color — fix the token.
- Don't introduce a second button/input system.
- Don't bypass `LoginFormRouter` / `LoginLayoutRouter` routing.
- Don't ship a component whose states aren't all designed (§3).
