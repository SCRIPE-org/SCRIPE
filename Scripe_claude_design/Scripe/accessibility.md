# accessibility.md — Accessibility & RTL Requirements

**To the agent:** Every auth screen must meet **WCAG 2.1 AA** and work fully in
**English (LTR) and Arabic (RTL)**. The codebase already has accessibility hooks
(`AccessibilityConfig`, `a11y.ariaLandmarks`, `a11y.errorAnnounce`) and an
i18n/RTL provider — build on them, don't bypass them.

---

## 1. Color & contrast

- Text vs background ≥ **4.5:1** (normal), ≥ **3:1** (large ≥ 24px / bold ≥ 19px).
- UI/focus indicators & icons ≥ **3:1** against neighbors.
- Verify both themes (the Scripe dark + light tokens) and under tenant branding.
- **Never use color alone** to convey state — pair with icon/text (error icon +
  message, not just red).

## 2. Keyboard

- Every control reachable & operable by keyboard; **logical tab order** matching
  visual order (and mirrored in RTL).
- **Visible focus** on all interactive elements (Scripe focus ring; don't remove
  outlines without a replacement).
- No keyboard traps. `Esc` closes dialogs/sheets. `Enter` submits the focused
  form (already wired in `TwoFactorForm`).
- Manage focus across steps: moving credentials → 2FA → workspace should move
  focus to the new view's heading/first field. Don't use `scrollIntoView`.

## 3. Screen readers / semantics

- One `<main>` landmark (gated by `a11y.ariaLandmarks`, `aria-label` from i18n).
- Real headings (`h1/h2`) in order; labels tied to inputs (`htmlFor`/`id`).
- Inline errors via `aria-describedby`; form-level errors in a container with
  `role="alert"` (live region) — already used by the safe-mode + error banners.
  Honor `a11y.errorAnnounce`.
- Loading: announce busy state (`aria-busy`/live region), not spinner-only.
- Icons are decorative → `aria-hidden`; icon-only buttons need `aria-label`.
- OTP input: group labelled; announce "code, digit N of 6".

## 4. Forms

- Visible, persistent labels (not placeholder-as-label).
- Errors: specific, adjacent, programmatically associated, **generic re: security**
  (don't reveal which field/account — see `security-policy.md`).
- Inputs: correct `type`, `autocomplete` (`username`, `current-password`,
  `one-time-code`), `inputmode` for codes.
- Don't disable paste on password/OTP fields.

## 5. RTL / bilingual (EN + AR)

- Drive direction from `dir`/`lang` (provider already sets these). Use **logical**
  CSS (`margin-inline`, `inset-inline`, `text-start`, `ltr:/rtl:` utilities).
- **Box model:** ensure `box-sizing: border-box` on inputs — the recent RTL bug
  was an input overflowing its container off the left edge because width+padding
  exceeded 100%. Watch for this class of issue.
- **Stay LTR even in RTL:** email, password value, OTP/backup codes, URLs. Set
  `dir="ltr"` on those fields (as `TwoFactorForm` does).
- Mirror directional icons (back/forward arrows) — code already swaps
  `ArrowLeft`/`ArrowRight` by `isRTL`.
- Fonts: Geist (LTR) ↔ Cairo (AR) auto-swap; verify line-height/clipping in Arabic
  (taller glyphs). Numerals: be intentional (Latin vs Arabic-Indic).
- Test every state (`auth-states.md`) in **both** directions.

## 6. Motion & preferences

- Respect `prefers-reduced-motion`: disable ambient/brand motion and step
  transitions' non-essential movement.
- Respect `prefers-color-scheme` for initial theme where appropriate.
- No content that flashes > 3×/sec.

## 7. Touch / responsive

- Hit targets ≥ **44×44px**; adequate spacing between targets.
- Works zoomed to 200% and at 320px width without loss of content/function.
- Don't rely on hover for essential info (touch has no hover).

---

### Definition of done (a11y)
- [ ] Keyboard-only pass through every state, LTR **and** RTL.
- [ ] Screen-reader pass (labels, errors announced, step focus moves).
- [ ] Contrast checked in dark + light + a branded tenant.
- [ ] `prefers-reduced-motion` honored.
- [ ] OTP/code/password fields LTR; arrows mirrored; no input overflow in RTL.
- [ ] 200% zoom / 320px width OK.
