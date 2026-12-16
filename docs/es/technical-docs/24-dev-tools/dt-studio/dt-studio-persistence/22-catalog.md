# Sincronización de Catálogo

Reconciliación visual (/catalog) de permisos, roles, funciones, ediciones, espacios de trabajo y menús frente a la base de datos.

La página Catalog Sync (/catalog) envuelve `scripe catalog discover`, `diff` y `sync` para detectar registros faltantes, modificados, renombrados o huérfanos.

```mermaid
graph LR
    discover(["Descubrimiento"])
    diff(["Diferencias BD"])
    review{{"Filtro de Dominio"}}
    sync(["Sincronizar"])
    discover -->|"Comparar"| diff
    diff -->|"Filtrar"| review
    review -->|"Aplicar"| sync
```

## Controles de Página

| Control | Comportamiento |
| --- | --- |
| Selector de Entorno | Alterna entre development, local y production. |
| Pestañas de Dominio | Inspecciona Permissions, Roles, Features, Editions, Workspaces, Menus y salud del tenant interno. |
| Filtro de Deriva | Filtra por all, missing, modified, renamed u orphaned. |
| Protección contra Purga | Protegido mediante diálogo de confirmación crítico en producción. |
| Simulación y Sync | Previsualiza cambios antes de escribir en la base de datos. |

## API del Motor

| Método | Endpoint | Comportamiento |
| --- | --- | --- |
| GET | /api/catalog/discover | Descubre catálogos base definidos en código. |
| GET | /api/catalog/diff?env=development | Calcula diferencias entre código y estado en BD. |
| POST | /api/catalog/sync | Ejecuta `scripe catalog sync` con `--prune-orphans` y `--dry-run` opcionales. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe catalog discover
$ scripe catalog diff -e development --fail-on-drift
$ scripe catalog sync -e development --dry-run
$ scripe catalog sync -e development --confirm
```

> [!WARNING]
> **Seguridad en Producción**
> 
> La limpieza de huérfanos en producción exige confirmación explícita y `--confirm`.

---

## See Also

- [Documentación de Database](../../technical-docs/24-dev-tools/dt-studio/dt-studio-persistence)
- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)

