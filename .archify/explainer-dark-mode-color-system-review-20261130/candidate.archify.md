# Does SCRIPE Dark Mode pass UX standards and what breaks today? {#dark-mode-review}

Dark Mode passes text and status badge contrast (`4.59:1` to `18.25:1`) with monotonic elevation, yet seven token defects degrade comfort and consistency.[](source:globals-dark)

- Cool blue-slate surfaces (`215°`) fight warm green-tinted text (`#F7F8F5`) and contradict `DESIGN.md` neutral blacks.[](source:design-dark)
- `globals.css` lacks `color-scheme: dark`, so native scrollbars, date pickers, and selects render light browser chrome.
- `secondary` and `disabled` buttons share `--nx-raised` (`#1F242B`) and `--nx-line` (`#30363D`), while `#6E7681` creates `4.24:1` chalky outlines.[](source:button-dark)
- Spread-out Signal Lime causes halation, `button.tsx` paints a dark top-edge smudge, and `28` dark presets bypass `--nx-*`.[](source:globals-dark-presets)

@answer scope="SCRIPE-Frontend 9fb8ce89c · Dark Mode · Relay vNext & Nexus"
@meta locale=en
@source globals-dark title="SCRIPE-Frontend globals.css (Dark Tokens)" path=src/app/globals.css lines=342:366
@source globals-nx-dark title="SCRIPE-Frontend globals.css (Nexus Dark Ladder)" path=src/app/globals.css lines=4550:4614
@source globals-dark-presets title="SCRIPE-Frontend globals.css (Dark Presets & Gradients)" path=src/app/globals.css lines=1387:1871
@source button-dark title="Core Button Variants" path=src/core/ui/button.tsx lines=30:75
@source dialog-dark title="Core Dialog & Modal Surfaces" path=src/core/ui/dialog.tsx lines=46:55
@source switch-dark title="Core Switch Control" path=src/core/ui/switch.tsx lines=111:176
@source design-dark title="Relay vNext Dark Theme Spec" path=DESIGN.md lines=118:131

## How do Dark Mode tokens break visual hierarchy? {#dark-token-flow}

@architecture id=dark-token-collision title="Dark Mode token flow and UI defects"
| role frontend | UI Surface |
| role backend | Token Source |
| role security | UX Defect |
| nx | `.dark` `--nx-*` Ladder | backend | source:globals-nx-dark |
| scrim | `--scrim` & `color-scheme` | backend | source:globals-dark |
| presets | `data-dark-bg` & Gradients | backend | source:globals-dark-presets |
| btn | `<Button>` & `<Switch>` | frontend | source:button-dark |
| modal | `<Dialog>` & `<Input>` | frontend | source:dialog-dark |
| clash | Slate / Chalk / Halation | security |
| nx > btn | Same raised & dark inset | emphasis |
| nx > modal | `#272D36` bg & `#6E7681` edge |
| scrim > modal | `285°` purple & light native UI | security |
| presets > nx | Ignored by `--nx-*` | dashed |
| btn > clash | Lime vs Mint + chalky borders | security |

@steps id=dark-flow-steps
| step-nx | `.dark` `--nx-*` Ladder | Uses blue-slate `#0B0D10` to `#272D36` instead of `DESIGN.md` neutral blacks and sets `--nx-line-hi` to `#6E7681`. | dark-token-collision | nx |
| step-btn | `<Button>` & `<Switch>` | Shares `#1F242B` across `secondary` and `disabled`, and paints an inverted dark inset line on Lime buttons. | dark-token-collision | btn |
| step-modal | `<Dialog>` & `<Input>` | Modals render on bright `#272D36` with `3.02:1` chalky borders while inputs drop 3 tiers to `#0B0D10`. | dark-token-collision | modal |
| step-scrim | `--scrim` & `color-scheme` | `--scrim` retains legacy `285°` violet hue and missing `color-scheme: dark` leaves native controls bright white. | dark-token-collision | scrim |
| step-presets | `data-dark-bg` & Gradients | `16` dark bg presets and `12` gradient presets (including Aurora purples) only touch `--background` and are ignored. | dark-token-collision | presets |

## What do Dark Mode contrast measurements reveal? {#dark-contrast-audit}

Dark Mode passes WCAG AA on text and status pills, but border jumps (`1.14:1` vs `4.24:1`) and bright modals distort visual hierarchy.

| Token Pair | Measured Ratio | UX Verdict |
| --- | --- | --- |
| `--nx-ground` `#0B0D10` vs `#15181C` | `1.09:1` | Clean step {caution:Blue-slate} |
| `--nx-line` `#30363D` on `#272D36` | `1.14:1` | Modal dividers {bad:Vanishes} |
| `--nx-line-hi` `#6E7681` on `#0B0D10` | `4.24:1` | Input outlines {bad:Chalky} |
| `--nx-ink-3` `#909691` on `#272D36` | `4.59:1` | Muted text {good:AA Pass} |
| `--nx-ink` `#F7F8F5` on `#15181C` | `16.70:1` | Body text {good:AAA Pass} |
| `--nx-accent` `#C6FF00` on `#15181C` | `15.01:1` | Signal Lime {caution:Halation} |
| `--nx-success` `#61D49A` on `#15181C` | `9.66:1` | Mint status {caution:Clashes Lime} |
| `--chart-6` `#008300` on `#15181C` | `3.60:1` | Chart green {bad:Too dim} |

```mermaid title="Dark Mode contrast distribution across surfaces, lines, text, and accents"
xychart-beta horizontal
  x-axis ["Line on Raised-2", "Ground vs Surface", "Chart-6 Green", "Line-hi on Ground", "Ink-3 on Raised-2", "Destructive", "Success Mint", "Signal Lime", "Ink on Surface"]
  y-axis "WCAG Contrast Ratio (:1)" 0 --> 18
  bar "Measured Ratio" [1.14, 1.09, 3.60, 4.24, 4.59, 6.42, 9.66, 15.01, 16.70]
```

## Which Dark Mode architectures and Light pairings work best? {#dark-options}

Three dark architectures resolve the temperature clash, chalky borders, and Lime glare, and pair directly with our Light Mode candidates.

| Dimension | Current Dark Mode | Option A: True Neutral Obsidian |
| --- | --- | --- |
| Surface Ramp | `#0B0D10` to `#272D36` (`215°` slate) {bad:Slate cast} | `#09090B`, `#121215`, `#1B1B1F`, `#242429` (`0–2%` chroma) {good:Neutral} |
| Modal & Hairlines | `#272D36` & `#6E7681` (`4.24:1`) {bad:Washed/Chalky} | `#18181C` & `#232328` / `#3A3A42` {good:Crisp} |
| Secondary vs Disabled | Both `#1F242B` + `#30363D` {bad:Identical} | `#1D1D22` + `#32323A` vs `#121215` + `#6E6E78` {good:Distinct} |
| Signal Lime Budget | All buttons, nav wash, text, switches | Single CTA, focus ring, live pips {good:Calm} |

| Dimension | Option B: Low-Chroma Carbon | Option C: OLED + White Primary |
| --- | --- | --- |
| Surface Ramp | `#0B0C0E` to `#23272D` (65% less slate) | `#000000`, `#0E0E10`, `#18181B` {good:Max Depth} |
| Primary CTA | `#C6FF00` + Ink (fixes top smudge) {caution:Still loud} | Inverted `#FFFFFF` + `#09090B` Ink {good:Zero Glare} |
| Light + Dark Pair | Pairs with Light Mineral `#F2F4F0` | Mirrors Light Ink `#111315` CTA {good:Symmetric} |

## What decisions align Light and Dark Mode together? {#dark-decision-gate}

@callout id=dark-open-decisions level=open-question title="Unified dual-theme decisions required before edits"
Lock the Light + Dark CTA pairing, neutral surface temperature, and preset policy before running Goldfish review and updating `globals.css`.

- [ ] Choose dual-theme pairing: Adaptive Hybrid (Light Ink CTA + Dark Restrained Lime), Maximal Symmetry (Ink/White CTAs), or Strict Relay vNext (Lime CTAs in both).
- [ ] Select Dark Mode surface ramp: True Neutral Obsidian (`#09090B`), Low-Chroma Carbon (`#0B0C0E`), or OLED Pitch-Black (`#000000`).
- [ ] Decide Signal Lime scope in Dark Mode navigation: neutral active pills with Lime pip, or Lime text and wash.
- [ ] Decide whether to wire verified dark presets into `--nx-*` and remove retired Aurora purple gradients.
