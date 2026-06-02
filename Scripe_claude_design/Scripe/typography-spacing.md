# typography-spacing.md — Type, Spacing, Radius & Elevation

**To the agent:** `design.md` owns color. This file owns the rest of the design
system: type, spacing, radius, elevation, motion. Wire these into the theme/token
layer (Tailwind config + CSS variables) so components inherit them — no magic
numbers in components.

---

## 1. Typeface

| Role | Family | Notes |
| --- | --- | --- |
| UI / body (LTR) | **Geist** | weights 300–700 |
| Mono / codes / labels | **Geist Mono** | OTP, backup codes, eyebrow labels |
| Arabic / RTL | **Cairo** | auto-applied via `html[lang="ar"]`, `[dir="rtl"]` |

- Mono is used for: code/OTP inputs, uppercase eyebrow labels (`.15em` tracking),
  compliance/status footers. Keep mono LTR even in RTL.
- Body line-height 1.5–1.6; headings 1.05–1.15. Tighten heading tracking
  (`-0.02em` to `-0.025em`). Use `text-wrap: pretty` on paragraphs.

## 2. Type scale

| Token | Size / line-height | Use |
| --- | --- | --- |
| `display` | 40–56px / 1.05 | hero headline (clamp on viewport) |
| `h1` | 30–32px / 1.1 | page title |
| `h2` | 24–26px / 1.15 | card title ("Welcome back") |
| `body-lg` | 16px / 1.6 | lead paragraph |
| `body` | 14–15px / 1.6 | default |
| `label` | 11–12px / 1.4, mono, uppercase, `.15em` | field labels, eyebrows |
| `caption` | 11px / 1.4 | footnotes, compliance |

> Minimums: never below **11px** for incidental text, **14px** for body. Hit
> targets ≥ **44px**.

## 3. Spacing scale (4px base)

`4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 56 · 64`

- Field-to-field gap: 16px. Label-to-input: 7–8px. Section gap inside card:
  22–32px. Card padding: 32–34px.
- **Always use flex/grid `gap`** for groups (button rows, chip rows, SSO row) —
  not margins or inline whitespace.

## 4. Radius

| Token | Value | Use |
| --- | --- | --- |
| `sm` | 8px | chips, small controls, SSO buttons |
| `md` | 10–12px | inputs, primary CTA |
| `lg` | 16px | inner panels |
| `xl` | 20px | the auth card |
| `full` | 999px | pills, method chips, status dots |

## 5. Elevation & effects

- **Card shadow (dark):** deep, soft — `0 30px 80px rgba(0,0,0,.6)` + inset
  hairline highlight. **(light):** `0 30px 80px rgba(76,29,149,.12)`.
- **Primary CTA glow:** brand-tinted shadow (heavier in dark, softer in light)
  + top inner shine.
- **Field focus ring:** `0 0 0 4px rgba(124,58,237,.18)` + brand border.
- **Glass:** `backdrop-filter: blur(24px)` on the auth card.
- Borders/dividers are **brand-tinted, low-alpha** — never neutral gray.

## 6. Motion

| Token | Value | Use |
| --- | --- | --- |
| `fast` | 150ms | hover/focus/color transitions |
| `base` | 250–350ms | theme/lang switch, step transitions |
| `press` | `scale(0.98)` | button active |

- Easing: `ease` / `ease-in-out`. Ambient brand animations (aurora drift, float,
  breathe) are slow (4–22s) and subtle.
- **Honor `prefers-reduced-motion`** — disable ambient + non-essential motion.

## 7. Layout

- Auth form column width: `--login-form-width` (default ~380px); card ~430px.
- Responsive breakpoint used by the hero/stage: ~880px (single-column below).
- Maintain generous letterboxing/margins; center the card; never let content
  touch viewport edges on mobile.

---

### Rules
- Tokenize everything here; components reference tokens, not literals.
- Same scale across LTR/RTL; only the font family swaps for Arabic.
- Respect `prefers-reduced-motion` and minimum sizes.
