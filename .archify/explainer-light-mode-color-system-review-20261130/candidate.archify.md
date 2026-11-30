# Why does SCRIPE Light Mode feel off and does off-white fix it? {#light-mode-review}

Changing the background to off-white will not fix Light Mode because `--nx-ground` is already off-white (`#F7F8F5`). Six structural token defects across `globals.css` and `@core/ui/*` cause the glare, muddy olive tint, and broken visual hierarchy.[](source:globals-tokens)

- Signal Lime buttons (`#C6FF00`) measure `1.19:1` against white cards, failing WCAG 1.4.11 non-text boundaries while `--primary` (`#4C6200`) renders dark olive elsewhere.[](source:button-src)
- Secondary and disabled buttons both read `--nx-raised` (`#EEF0EB`) with `--nx-line` (`#CFD4CD`), making clickable secondary actions look disabled.[](source:button-src)
- `--nx-line` (`#CFD4CD`, `1.51:1`) and `--nx-line-hi` (`#767C75`, `4.28:1`) create dark wireframe outlines around resting inputs, cards, and outline buttons.[](source:input-src)
- Fourteen `data-light-bg-theme` presets override `--background` and `--card` while 2,832 `--nx-*` call sites ignore them.[](source:globals-presets)

@answer scope="SCRIPE-Frontend 9fb8ce89c · Light Mode · Relay vNext & Nexus"
@meta locale=en
@source globals-tokens title="SCRIPE-Frontend globals.css (Light Tokens)" path=src/app/globals.css lines=308:340
@source globals-nx title="SCRIPE-Frontend globals.css (Nexus Light Ladder)" path=src/app/globals.css lines=4616:4680
@source globals-presets title="SCRIPE-Frontend globals.css (Light Background Presets)" path=src/app/globals.css lines=928:1148
@source button-src title="Core Button Variants" path=src/core/ui/button.tsx lines=30:75
@source card-src title="Core Card Styles" path=src/core/ui/card.tsx lines=60:109
@source input-src title="Core Input Field Variants" path=src/core/ui/input.tsx lines=34:69
@source design-doc title="Relay vNext Design Contract" path=DESIGN.md lines=72:149

## How do Light Mode tokens collide in the shell? {#token-flow}

@architecture id=light-token-collision title="Light Mode token resolution and split-brain defects"
| role frontend | Visual Consumer |
| role backend | Token Source |
| role security | Conflict / Defect |
| scripe | `--scripe-*` Source | backend | source:globals-tokens |
| nx | `--nx-*` Shell Tokens | backend | source:globals-nx |
| presets | `data-light-bg-theme` | backend | source:globals-presets |
| btn | `<Button>` Primary & Sec | frontend | source:button-src |
| card | `<Card>` & `<Input>` | frontend | source:card-src |
| split | Olive vs Lime Split | security |
| scripe > nx | aliases base |
| nx > btn | Lime 1.19:1 / Raised collide | emphasis |
| nx > card | 1.51:1 / 4.28:1 borders |
| presets > card | `--background` only | dashed |
| btn > split | `#C6FF00` vs `#4C6200` | security |

@steps id=token-flow-steps
| step-source | `--scripe-*` Source | Defines `#F7F8F5` ground, `#FFFFFF` surface, `#C6FF00` lime fill, and `#4C6200` olive text. | light-token-collision | scripe |
| step-nx | `--nx-*` Shell Tokens | Maps `--nx-raised` to `#EEF0EB` (darker than white) and `--nx-line-hi` to `#767C75`. | light-token-collision | nx |
| step-btn | `<Button>` Primary & Sec | Primary `<Button>` paints `#C6FF00` while `bg-primary` paints `#4C6200`; `secondary` shares `bg-nx-raised` with `disabled`. | light-token-collision | btn |
| step-card | `<Card>` & `<Input>` | Inputs read `#F7F8F5` ground inside `#FFFFFF` cards with `#767C75` borders; elevated cards step darker. | light-token-collision | card |
| step-presets | `data-light-bg-theme` | Overrides `--background` and `--card` (`15` TSX hits) while `2,832` `--nx-*` usages ignore it. | light-token-collision | presets |

## What do WCAG contrast ratios and TSX counts show? {#contrast-audit}

Neutral text (`#0D0D0E`, `#4B504C`, `#5E635E`) passes WCAG AA (`6.14:1` to `19.43:1` on white). Visual strain comes from low surface contrast, failing non-text CTA edges, and heavy borders.

| Token Pair | Measured Ratio | UX Verdict |
| --- | --- | --- |
| `--nx-ground` `#F7F8F5` vs `#FFFFFF` | `1.07:1` | Weak card lift {caution:Blends} |
| `--nx-surface` `#FFFFFF` vs `--nx-raised` `#EEF0EB` | `1.15:1` | Inverted depth {bad:Darker} |
| `--nx-accent-fill` `#C6FF00` vs `#FFFFFF` | `1.19:1` | Button edge {bad:WCAG Fail} |
| `--nx-on-fill` `#0B0D10` on `#C6FF00` | `16.40:1` | Button text {good:AAA Pass} |
| `--nx-accent` `#4C6200` on `#FFFFFF` | `6.88:1` | Olive text {caution:Clashes} |
| `--nx-line` `#CFD4CD` on `#FFFFFF` | `1.51:1` | Grid borders {caution:Heavy} |
| `--nx-line-hi` `#767C75` on `#FFFFFF` | `4.28:1` | Input outlines {bad:Harsh} |
| `--nx-ink-3` `#5E635E` on `#FFFFFF` | `6.14:1` | Neutral ink {good:AA/AAA} |

```mermaid title="Token usage count across 2,079 SCRIPE-Frontend TSX files (measured)"
xychart-beta horizontal
  x-axis ["border-nx-line", "bg-nx-raised", "bg-nx-surface", "text-nx-accent", "bg-nx-accent-wash", "border-nx-line-hi", "bg-nx-ground", "bg-nx-accent-fill", "text/bg-primary"]
  y-axis "TSX occurrences" 0 --> 3200
  bar "TSX hits" [3082, 1308, 1257, 1120, 474, 439, 267, 204, 200]
```

## Which light-theme architecture fixes these defects? {#design-options}

Three candidate architectures solve the split-brain primary, secondary-vs-disabled collision, and olive clash in different ways.

| Dimension | Current Light Mode | Option A: Ink-Primary Neutral |
| --- | --- | --- |
| Ground & Surface | `#F7F8F5` & `#FFFFFF` (`1.07:1`) | `#F4F5F6` & `#FFFFFF` (`1.09:1`, zero tint) {good:Clean} |
| Primary CTA | `#C6FF00` button / `#4C6200` `--primary` {bad:Split} | Unified `#111315` Ink fill + `#FFFFFF` (`18.6:1`) {good:Unified} |
| Secondary vs Disabled | Both use `#EEF0EB` + `#CFD4CD` {bad:Identical} | White + `#D1D5DB` vs `#F3F4F6` + `#6B7280` {good:Distinct} |
| Hairlines & Inputs | `#CFD4CD` (`1.51:1`) & `#767C75` (`4.28:1`) | `#E5E7EB` (`1.24:1`) & `#D1D5DB` (`1.47:1`) {good:Calm} |
| Signal Lime Role | Full CTA + `#4C6200` olive wash | Dark-anchored brand pip & status only {good:Restrained} |

| Dimension | Option B: Mineral Sheet + Lime | Option C: Crisp Neutral + Pine |
| --- | --- | --- |
| Ground & Surface | `#F2F4F0` rail frame + `#FFFFFF` (`1.11:1`) {good:Clear L-Frame} | `#F6F7F9` ground + `#FFFFFF` (`1.08:1`) |
| Primary CTA | `#C6FF00` + mandatory dark 1px edge {caution:High Glare} | Deep pine `#166534` + `#FFFFFF` (`7.1:1`) |
| Active Navigation | `#E8EBE5` pill + Lime dot pip | `#ECEEF2` pill + Pine accent |
| Brand Continuity | Closest to current `DESIGN.md` {good:Matches vNext} | Drops Lime and clashes with `--success` {bad:3-Green Risk} |

## What decisions unlock the next phase? {#decision-gate}

@callout id=open-decisions level=open-question title="Founder alignment required before CSS edits"
Confirm the primary CTA color and neutral ground temperature before running Goldfish stress-testing and updating `globals.css` or `DESIGN.md`.

- [ ] Decide primary Light Mode CTA: near-black Ink (`#111315`), dark-bordered Signal Lime (`#C6FF00`), or deep pine (`#166534`).
- [ ] Pick Light Mode canvas temperature: cool neutral (`#F4F5F6`), warm mineral frame (`#F2F4F0`), or pure white.
- [ ] Decide whether to wire `data-light-bg-theme` into `--nx-*` or prune unused presets and fix the 9 failing `:root[data-theme]` swatches.
- [ ] Confirm whether `SCRIPE-Frontend/DESIGN.md` updates alongside the token migration.
