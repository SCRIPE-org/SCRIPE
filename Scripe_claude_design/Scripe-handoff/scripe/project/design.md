# Scripe — Design System & Color Directive

**To the agent / app:** This document is an instruction, not a reference. You are
to **replace the app's existing design system with the Scripe system defined
below**, end to end. That means:

1. **Rewire the Settings / Theme Provider** — swap every existing color token,
   theme value, and palette constant for the Scripe tokens in §1–§2. Do not keep
   old colors side-by-side; the Scripe palette becomes the only source of truth.
2. **Propagate through the whole app** — every screen, component, button, card,
   field, border, and state must resolve its color from these tokens. No
   hardcoded hex left behind in components.
3. **Keep both themes wired** — dark (default) and light must both map to the
   token sets in §2, switched through the existing provider.
4. **Do not invent colors.** If you need a shade that isn't here, derive it from
   the brand palette (§1) — never introduce a new hue.

> **Brand in one line:** purple (`#A855F7`) → violet (`#7C3AED`) → indigo (`#6366F1`) → blue (`#3B82F6`), with a **cyan** glow accent (`#22D3EE`).

---

## 1. Primary brand palette

These are the core brand colors. **Use the violet `#7C3AED` as the primary brand color** and the gradient for hero / CTA moments.

| Token        | Hex       | Role                                |
| ------------ | --------- | ----------------------------------- |
| `purple`     | `#A855F7` | Top of brand gradient               |
| `violet`     | `#7C3AED` | **Brand primary** (default actions) |
| `indigo`     | `#6366F1` | Gradient mid                        |
| `blue`       | `#3B82F6` | Gradient end                        |
| `blueDeep`   | `#1D4ED8` | Deep blue (pressed / depth)         |
| `cyan`       | `#22D3EE` | Accent / glow                       |
| `cyanSoft`   | `#67E8F9` | Soft accent                         |

### The signature brand gradient

Use this for the primary button, hero text, and key accents:

```css
background: linear-gradient(180deg,
  #A855F7 0%,
  #7C3AED 40%,
  #4F46E5 75%,
  #3B82F6 100%);
```

### CSS variables (drop into `:root`)

```css
:root {
  --brand-purple:    #A855F7;
  --brand-violet:    #7C3AED;  /* primary */
  --brand-indigo:    #6366F1;
  --brand-blue:      #3B82F6;
  --brand-blue-deep: #1D4ED8;
  --brand-cyan:      #22D3EE;  /* accent */
  --brand-cyan-soft: #67E8F9;

  --brand-gradient: linear-gradient(180deg, #A855F7 0%, #7C3AED 40%, #4F46E5 75%, #3B82F6 100%);
}
```

---

## 2. Theme tokens

Scripe ships in **dark** (default) and **light**. Map your semantic tokens to these.

### Dark theme (default)

| Purpose             | Value                                                                 |
| ------------------- | --------------------------------------------------------------------- |
| Background          | `#06060E`                                                             |
| Background gradient | `radial-gradient(140% 90% at 25% 25%, #1A1140 0%, #0A0820 40%, #06060E 80%, #04040A 100%)` |
| Card background     | `linear-gradient(180deg, rgba(20,12,46,.78), rgba(10,8,28,.85))`      |
| Card border         | `rgba(168,85,247,.22)`                                                |
| Text                | `#F5F2FF`                                                             |
| Text (muted)        | `rgba(245,242,255,.62)`                                               |
| Text (faint)        | `rgba(245,242,255,.40)`                                               |
| Heading gradient    | `linear-gradient(180deg, #F5F2FF 0%, #C7B8F0 100%)`                   |
| Divider             | `rgba(255,255,255,.08)`                                               |
| Accent              | `#A855F7`                                                             |
| Accent text         | `#C4B5FD`                                                             |
| Field background    | `rgba(255,255,255,.03)`                                               |
| Field border        | `rgba(255,255,255,.08)`                                               |
| Field border focus  | `rgba(168,85,247,.55)`                                                |
| Field focus ring    | `0 0 0 4px rgba(124,58,237,.18)`                                      |
| Success dot         | `#10B981`                                                             |

### Light theme

| Purpose             | Value                                                                 |
| ------------------- | --------------------------------------------------------------------- |
| Background          | `#F4F1FB`                                                             |
| Background gradient | `radial-gradient(140% 90% at 25% 25%, #FFFFFF 0%, #F1ECFB 45%, #E4DAF6 80%, #D6C8EF 100%)` |
| Card background     | `linear-gradient(180deg, rgba(255,255,255,.98), rgba(250,248,255,.96))` |
| Card border         | `rgba(124,58,237,.18)`                                                |
| Text                | `#1A0F3D`                                                             |
| Text (muted)        | `rgba(26,15,61,.66)`                                                  |
| Text (faint)        | `rgba(26,15,61,.42)`                                                  |
| Heading gradient    | `linear-gradient(180deg, #1A0F3D 0%, #4C1D95 100%)`                   |
| Divider             | `rgba(76,29,149,.10)`                                                 |
| Accent              | `#7C3AED`                                                             |
| Accent text         | `#6D28D9`                                                             |
| Field background    | `rgba(124,58,237,.04)`                                                |
| Field border        | `rgba(76,29,149,.12)`                                                 |
| Field border focus  | `#7C3AED`                                                             |
| Field focus ring    | `0 0 0 4px rgba(124,58,237,.18)`                                      |
| Success dot         | `#059669`                                                             |

> The **primary button uses the same brand gradient** in both themes — only its
> shadow changes (heavier in dark, softer in light).

---

## 3. Usage rules

1. **Primary action / CTA** → brand gradient. One per view, max.
2. **Default brand color** for links, focus states, active chips → `#7C3AED` (violet).
3. **Accent / glow** (ambient orbs, highlights) → cyan `#22D3EE`, used sparingly.
4. **Borders & dividers** are brand-tinted, low-alpha — never pure gray.
5. Keep whites/blacks **tinted toward purple** (`#F5F2FF`, `#06060E`), never neutral `#FFF` / `#000`.
6. **Status:** success green `#10B981` (dark) / `#059669` (light).

---

## 4. Fonts (for reference)

- **UI / body:** `Geist`
- **Mono / labels / codes:** `Geist Mono`
- **Arabic:** `Cairo`

---

## 5. Wiring it into the Settings / Theme Provider

The provider is the **only** place colors are defined. Shape it like this so
every consumer reads from one object per theme:

```js
const SCRIPE_BRAND = {
  purple: '#A855F7', violet: '#7C3AED', indigo: '#6366F1',
  blue: '#3B82F6', blueDeep: '#1D4ED8',
  cyan: '#22D3EE', cyanSoft: '#67E8F9',
};

const SCRIPE_THEMES = {
  dark:  { /* §2 dark tokens */  accent: SCRIPE_BRAND.purple, /* … */ },
  light: { /* §2 light tokens */ accent: SCRIPE_BRAND.violet, /* … */ },
};
```

Rules for the provider:

- **Default theme = `dark`.** Persist the user's choice (e.g. `localStorage`).
- The **primary button gradient is theme-independent** — same gradient in both,
  only the shadow changes.
- Expose tokens through context/CSS variables so components never import hex
  directly. Migrate any component still holding a literal color onto a token.
- When you replace the old provider values, **delete the old palette** — do not
  leave dead color constants that could be picked up by mistake.
