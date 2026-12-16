# AstraFlow CLI

Instale, invoque y automatice la herramienta dotnet AstraFlow.Cli con scripe astraflow: inspect, validate, report, diff, graph, scan, líneas base, puerta de comparación en CI, paquete de exportación y doctor.

AstraFlow incluye una herramienta dotnet, AstraFlow.Cli (comando astraflow, versión 2.3.0), que inspecciona estáticamente el código en busca de handlers, notificaciones, reglas de mapeo y proyecciones de AstraFlow. SCRIPE la envuelve como scripe astraflow: la versión de la herramienta queda fijada al backend, cada comando usa SCRIPE-Backend por defecto y los resultados se pueden guardar, comparar y exportar.

Hay tres familias de comandos: ciclo de vida (install, update, uninstall, status, versions), passthrough (inspect, validate, report, diff, graph, scan, run) y flujos de trabajo de SCRIPE (baseline, baselines, compare, export, doctor). Todo está disponible también de forma visual en SCRIPE Studio, en la página AstraFlow.

## Mapa de comandos

| Comando | Tipo | Propósito |
| --- | --- | --- |
| scripe astraflow install | Ciclo de vida | Instala AstraFlow.Cli como herramienta dotnet global. Sin --tool-version instala la versión fijada en SCRIPE-Backend/Directory.Packages.props. |
| scripe astraflow update | Ciclo de vida | Actualiza AstraFlow.Cli a la versión fijada o a la indicada con --tool-version. |
| scripe astraflow uninstall | Ciclo de vida | Desinstala la herramienta dotnet AstraFlow.Cli. |
| scripe astraflow status | Ciclo de vida | Muestra la versión instalada de AstraFlow CLI junto a la versión fijada. |
| scripe astraflow versions | Ciclo de vida | Lista las versiones fijadas de la familia de paquetes AstraFlow. |
| scripe astraflow inspect | Passthrough | Inspecciona handlers, notificaciones, mapeos o proyecciones. Pase uno de los cuatro tipos y/o una ruta; sin tipo se informan todas las secciones. |
| scripe astraflow validate | Passthrough | Valida los registros y planes de mapeo de AstraFlow. El código de salida es 1 solo cuando la ruta no existe o un destino .json no es JSON válido. |
| scripe astraflow report | Passthrough | Genera el informe completo de AstraFlow: handlers, notificaciones, mapeos, proyecciones y hallazgos. |
| scripe astraflow diff | Passthrough | Compara dos informes JSON por sus conjuntos section:id y lista lo añadido y lo eliminado. |
| scripe astraflow graph | Passthrough | Exporta el grafo de handlers y mapeos como Mermaid (por defecto) o DOT. |
| scripe astraflow scan | Passthrough | Escanea archivos .cs y .csproj en busca de uso de MediatR y AutoMapper que pueda migrarse a AstraFlow. |
| scripe astraflow run | Passthrough | Ejecuta cualquier comando sin procesar de AstraFlow CLI. Todo lo que sigue a -- se reenvía a astraflow sin cambios. |
| scripe astraflow baseline | Flujo de trabajo | Genera un informe JSON y lo guarda como línea base con nombre en .scripe/astraflow/baselines/<name>.json. |
| scripe astraflow baselines | Flujo de trabajo | Lista las líneas base guardadas. |
| scripe astraflow compare | Flujo de trabajo | Genera un informe nuevo y lo compara con una línea base guardada. Con --fail-on-change se convierte en una puerta de CI que sale con 1 si algo se añadió o eliminó. |
| scripe astraflow export | Flujo de trabajo | Escribe todos los formatos de informe (json, md, sarif, txt), ambos formatos de grafo (mmd, dot), scan.json y validate.json en una carpeta, por defecto reports/astraflow/<timestamp>. |
| scripe astraflow doctor | Flujo de trabajo | Comprueba el SDK de .NET, si la CLI está instalada y sincronizada, la sincronía de la familia de paquetes, la gestión central de paquetes sin versiones fijas en código, el aislamiento de generadores (PrivateAssets=all) y referencias heredadas a MediatR/AutoMapper. |

## Comandos de ciclo de vida

### scripe astraflow install

Instala AstraFlow.Cli como herramienta dotnet global. Sin --tool-version instala la versión fijada en SCRIPE-Backend/Directory.Packages.props.

<!-- Syntax & Example -->
```bash
$ scripe astraflow install [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow install --dry-run
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | Instala o actualiza exactamente a esta versión en lugar de la fijada. |
| --dry-run | boolean | false | Imprime el comando subyacente en lugar de ejecutarlo. |

### scripe astraflow update

Actualiza AstraFlow.Cli a la versión fijada o a la indicada con --tool-version.

<!-- Syntax & Example -->
```bash
$ scripe astraflow update [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow update --tool-version 2.4.7
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | Instala o actualiza exactamente a esta versión en lugar de la fijada. |
| --dry-run | boolean | false | Imprime el comando subyacente en lugar de ejecutarlo. |

### scripe astraflow uninstall

Desinstala la herramienta dotnet AstraFlow.Cli.

<!-- Syntax & Example -->
```bash
$ scripe astraflow uninstall [--dry-run]

# Example:
$ scripe astraflow uninstall --dry-run
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Imprime el comando subyacente en lugar de ejecutarlo. |

### scripe astraflow status

Muestra la versión instalada de AstraFlow CLI junto a la versión fijada.

<!-- Syntax & Example -->
```bash
$ scripe astraflow status [--json]

# Example:
$ scripe astraflow status --json
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| --json | boolean | false | Emite JSON legible por máquina. |

### scripe astraflow versions

Lista las versiones fijadas de la familia de paquetes AstraFlow.

<!-- Syntax & Example -->
```bash
$ scripe astraflow versions [--json]

# Example:
$ scripe astraflow versions --json
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| --json | boolean | false | Emite JSON legible por máquina. |

## Comandos de análisis (passthrough)

### scripe astraflow inspect

Inspecciona handlers, notificaciones, mapeos o proyecciones. Pase uno de los cuatro tipos y/o una ruta; sin tipo se informan todas las secciones.

<!-- Syntax & Example -->
```bash
$ scripe astraflow inspect [handlers|notifications|mappings|projections] [path] [--detail] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow inspect handlers --detail -o markdown --out handlers.md
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| [target...] | string | SCRIPE-Backend | handlers, notifications, mappings o projections, opcionalmente seguido de una ruta. |
| --detail | boolean | false | Incluye filas detalladas en la salida de la inspección. |
| -o, --output <fmt> | enum | json | Formato de salida: json, markdown, sarif o text. Predeterminado de AstraFlow: json. |
| --out <file> | path | - | Guarda la salida en este archivo. |
| --dry-run | boolean | false | Imprime el comando subyacente en lugar de ejecutarlo. |

### scripe astraflow validate

Valida los registros y planes de mapeo de AstraFlow. El código de salida es 1 solo cuando la ruta no existe o un destino .json no es JSON válido.

<!-- Syntax & Example -->
```bash
$ scripe astraflow validate [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow validate -o sarif --out validate.sarif
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Carpeta o archivo a analizar. Por defecto: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Formato de salida: json, markdown, sarif o text. Predeterminado de AstraFlow: json. |
| --out <file> | path | - | Guarda la salida en este archivo. |
| --dry-run | boolean | false | Imprime el comando subyacente en lugar de ejecutarlo. |

### scripe astraflow report

Genera el informe completo de AstraFlow: handlers, notificaciones, mapeos, proyecciones y hallazgos.

<!-- Syntax & Example -->
```bash
$ scripe astraflow report [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow report -o json --out report.json
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Carpeta o archivo a analizar. Por defecto: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Formato de salida: json, markdown, sarif o text. Predeterminado de AstraFlow: json. |
| --out <file> | path | - | Guarda la salida en este archivo. |
| --dry-run | boolean | false | Imprime el comando subyacente en lugar de ejecutarlo. |

### scripe astraflow diff

Compara dos informes JSON por sus conjuntos section:id y lista lo añadido y lo eliminado.

<!-- Syntax & Example -->
```bash
$ scripe astraflow diff <before.json> <after.json> [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow diff before.json after.json -o markdown
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| <before> | path | - | Informe JSON anterior (obligatorio). |
| <after> | path | - | Informe JSON posterior (obligatorio). |
| -o, --output <fmt> | enum | json | Formato de salida: json, markdown o text. Predeterminado de AstraFlow: json. |
| --out <file> | path | - | Guarda la salida en este archivo. |
| --dry-run | boolean | false | Imprime el comando subyacente en lugar de ejecutarlo. |

### scripe astraflow graph

Exporta el grafo de handlers y mapeos como Mermaid (por defecto) o DOT.

<!-- Syntax & Example -->
```bash
$ scripe astraflow graph [path] [--format mermaid|dot] [--direction TB|LR] [--cluster] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow graph --format mermaid --direction LR --cluster --out graph.mmd
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Carpeta o archivo a analizar. Por defecto: SCRIPE-Backend. |
| --format <fmt> | enum | mermaid | Formato del grafo: mermaid o dot. Predeterminado de AstraFlow: mermaid. |
| --direction <dir> | enum | - | Dirección del diseño: TB (arriba abajo) o LR (izquierda a derecha). |
| --cluster | boolean | false | Agrupa los nodos del grafo en clústeres por módulo. |
| --out <file> | path | - | Guarda la salida en este archivo. |
| --dry-run | boolean | false | Imprime el comando subyacente en lugar de ejecutarlo. |

### scripe astraflow scan

Escanea archivos .cs y .csproj en busca de uso de MediatR y AutoMapper que pueda migrarse a AstraFlow.

<!-- Syntax & Example -->
```bash
$ scripe astraflow scan [path] [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow scan -o markdown --out migration-candidates.md
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Carpeta o archivo a analizar. Por defecto: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Formato de salida: json, markdown o text. Predeterminado de AstraFlow: json. |
| --out <file> | path | - | Guarda la salida en este archivo. |
| --dry-run | boolean | false | Imprime el comando subyacente en lugar de ejecutarlo. |

### scripe astraflow run

Ejecuta cualquier comando sin procesar de AstraFlow CLI. Todo lo que sigue a -- se reenvía a astraflow sin cambios.

<!-- Syntax & Example -->
```bash
$ scripe astraflow run [--dry-run] -- <raw astraflow args>

# Example:
$ scripe astraflow run -- inspect handlers .\SCRIPE-Backend\src --detail
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| <args...> | string[] | - | Argumentos sin procesar reenviados a astraflow (obligatorios, tras --). |
| --dry-run | boolean | false | Imprime el comando subyacente en lugar de ejecutarlo. |

## Comandos de flujo de trabajo de SCRIPE

### scripe astraflow baseline

Genera un informe JSON y lo guarda como línea base con nombre en .scripe/astraflow/baselines/<name>.json.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baseline [name] [path] [--json]

# Example:
$ scripe astraflow baseline before-refactor
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| [name] | string | baseline | Nombre de la línea base. Letras, dígitos, punto, guion o guion bajo (máx. 64). Por defecto: baseline. |
| [path] | path | SCRIPE-Backend | Carpeta o archivo a analizar. Por defecto: SCRIPE-Backend. |
| --json | boolean | false | Emite JSON legible por máquina. |

### scripe astraflow baselines

Lista las líneas base guardadas.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baselines [--json]

# Example:
$ scripe astraflow baselines --json
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| --json | boolean | false | Emite JSON legible por máquina. |

### scripe astraflow compare

Genera un informe nuevo y lo compara con una línea base guardada. Con --fail-on-change se convierte en una puerta de CI que sale con 1 si algo se añadió o eliminó.

<!-- Syntax & Example -->
```bash
$ scripe astraflow compare [name] [path] [-o json|markdown|text] [--fail-on-change] [--json]

# Example:
$ scripe astraflow compare before-refactor --fail-on-change
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| [name] | string | baseline | Nombre de la línea base. Letras, dígitos, punto, guion o guion bajo (máx. 64). Por defecto: baseline. |
| [path] | path | SCRIPE-Backend | Carpeta o archivo a analizar. Por defecto: SCRIPE-Backend. |
| -o, --output <fmt> | enum | summary | Formato de salida: json, markdown o text. Sin él se imprime un resumen. |
| --fail-on-change | boolean | false | Sale con 1 si algo se añadió o eliminó respecto a la línea base (puerta de CI). |
| --json | boolean | false | Emite JSON legible por máquina. |

### scripe astraflow export

Escribe todos los formatos de informe (json, md, sarif, txt), ambos formatos de grafo (mmd, dot), scan.json y validate.json en una carpeta, por defecto reports/astraflow/<timestamp>.

<!-- Syntax & Example -->
```bash
$ scripe astraflow export [path] [--out <dir>] [--json]

# Example:
$ scripe astraflow export --out reports/astraflow/release-2026-11
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| [path] | path | SCRIPE-Backend | Carpeta o archivo a analizar. Por defecto: SCRIPE-Backend. |
| --out <dir> | path | reports/astraflow/<timestamp> | Carpeta de salida. Por defecto: reports/astraflow/<timestamp>. |
| --json | boolean | false | Emite JSON legible por máquina. |

### scripe astraflow doctor

Comprueba el SDK de .NET, si la CLI está instalada y sincronizada, la sincronía de la familia de paquetes, la gestión central de paquetes sin versiones fijas en código, el aislamiento de generadores (PrivateAssets=all) y referencias heredadas a MediatR/AutoMapper.

<!-- Syntax & Example -->
```bash
$ scripe astraflow doctor [--json]

# Example:
$ scripe astraflow doctor --json
```

| Parámetro / Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| --json | boolean | false | Emite JSON legible por máquina. |

## Flujo de trabajo recomendado

Instale una vez, guarde una línea base antes de refactorizar, cambie el código, compare para ver exactamente qué handlers, notificaciones, mapeos o proyecciones se añadieron o eliminaron, y exporte el paquete completo de evidencias.

```mermaid
graph LR
    install(["install"])
    baseline(["baseline"])
    change{{"Cambiar código"}}
    compare(["compare"])
    export(["export"])
    install -->|"Versión fijada"| baseline
    baseline -->|"Instantánea guardada"| change
    change -->|"Añadido / eliminado"| compare
    compare -->|"Paquete de evidencias"| export
```

<!-- Workflow -->
```bash
$ scripe astraflow install
$ scripe astraflow baseline before-refactor
# ... change code ...
$ scripe astraflow compare before-refactor
$ scripe astraflow export
```

## Códigos de salida

| Código de salida | Cuándo |
| --- | --- |
| 0 | Éxito. |
| 1 | Cualquier comando passthrough: el código de salida de astraflow se propaga sin cambios. |
| 1 | validate: solo cuando la ruta no existe o un destino .json no es válido. |
| 1 | compare --fail-on-change: el informe difiere de la línea base. También si el nombre es inválido o el archivo de la línea base no existe. |
| 1 | export: falló al menos una entrada de exportación. |
| 1 | doctor: al menos una comprobación tiene estado fail. Las advertencias no cambian el código de salida. |
| 1 | baseline / compare: nombre de línea base inválido o falló el informe subyacente. |

## Estructura del informe JSON

Todos los informes JSON de AstraFlow CLI tienen la misma estructura, sobre la que se construyen baseline, compare y la vista de resultados de Studio. diff compara los ids de elemento como conjuntos <section>:<id>.

<!-- Report shape -->
```json
{
  "command": "report",
  "timestamp": "<ISO-8601>",
  "path": "<analyzed path>",
  "status": "<status>",
  "sections": [
    { "name": "<section>", "items": [ { "id": "File.cs:42:request-handler", "type": "<type>", "source": "<file>", "detail": "<detail>" } ] }
  ],
  "findings": [
    { "code": "<code>", "severity": "<severity>", "subject": "<subject>", "message": "<message>" }
  ]
}
```

## Recetas de CI

Dos puertas habituales: hacer fallar el pipeline cuando cambia inesperadamente la superficie de handlers y publicar SARIF para que los hallazgos aparezcan en el escaneo de código.

#### Compare gate

<!-- .github/workflows/astraflow.yml -->
```yaml
- name: Install AstraFlow CLI
  run: scripe astraflow install
- name: Fail when handlers / mappings changed
  run: scripe astraflow compare main-baseline --fail-on-change
```

#### SARIF upload

<!-- .github/workflows/astraflow-sarif.yml -->
```yaml
- name: Generate SARIF
  run: scripe astraflow validate -o sarif --out astraflow.sarif
- name: Upload SARIF
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: astraflow.sarif
```

#### Evidence bundle

<!-- .github/workflows/astraflow-export.yml -->
```yaml
- name: Export AstraFlow evidence
  run: scripe astraflow export --out reports/astraflow/ci
- uses: actions/upload-artifact@v4
  with:
    name: astraflow-evidence
    path: reports/astraflow/ci
```

> [!NOTE]
> **Recetas de CI**
> 
> El archivo de línea base está en .scripe/astraflow/baselines/. Confírmelo en el repositorio (o restáurelo como artefacto de CI) para que compare tenga con qué comparar.

## Pruébalo

**Sesión de AstraFlow CLI**

#### Status

```bash
$ scripe astraflow status --json
# Compara la herramienta instalada con la versión fijada en SCRIPE-Backend/Directory.Packages.props.
# --json imprime los mismos datos para scripts.
```

#### Report

```bash
$ scripe astraflow report --out report.json
# Medido en SCRIPE-Backend/src (unos 6 segundos):
#   952 handlers, 5 notificaciones, 6 mapeos, 3 proyecciones
# La salida es JSON salvo que se indique -o; --out la guarda en un archivo.
```

#### Compare

```bash
$ scripe astraflow compare before-refactor --fail-on-change
# 1) Genera un informe ahora. 2) Lo compara con .scripe/astraflow/baselines/before-refactor.json.
# Con --fail-on-change el código de salida es 1 si algo se añadió o eliminó.
# Los ids incluyen números de línea: insertar una línea sobre un handler aparece como eliminado + añadido.
```

#### Doctor

```bash
$ scripe astraflow doctor
# En este repositorio todas las comprobaciones pasan salvo una advertencia:
#   WARN  1 file(s) still reference MediatR or AutoMapper
# Comprobaciones: SDK de .NET, CLI instalada y sincronizada, sincronía de la familia de paquetes,
# gestión central de paquetes, aislamiento de generadores, referencias heredadas a MediatR/AutoMapper.
```

#### Scan

```bash
$ scripe astraflow scan -o markdown
# Encuentra uso de MediatR / AutoMapper en archivos .cs y .csproj.
# Medido en SCRIPE-Backend/src: unos 25 segundos, 1 candidato a migración.
```

## Advertencias y solución de problemas

> [!WARNING]
> **Los ids de elemento incluyen números de línea**
> 
> Los ids tienen la forma File.cs:42:request-handler. Insertar o borrar una línea sobre un handler cambia su id, así que diff y compare lo informan como eliminado más añadido aunque el handler no haya cambiado. Trate los pares pequeños de alta/baja en el mismo archivo como ruido y refresque la línea base tras ediciones grandes.

> [!WARNING]
> **La inspección es un escaneo de texto, no Roslyn**
> 
> AstraFlow CLI busca los tokens IRequestHandler<, IStreamRequestHandler<, INotificationHandler<, IObjectMappingRule e IProjection<. No hace análisis semántico: los handlers registrados dinámicamente, el código generado o los tokens dentro de comentarios y cadenas no se interpretan como tales.

> [!NOTE]
> **Semántica del código de salida de validate**
> 
> validate sale con 1 solo cuando falta la ruta de destino o un destino .json no es JSON válido. Los hallazgos del informe no cambian el código de salida, así que lea el array findings (o use SARIF) en lugar de confiar en el estado de salida para controlar la calidad.

> [!NOTE]
> **Escaneos largos en todo el backend**
> 
> En SCRIPE-Backend/src un informe tarda unos 6 segundos, graph unos 4 segundos (972 líneas) y scan unos 25 segundos. Limite la ruta a una carpeta de módulo mientras itera y prefiera export o report en CI frente a ejecuciones repetidas de scan.

> [!NOTE]
> **Las rutas predeterminadas difieren**
> 
> Los comandos scripe astraflow usan SCRIPE-Backend por defecto, mientras que la herramienta astraflow sin procesar (y scripe astraflow run) usa el directorio actual. Pase una ruta explícita al llamar a run desde otro directorio de trabajo.

> [!TIP]
> **Previsualice antes de ejecutar**
> 
> Los comandos de ciclo de vida y passthrough aceptan --dry-run e imprimen el comando subyacente exacto. Úselo para copiar la línea en scripts o para verificar la versión que usarían install o update.

---

## See Also

- [AstraFlow](../../technical-docs/24-dev-tools/dt-studio/dt-studio-astraflow)
- [Documentación de Arch Intel](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Documentación de Quality Check](../../technical-docs/24-dev-tools/dt-cli/dt-cli-quality)

