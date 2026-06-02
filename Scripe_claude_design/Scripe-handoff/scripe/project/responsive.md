# responsive.md — Responsiveness & Adaptiveness

**To the agent:** Every auth screen must work from a **320px phone to an ultrawide
desktop**, in **portrait and landscape**, with **EN (LTR) and AR (RTL)**, in
**light and dark**, and adapt to user/device preferences. This file is the
authoritative responsive spec. Pair with `typography-spacing.md` and
`accessibility.md`.

---

## 1. Breakpoints

| Token | Range | Auth layout |
| --- | --- | --- |
| `xs` | < 480px | single column, full-width card, hero hidden, compact lockup on top |
| `sm` | 480–767px | single column, centered card (max 440px), hero hidden |
| `md` | 768–1023px | single column or split depending on screen; card centered |
| `lg` | 1024–1439px | **split**: hero (left) + card (right) — the Vault layout |
| `xl` | ≥ 1440px | split with more breathing room; cap content width, letterbox sides |

> The implemented Vault stage already switches to single-column below **880px**
> (`narrow`). Keep that, and additionally tighten paddings/type below 480px.

## 2. Per-screen adaptive behavior

- **Login (Vault):** `lg+` shows the hero + 3D logo on the left and the glass card
  on the right. Below 880px: hide the hero, show a compact lockup + scaled logo
  above a full-width card. Method chips wrap; SSO buttons stay a row until ~360px
  then stack.
- **2FA / Phone OTP:** OTP segments shrink on small screens (46→40→36px), keep the
  3–3 grouping; never overflow. Stay LTR.
- **Workspace picker:** cards full-width, comfortable 44px+ tap targets, scroll if
  many.
- **Forgot / Reset / Change password:** single-column card at all sizes.
- **Signup wizard:** plan grid is `repeat(auto-fit, minmax(180px, 1fr))` → 4-up on
  desktop, 2-up on tablet, 1-up on phone. Stepper labels collapse to numbers on
  `xs`. Form steps cap at ~440px. Monthly/annual toggle + currency wrap.
- **Toolbar (theme/lang):** stays top-inline-end; on `xs` it may reduce to icons.

## 3. Fluid sizing

- Headlines use `clamp()` (e.g. hero `clamp(40px, 4.6vw, 56px)`).
- Cards: `width: min(440px, 94vw)`; never a fixed width that can overflow.
- Use `%`, `fr`, `minmax`, `auto-fit/auto-fill`, and `gap` — not fixed pixel
  columns. Inputs are `width:100%` + `box-sizing:border-box` (the RTL-overflow fix).
- Respect safe areas on mobile: `env(safe-area-inset-*)` for notches.

## 4. Input & viewport hygiene (mobile)

- `<meta name="viewport" content="width=device-width,initial-scale=1">` (present).
- Use `inputmode` + `autocomplete` (`username`, `current-password`,
  `one-time-code`) so mobile keyboards & autofill behave.
- Avoid layout jump when the on-screen keyboard opens; keep the active field and
  primary CTA reachable (scroll container, not fixed overlap).
- Font-size ≥ 16px on text inputs to prevent iOS auto-zoom.
- Don't disable pinch-zoom.

## 5. Touch & pointer

- Hit targets ≥ **44×44px**; spacing between targets ≥ 8px.
- Don't rely on hover — provide focus/active equivalents (touch has no hover).
- Larger tap padding on chips/links on coarse pointers
  (`@media (pointer: coarse)`).

## 6. Orientation & unusual viewports

- Landscape phone (short height): card scrolls within the stage; logo/hero may
  hide to save vertical space.
- Very tall/!narrow: keep content vertically centered, cap max width.
- Works at **200% browser zoom** and at **320px** width with no loss of function
  (WCAG reflow).

## 7. Preference adaptiveness

- `prefers-color-scheme` → initial theme (still user-toggleable).
- `prefers-reduced-motion` → disable ambient/brand motion (aurora drift, float,
  scan) and non-essential transitions.
- `prefers-contrast: more` → strengthen borders/text contrast.
- `prefers-reduced-data` (where supported) → skip heavy decorative imagery.
- Honor OS language/direction for the initial `lang`/`dir`.

## 8. Performance / adaptiveness

- Lazy-load heavy decorative assets (3D logo) below the fold / on small screens.
- Cap particle/animation counts on low-power devices.
- Avoid reflow thrash; prefer transform/opacity for animation.

---

### Definition of done (responsive)
- [ ] Every screen verified at 320 / 375 / 768 / 1024 / 1440px, both orientations.
- [ ] EN + AR (RTL) at each width; codes/OTP stay LTR; arrows mirrored.
- [ ] Light + dark at each width.
- [ ] No horizontal scroll, no overflow, no overlap with the mobile keyboard.
- [ ] Tap targets ≥ 44px; 200% zoom OK; safe-area insets respected.
- [ ] `prefers-reduced-motion` / `prefers-color-scheme` / `prefers-contrast` honored.
