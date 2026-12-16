# AstraFlow

Recorrido por la página AstraFlow de SCRIPE Studio: pestañas Workbench, visor de Graph, Baselines y Doctor, y la API del motor que las respalda.

SCRIPE Studio expone toda la integración de AstraFlow CLI en una página, /astraflow, accesible desde la barra lateral en Infraestructura > AstraFlow. Tiene cuatro pestañas: Workbench, Graph, Baselines y Doctor. Todo es la misma funcionalidad scripe astraflow documentada en la página AstraFlow CLI, por lo que los resultados son idénticos a los del terminal.

La versión del paquete Studio es 5.1.0 y la de la CLI 5.1.0. La familia de paquetes AstraFlow fijada se muestra en Workbench para ver qué versión usarán install y update.

## Estructura de la página

```mermaid
graph LR
    page(["/astraflow"])
    wb(["Workbench"])
    gr(["Graph"])
    bl(["Baselines"])
    dr(["Doctor"])
    page -->|"Pestaña"| wb
    wb -->|"Pestaña"| gr
    gr -->|"Pestaña"| bl
    bl -->|"Pestaña"| dr
```

## Pestaña Workbench

Workbench ejecuta cualquier comando scripe astraflow desde un formulario. Cada comando tiene su formulario y una línea en vivo muestra el comando CLI exacto para copiarlo a un terminal o script.

| Control | Comportamiento |
| --- | --- |
| Formulario de comando | Un formulario por comando con los mismos parámetros que la CLI (ruta, formato de salida, detalle, --out, etc.). |
| Línea CLI en vivo | Muestra el comando tal como se ejecutará y se copia con un clic. |
| Ejecutar | Ejecuta el comando y muestra debajo la vista de resultados estructurada. La salida también se transmite al terminal de Studio. |
| Abrir en terminal | Abre el terminal de Studio con el comando para ejecutarlo o editarlo allí. |
| Tarjeta de paquete de exportación | Ejecuta export y escribe todos los archivos de informe, grafo, scan y validate en una carpeta (por defecto reports/astraflow/<timestamp>). |
| Familia de paquetes fijada | Lista las versiones de paquetes AstraFlow fijadas en Directory.Packages.props, los mismos datos que scripe astraflow versions. |

### Vista de resultados estructurada

Los resultados con forma de informe (secciones de elementos más hallazgos) se muestran como tarjetas en lugar de JSON sin procesar, y la salida sin procesar está siempre a un clic.

| Control | Comportamiento |
| --- | --- |
| Tarjetas de sección | Una tarjeta por sección del informe (handlers, notificaciones, mapeos, proyecciones) con su número de elementos. |
| Búsqueda | Búsqueda de texto libre en ids, orígenes y detalles de los elementos. |
| Filtros de tipo y módulo | Limita la lista a un tipo de elemento o a un módulo. |
| Paginación | Los conjuntos de resultados grandes (el backend tiene cientos de handlers) se paginan. |
| Descarga CSV | Exporta los elementos filtrados actualmente como archivo CSV. |
| Hallazgos por severidad | Los hallazgos (código, severidad, asunto, mensaje) se agrupan por severidad. |
| Vista sin procesar y descarga | Cambia a la salida sin procesar y la descarga como archivo. |

## Pestaña Graph

La pestaña Graph genera el grafo de handlers y mapeos y lo muestra en un visor interactivo que sigue el tema activo de Studio. En SCRIPE-Backend/src el grafo tiene unas 972 líneas, por lo que el visor puede limitar cuántos elementos dibuja cada sección.

| Control | Comportamiento |
| --- | --- |
| Generar | Entradas: ruta, dirección (TB o LR) y clúster. Ejecuta el comando graph y carga el resultado en el visor. |
| Visor que sigue el tema | Los colores siguen el tema activo de Studio, así que tanto el claro como el oscuro son legibles. |
| Interruptores de sección | Muestra u oculta cada sección del grafo de forma independiente. |
| Límite de elementos por sección | Elija 100, 250, 500 o 1000 elementos por sección para mantener fluidos los grafos grandes. |
| Zoom, desplazamiento, ajustar, pantalla completa | Navegue por grafos grandes con zoom, desplazamiento, botón de ajuste y modo de pantalla completa. |
| Descargas | SVG, PNG, Mermaid (filtrado a lo mostrado), el .mmd completo, DOT y un botón de copiar. |

## Pestaña Baselines

La pestaña Baselines es la interfaz visual de baseline, baselines y compare. Las líneas base se guardan en .scripe/astraflow/baselines.

| Control | Comportamiento |
| --- | --- |
| Guardar | Guarda una nueva línea base del código actual con el nombre que elija (letras, dígitos, punto, guion, guion bajo; máx. 64). |
| Lista | Muestra cada línea base guardada. |
| Descargar JSON | Descarga el informe de línea base almacenado como archivo JSON. |
| Comparar ahora | Genera un informe del código actual y lo compara con la línea base seleccionada, listando lo añadido y lo eliminado. |

> [!NOTE]
> **Guardar**
> 
> Como los ids de elemento contienen números de línea, una sola línea insertada puede aparecer como una entrada eliminada y otra añadida. Guarde una línea base nueva tras ediciones grandes.

## Pestaña Doctor

La pestaña Doctor ejecuta las mismas comprobaciones que scripe astraflow doctor y lista cada una como pass, warn o fail. Donde existe una reparación automática, la comprobación ofrece Run fix.

| Control | Comportamiento |
| --- | --- |
| Comprobaciones realizadas | SDK de .NET; CLI instalada y sincronizada; sincronía de la familia de paquetes; gestión central de paquetes sin versiones fijas en código; aislamiento de generadores (PrivateAssets=all); referencias heredadas a MediatR/AutoMapper. |

En este repositorio todas las comprobaciones pasan salvo una advertencia: 1 file(s) still reference MediatR or AutoMapper.

## API del motor

La página de Studio habla con el motor de Studio mediante endpoints autenticados bajo /api. Envuelven la misma funcionalidad de la CLI, así que también puede automatizarlos.

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET | /api/astraflow/status | Versión instalada frente a fijada de AstraFlow CLI. |
| GET | /api/astraflow/commands | Catálogo de comandos disponibles usado para construir los formularios. |
| POST | /api/astraflow/install | Instalar AstraFlow.Cli. |
| POST | /api/astraflow/update | Actualizar AstraFlow.Cli. |
| POST | /api/astraflow/uninstall | Desinstalar AstraFlow.Cli. |
| POST | /api/astraflow/run | Ejecutar un comando; la salida se transmite al terminal de Studio. |
| POST | /api/astraflow/preview | Previsualizar la línea CLI exacta sin ejecutarla. |
| GET | /api/astraflow/doctor | Ejecutar las comprobaciones de doctor. |
| GET | /api/astraflow/baselines | Listar las líneas base guardadas. |
| POST | /api/astraflow/baseline | Guardar una línea base. |
| GET | /api/astraflow/baselines/:name | Obtener una línea base por nombre (JSON). |
| POST | /api/astraflow/compare | Comparar el código actual con una línea base. |
| POST | /api/astraflow/export | Escribir el paquete de exportación. |

## Recorrido rápido

### Step 1: Abra la página

Elija Infraestructura > AstraFlow en la barra lateral de Studio (ruta /astraflow). Si falta la CLI, instálela desde Workbench.

### Step 2: Ejecute un informe

En Workbench elija report, deje la ruta predeterminada, pulse Run y filtre las tarjetas de sección.

### Step 3: Guarde una línea base

Abra Baselines, nómbrela before-refactor y guarde. Cambie código y pulse Compare now.

### Step 4: Mire el grafo

Abra Graph, elija dirección y clúster, genere y baje el límite por sección si la vista está saturada.

> [!NOTE]
> **Mismos resultados que en el terminal**
> 
> Studio no añade análisis propio. Límites como los ids con números de línea, el escaneo por tokens de texto y el escaneo de unos 25 segundos en SCRIPE-Backend/src se aplican aquí exactamente como se describe en la página AstraFlow CLI.

---

## See Also

- [AstraFlow CLI](../../technical-docs/24-dev-tools/dt-cli/dt-cli-astraflow)
- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Engine Api](../../technical-docs/24-dev-tools/dt-studio/dt-studio-internals)

