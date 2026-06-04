# SCRIPE Studio

Visual developer dashboard with real-time module management, code generators, dev server controls, and embedded terminal.

SCRIPE Studio is a full-featured visual developer dashboard that runs alongside your SCRIPE development environment. It provides a real-time web UI for managing modules, running code generators, controlling dev servers, performing database operations, managing Docker containers, and more — all from a single browser tab.

## Studio Architecture

Studio consists of two components: the Engine (Express + Socket.io + SQLite on port 4201) handles API requests, command execution, and real-time streaming. The UI (Next.js on port 4200) provides 19 pages covering all aspects of the development workflow. Communication between UI and Engine uses authenticated HTTP requests and WebSocket connections.

## Security Model

Studio implements defense-in-depth security: session-based token authentication (generated per startup, stored in .studio/token), command whitelist validation (only scripe CLI commands allowed), centralized input sanitization against shell injection and path traversal, rate limiting (200 req/min per IP), CORS whitelist (localhost only), and URL validation for browser-open operations.

## Studio Features

- Dashboard — Health score, activity feed, module statistics, and system overview.
- Module Manager — Create, delete, inspect, and browse modules with visual UI and real-time feedback.
- Code Generators — Generate events, specifications, validators, enums, hooks, components, and pages through form-based UI.
- Dev Servers — Start, stop, and restart backend and frontend servers with one-click controls and Open in Browser buttons.
- Database — Run migrations, seed data, check migration status, backup databases, and reset modules.
- Docker — Manage Docker Compose services, view logs, check container health, and control the containerized stack.
- Terminal — Embedded terminal with command history, ANSI output rendering, and streaming via WebSocket.
- Config Editor — View and edit environment variables across .env, appsettings.json, and scripe.config.json.
- Package Manager — Add, remove, and update npm and NuGet packages for frontend and backend.
- Security Tools — Generate JWT/AES secrets, run vulnerability audits, and validate environment completeness.

## Studio CLI Commands

Studio is launched and managed entirely through the SCRIPE CLI. The scripe studio command supports dev mode (--dev) with hot-reload, production mode (pre-built), build-only mode (studio build), custom ports (--port, --engine-port), and headless mode (--no-browser).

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

- [SCRIPE CLI Tooling](../../technical-docs/07-infrastructure)
- [Overview](../../technical-docs/01-get-started)

