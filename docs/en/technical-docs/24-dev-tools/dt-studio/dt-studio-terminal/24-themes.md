# Theme Lab (20)

Interactive showcase and live switcher for all 20 SCRIPE CLI and Studio visual directions (/themes).

Theme Lab (/themes) showcases all 20 curated SCRIPE visual directions (`tri-material`, `titanium-cyber`, `hyper-neon`, etc.) with live ASCII banners, box-drawing glyphs, and color swatches, persisting selections via `scripe theme set`.

```mermaid
graph LR
    catalog(["20 Themes"])
    preview(["Live Preview"])
    persist(["scripe.config.json"])
    catalog -->|"Inspect"| preview
    preview -->|"Persist"| persist
```

## Theme Categories

| Category | Included Visual Directions & Purpose |
| --- | --- |
| Flagship | Includes `tri-material` (Direction #8) grounded in SCRIPE Signal Lime (#C6FF00), Mineral Silver, and Graphite Slate. |
| Enterprise | High-contrast datacenter palettes such as `titanium-cyber` for precision daily engineering. |
| Cyber | Vibrant neon/synth palettes such as `hyper-neon` with high-contrast terminal accents. |
| Sports | Club-inspired telemetry palettes tailored for Football Academy OS vertical engineering. |
| Minimal | Low-glare monochrome and distraction-free palettes for long debugging sessions. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe theme list
$ scripe theme current
$ scripe theme preview tri-material
$ scripe theme set tri-material
```

> [!NOTE]
> **Shared CLI & Studio State**
> 
> Activating a theme in Studio updates `scripe.config.json` so both `scripe` CLI banners and Studio components stay aligned.

---

## See Also

- [Plat Diag](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Term Palette](../../technical-docs/24-dev-tools/dt-studio/dt-studio-terminal)
- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

