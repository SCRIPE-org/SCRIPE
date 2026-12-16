# Laboratoire de Thèmes (20)

Vitrine interactive et sélecteur des 20 directions visuelles SCRIPE CLI & Studio (/themes).

Theme Lab (/themes) présente les 20 thèmes SCRIPE avec bannières ASCII et palettes, enregistrés via `scripe theme set`.

```mermaid
graph LR
    catalog(["20 Thèmes"])
    preview(["Aperçu Direct"])
    persist(["scripe.config.json"])
    catalog -->|"Choisir"| preview
    preview -->|"Persister"| persist
```

## Catégories de Thèmes

| Catégorie | Directions Incluses |
| --- | --- |
| Flagship | Inclut `tri-material` basé sur Signal Lime (#C6FF00) et Graphite Slate. |
| Enterprise | Palettes haute lisibilité comme `titanium-cyber`. |
| Cyber | Palettes néon comme `hyper-neon`. |
| Sports | Palettes dédiées à Football Academy OS. |
| Minimal | Palettes sobres pour les longues sessions de débogage. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe theme list
$ scripe theme current
$ scripe theme preview tri-material
$ scripe theme set tri-material
```

> [!NOTE]
> **Configuration Partagée**
> 
> La sélection met à jour `scripe.config.json` pour la CLI et Studio.

---

## See Also

- [Documentation Plat Diag](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Documentation Term Palette](../../technical-docs/24-dev-tools/dt-studio/dt-studio-terminal)
- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

