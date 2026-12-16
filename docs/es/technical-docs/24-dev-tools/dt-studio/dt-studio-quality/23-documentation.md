# Centro de Documentación

Explora, busca, puntúa, valida y exporta la documentación de SCRIPE en los 7 idiomas desde Studio (/documentation).

El centro (/documentation) integra `scripe docs` en Studio: conteo de palabras, puntuación de salud (0–100), detección de páginas obsoletas, árbol Markdown y búsqueda.

```mermaid
graph LR
    portal(["Fuente Portal TS"])
    sync(["Docs Sync"])
    health{{"Índice de Salud"}}
    export(["Libro / PDF / DOCX"])
    portal -->|"Compilar"| sync
    sync -->|"Auditar"| health
    health -->|"Exportar"| export
```

## Pestañas y Flujos

| Control | Comportamiento |
| --- | --- |
| Resumen | Muestra total de páginas, palabras, salud media e indicadores por idioma. |
| Salud y Obsolescencia | Clasifica páginas de 0 a 100 con sugerencias y detecta documentación desactualizada. |
| Árbol y Lector Markdown | Explorador de archivos con resaltado de sintaxis GFM. |
| Búsqueda de Texto Completo | Busca en todos los archivos Markdown con línea y contexto. |
| Acciones del Motor Docs | Ejecuta `docs sync`, `validate`, `coverage`, `diff`, `export` y `ci`. |

## API del Motor

| Método | Endpoint | Comportamiento |
| --- | --- | --- |
| GET | /api/docs/tree, /file, /stats, /search | Consulta el árbol, archivos, estadísticas y búsqueda. |
| GET | /api/docs/coverage, /stale, /health, /health-detail, /languages | Inspecciona cobertura, obsolescencia, salud y paridad de 7 idiomas. |
| POST | /api/docs/reconcile, /ingest | Reconcilia e ingiere metadatos en Studio SQLite (`docs_pages`). |
| POST | /api/actions/docs-* (sync, validate, export, new, clean, coverage, diff, list, ci) | Lanza acciones CLI de documentación con streaming en terminal. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe docs sync --category dev-tools --lang all
$ scripe docs validate --strict
$ scripe docs export --format pdf --book --toc --lang en
$ scripe docs ci --fail-on-drift --fail-on-orphans
```

> [!TIP]
> **Fuente Única de Verdad**
> 
> Edita en `SCRIPE-Docs-Portal` y ejecuta `scripe docs sync --lang all` para regenerar Markdown.

---

## See Also

- [Documentación de Localization](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Documentación de Arch Intel](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

