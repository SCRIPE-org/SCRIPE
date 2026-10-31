---
name: scripe-devops-infra
description: Manages Docker Compose services, environment configurations, 256-bit secrets, packages, and health probes.
---

# SCRIPE DevOps & Infrastructure Skill

> **PURPOSE:** Governs container orchestration, environment configuration, package lifecycle management, and deployment health validation across the SCRIPE monorepo.

---

## 1. Quick Command Dispatch

```bash
# 1. Docker Compose Management
scripe docker up -d            # Launch database, Redis, and services in background
scripe docker status           # View container health and ports
scripe docker logs backend     # Stream logs from backend container
scripe docker down             # Stop containers cleanly

# 2. Environment & Secrets
scripe env init                # Scaffold .env and appsettings.json from templates
scripe env validate            # Check missing environment keys
scripe secrets generate        # Generate cryptographically secure 256-bit keys

# 3. Health Probes
scripe health                  # Probe /health liveness endpoint
scripe health --ready          # Probe /health/ready readiness endpoint

# 4. Monorepo Package Management
scripe add-pkg frontend <pkg>  # Add pnpm dependency with lockfile
scripe add-pkg backend <pkg>   # Add NuGet dependency
scripe remove-pkg frontend <pkg>
scripe audit frontend          # Audit dependencies for known vulnerabilities
scripe outdated                # Check outdated packages

# 5. Production Release
scripe release patch           # Bump monorepo version and update release notes
```

For configuration schemas and Docker topology, see [env-config-matrix.md](file:///d:/01_PROJECTS/SCRIPE/.agents/skills/scripe-devops-infra/references/env-config-matrix.md).

---

## 2. Infrastructure Safety Rules

1. **Zero Secret Leaks:** NEVER commit `.env`, `.env.local`, or `appsettings.Production.json` to Git.
2. **Deterministic Locks:** Always run `scripe restore --frozen` in CI environments to prevent drift.
3. **Container Health:** Always verify `scripe health --ready` before considering a deployment successful.
