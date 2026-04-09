# Contributing to NEXORA

Thank you for your interest in contributing to NEXORA! This guide will help you get started.

## Prerequisites

- **Node.js** ≥ 22
- **.NET** ≥ 10.0
- **pnpm** (via corepack)
- **Docker** (for infrastructure services)
- **Oracle/SQL Server/PostgreSQL** (one database)

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/seifmoustafa/NEXORA.git
cd NEXORA

# 2. Install all dependencies
nexora restore

# 3. Check environment prerequisites
nexora doctor --full

# 4. Start infrastructure (Redis, RabbitMQ)
nexora docker up redis rabbitmq

# 5. Run database migrations
nexora db update --all

# 6. Start development servers
nexora dev all
```

## Development Workflow

### Making Changes

1. **Create a branch**: `git checkout -b feature/your-feature`
2. **Make changes** following the architecture rules in `.agents/rules/`
3. **Build and verify**: `nexora check` (runs lint + format + build + test + locales)
4. **Commit**: Use conventional commits (`feat:`, `fix:`, `docs:`, `refactor:`)
5. **Push and create PR**

### CLI Commands to Know

| Command | Purpose |
|---------|---------|
| `nexora build all` | Build both backend + frontend |
| `nexora check` | Full quality gate (lint, format, build, test, locales) |
| `nexora dev all` | Start both dev servers |
| `nexora test backend` | Run backend tests |
| `nexora test frontend --coverage` | Run frontend tests with coverage |
| `nexora e2e` | Run Playwright E2E tests |

### Adding a New Module

```bash
nexora new-module <ModuleName>  # Scaffolds full-stack module
```

### Adding a New Feature

```bash
nexora new-feature <Module> <Entity> -p "Name:string:required,Status:enum(Draft|Active)"
```

## Architecture Rules

Read these rules carefully before contributing:

| Rule File | Covers |
|-----------|--------|
| `backend-architecture.md` | 3-project module pattern, CQRS, DI |
| `frontend-architecture.md` | Clean architecture layers, DI container |
| `frontend-patterns.md` | State management, CRUD engine, permissions |
| `api-conventions.md` | Response formats, versioning, security |
| `security-and-infrastructure.md` | Auth, caching, events, multi-tenancy |
| `domain-modeling-and-performance.md` | Entity design, specs, performance |
| `ui-components.md` | Mandatory shared component usage |
| `cli-tools.md` | CLI commands reference |

## Code Standards

- **Backend**: C# with `dotnet format` (built-in)
- **Frontend**: TypeScript with ESLint + Prettier
- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/)
- **Never skip builds**: Always run `nexora build all` before pushing

## Reporting Issues

Use [GitHub Issues](https://github.com/seifmoustafa/NEXORA/issues) with:
- Clear title describing the problem
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, .NET version, Node version)

## License

By contributing, you agree that your contributions will be licensed under the project's [Proprietary License](./LICENSE). All contributions become the intellectual property of the project owner.
