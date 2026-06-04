# SCRIPE Studio

Panel de control visual para desarrolladores con gestión de módulos en tiempo real, generadores de código, controles de servidor de desarrollo y terminal integrado.

SCRIPE Studio es un panel visual completo para desarrolladores que proporciona una interfaz web en tiempo real para gestionar módulos, ejecutar generadores de código, controlar servidores de desarrollo, realizar operaciones de base de datos, gestionar contenedores Docker y más — todo desde una sola pestaña del navegador.

## Arquitectura del Studio

El Studio consta de dos componentes: el Motor (Express + Socket.io + SQLite en el puerto 4201) maneja solicitudes API, ejecución de comandos y streaming en tiempo real. La UI (Next.js en el puerto 4200) ofrece 19 páginas que cubren todos los aspectos del flujo de trabajo de desarrollo.

## Modelo de Seguridad

Seguridad de defensa en profundidad: autenticación por token (generado por inicio), validación de lista blanca de comandos, sanitización centralizada de entrada, limitación de tasa (200 req/min por IP), lista blanca CORS (solo localhost) y validación de URL.

## Funcionalidades del Studio

- Dashboard — Puntuación de salud, feed de actividad, estadísticas de módulos y visión general del sistema.
- Gestor de Módulos — Crear, eliminar, inspeccionar y explorar módulos con UI visual y retroalimentación en tiempo real.
- Generadores de Código — Generar eventos, especificaciones, validadores, enums, hooks, componentes y páginas mediante formularios.
- Servidores de Desarrollo — Iniciar, detener y reiniciar servidores backend y frontend con controles de un clic.
- Base de Datos — Ejecutar migraciones, sembrar datos, verificar estado de migración, realizar backups y resetear módulos.
- Docker — Gestionar servicios Docker Compose, ver logs, verificar salud de contenedores.
- Terminal — Terminal integrado con historial de comandos, renderizado de salida ANSI y streaming via WebSocket.
- Editor de Configuración — Ver y editar variables de entorno en .env, appsettings.json y scripe.config.json.
- Gestor de Paquetes — Agregar, eliminar y actualizar paquetes npm y NuGet para frontend y backend.
- Herramientas de Seguridad — Generar secretos JWT/AES, ejecutar auditorías de vulnerabilidades y validar completitud del entorno.

## Comandos CLI del Studio

El Studio se lanza y gestiona completamente a través de la CLI de SCRIPE. El comando scripe studio soporta modo desarrollo (--dev), modo producción, modo solo compilación (studio build), puertos personalizados (--port, --engine-port) y modo headless (--no-browser).

<!-- Studio Control Commands -->
```bash
# Launch Studio in production mode (auto-opens browser)
$ scripe studio

# Launch Studio in developer mode with hot-reloading enabled
$ scripe studio --dev

# Run build engine for Studio (without starting the service)
$ scripe studio build

# Start Studio with custom ports
$ scripe studio --port 4300 --engine-port 4301

# Start Studio without auto-opening the browser (headless mode)
$ scripe studio --no-browser
```

---

## See Also

- [Herramientas SCRIPE CLI](../../technical-docs/07-infrastructure)
- [Visión General](../../technical-docs/01-get-started)

