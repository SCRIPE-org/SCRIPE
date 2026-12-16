# Theme Lab (20)

Interaktive Vorschau und Umschaltung für alle 20 visuellen SCRIPE-Themes (/themes).

Theme Lab (/themes) präsentiert alle 20 SCRIPE-Designs inklusive ASCII-Banner, Glyphen und Farbpaletten und speichert die Auswahl über `scripe theme set`.

```mermaid
graph LR
    catalog(["20 Themes"])
    preview(["Live-Vorschau"])
    persist(["scripe.config.json"])
    catalog -->|"Auswählen"| preview
    preview -->|"Speichern"| persist
```

## Theme-Kategorien

| Kategorie | Enthaltene Richtungen |
| --- | --- |
| Flagship | Enthält `tri-material` basierend auf Signal Lime (#C6FF00) und Graphite Slate. |
| Enterprise | Kontrastreiche Datacenter-Paletten wie `titanium-cyber`. |
| Cyber | Neon-Paletten wie `hyper-neon` für markante Terminal-Akzente. |
| Sports | Telemetrie-Themes für das Football-Academy-OS. |
| Minimal | Ruhige, blendfreie Paletten für lange Debugging-Sessions. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe theme list
$ scripe theme current
$ scripe theme preview tri-material
$ scripe theme set tri-material
```

> [!NOTE]
> **Gemeinsame Konfiguration**
> 
> Die Auswahl aktualisiert `scripe.config.json` für CLI und Studio gleichermaßen.

---

## See Also

- [Plat Diag Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Term Palette Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-terminal)
- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

