# Laboratorio de Temas (20)

Galería interactiva y selector para las 20 direcciones visuales de SCRIPE CLI y Studio (/themes).

Theme Lab (/themes) muestra los 20 estilos visuales de SCRIPE con banners ASCII y paletas, guardando la selección con `scripe theme set`.

```mermaid
graph LR
    catalog(["20 Temas"])
    preview(["Vista Previa"])
    persist(["scripe.config.json"])
    catalog -->|"Elegir"| preview
    preview -->|"Guardar"| persist
```

## Categorías de Temas

| Categoría | Estilos Incluidos |
| --- | --- |
| Flagship | Incluye `tri-material` con Signal Lime (#C6FF00) y Graphite Slate. |
| Enterprise | Paletas de alto contraste como `titanium-cyber`. |
| Cyber | Paletas neón como `hyper-neon`. |
| Sports | Paletas temáticas para Football Academy OS. |
| Minimal | Paletas sobrias de bajo deslumbramiento. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe theme list
$ scripe theme current
$ scripe theme preview tri-material
$ scripe theme set tri-material
```

> [!NOTE]
> **Estado Compartido**
> 
> Guardar un tema actualiza `scripe.config.json` para CLI y Studio.

---

## See Also

- [Documentación de Plat Diag](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Documentación de Term Palette](../../technical-docs/24-dev-tools/dt-studio/dt-studio-terminal)
- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

