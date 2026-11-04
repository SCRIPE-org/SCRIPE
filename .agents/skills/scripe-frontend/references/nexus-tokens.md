# SCRIPE Nexus Token System & Styling Reference

Comprehensive design token matrix and component styling rules for SCRIPE Light and Dark theme parity.

---

## 1. Ground & Surface Elevation Tokens

| Token | CSS Variable | Dark Theme Hex | Light Theme Hex | Usage |
|---|---|---|---|---|
| Ground | `--nx-ground` / `bg-nx-ground` | `#050506` | `#f7f8f5` | Canvas background, dashboard stage, page body |
| Surface | `--nx-surface` / `bg-nx-surface` | `#0d0d0e` | `#ffffff` | Primary cards, panels, table surfaces, modals |
| Raised | `--nx-raised` / `bg-nx-raised` | `#151719` | `#eef0eb` | Nested containers, hover fills, table headers, pills |
| Raised 2 | `--nx-raised-2` / `bg-nx-raised-2`| `#1d2022` | `#e6e8e3` | Progress track backgrounds, nested inputs, sliders |

---

## 2. Text & Ink Tokens

| Token | CSS Variable | Dark Theme Hex | Light Theme Hex | Usage |
|---|---|---|---|---|
| Ink 1 | `--nx-ink` / `text-nx-ink` | `#f7f8f5` | `#0d0d0e` | High-emphasis headings, card titles, key metric numbers |
| Ink 2 | `--nx-ink-2` / `text-nx-ink-2` | `#b9bdb8` | `#4b504c` | Body text, form labels, secondary descriptions |
| Ink 3 | `--nx-ink-3` / `text-nx-ink-3` | `#8c918d` | `#6f756f` | Muted captions, metadata, timestamps, table column headers |

---

## 3. Hairlines & Borders

| Token | CSS Variable | Dark Theme Hex | Light Theme Hex | Usage |
|---|---|---|---|---|
| Line | `--nx-line` / `border-nx-line` | `#2c3033` | `#d5d9d3` | Crisp resting card borders, divider lines (`divide-nx-line`) |
| Line High | `--nx-line-hi` / `border-nx-line-hi`| `#3f4347` | `#aeb4ad` | Interactive hover highlights (`hover:border-nx-line-hi`), active states |

---

## 4. Brand Accent & Contrast Invariant

- `--nx-accent-fill` (`#c6ff00` Signal Lime): Primary interactive button fill, active switches, and KPI indicators.
- `--nx-on-fill` (`#0d0d0e` Ink): Foreground color for text or icons placed on Signal Lime surfaces.
- `--nx-accent` (`#c6ff00` dark / `#4c6200` light): High-contrast accent outlines and text.

> ⚠️ **MANDATORY LAW: INK ON LIME ONLY**  
> Signal Lime (`#c6ff00`) is ultra-bright and high-luminance.  
> **NEVER use white text (`text-white`) or white icons on Signal Lime.**  
> Always use `text-nx-on-fill` or `text-black` to preserve WCAG AAA accessibility.

---

## 5. Semantic Status Tokens

Always map feature statuses, severity levels, and KPI trends to semantic tokens:

| State | Text Class | Pill Background | Border Class | Indicator Dot |
|---|---|---|---|---|
| Healthy / Success | `text-success` | `bg-success/10` | `border-success/20` | `bg-success shadow-[0_0_6px_rgba(34,197,94,0.7)]` |
| Degraded / Warning| `text-warning` | `bg-warning/10` | `border-warning/20` | `bg-warning shadow-[0_0_6px_rgba(234,179,8,0.7)]` |
| Incident / Destructive| `text-destructive`| `bg-destructive/10`| `border-destructive/20`| `bg-destructive shadow-[0_0_6px_rgba(239,68,68,0.7)]`|
| Info / Telemetry | `text-info` | `bg-info/10` | `border-info/20` | `bg-info shadow-[0_0_6px_rgba(14,165,233,0.7)]` |
| Primary / Action | `text-primary` | `bg-primary/10` | `border-primary/20` | `bg-primary shadow-[0_0_6px_rgba(198,255,0,0.7)]` |
