# NEXORA Studio

**Visual Developer Dashboard** for the NEXORA Enterprise Platform — manage modules, run commands, monitor builds, and control dev servers from a beautiful real-time UI.

## Architecture

```
nexora-studio/
├── engine/        ← Express + Socket.io + SQLite (API server, port 4201)
└── ui/            ← Next.js 15 (dashboard, port 4200)
```

### Engine
- **Express** HTTP API with 30+ secured endpoints
- **Socket.io** WebSocket for real-time command output streaming
- **SQLite** embedded database for command history, activity feed, and preferences
- **Session token** authentication (generated per startup, stored in `.studio/token`)

### UI
- **Next.js 15** with App Router
- **19 pages**: Dashboard, Modules, Dev Servers, Terminal, Database, Docker, Config, and more
- **Real-time updates** via WebSocket connection to the engine

## Quick Start

```bash
# From the NEXORA root directory:

# Development mode (hot-reload)
nexora studio --dev

# Production mode (pre-built)
nexora studio

# Build only (without starting)
nexora studio build
```

## CLI Commands

| Command | Description |
|---|---|
| `nexora studio` | Start Studio in production mode + auto-open browser |
| `nexora studio --dev` | Start in dev mode with hot-reload + auto-open browser |
| `nexora studio build` | Build engine (tsc) + UI (next build) without starting |
| `nexora studio --no-browser` | Start without opening browser |
| `nexora studio --port 4300` | Custom UI port (default: 4200) |
| `nexora studio --engine-port 4301` | Custom engine port (default: 4201) |

## Security

The Studio engine implements defense-in-depth security:

- **Authentication** — All HTTP and WebSocket endpoints require a session token
- **Command whitelist** — Only `nexora` CLI commands are allowed through the WebSocket executor
- **Input sanitization** — All user inputs are validated against shell injection, path traversal, and SSRF
- **Rate limiting** — 200 requests/minute per IP with automatic cleanup
- **CORS whitelist** — Only localhost origins are accepted
- **URL validation** — Browser-open URLs are validated against protocol and metacharacter injection

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `NEXORA_ROOT` | Auto-detected | Path to the NEXORA monorepo root |
| `STUDIO_UI_PORT` | `4200` | Next.js UI port |
| `STUDIO_ENGINE_PORT` | `4201` | Engine API/WebSocket port |

## Features

- 📊 **Dashboard** — Health score, activity feed, module stats
- 🧩 **Module Manager** — Create, delete, and inspect modules with the visual UI
- ⚡ **Code Generators** — Generate events, specs, validators, enums, hooks, components, pages
- 🖥️ **Dev Servers** — Start/stop/restart backend and frontend with one click
- 🗄️ **Database** — Run migrations, seed data, check status, backup/reset
- 🐳 **Docker** — Manage compose services from the UI
- ⚙️ **Config Editor** — View and edit environment variables across all config files
- 📦 **Package Manager** — Add/remove/update packages for frontend and backend
- 🔒 **Security** — Generate secrets, run audits, validate environments
- 📝 **Terminal** — Embedded terminal with command history and output streaming
