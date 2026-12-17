# Contributing to SCRIPE

> **Proprietary Closed-Source Organization:** SCRIPE is commercial, confidential software. Contributions are restricted to authorized SCRIPE team members, contractors, and approved partners under executed agreements and [LICENSE](./LICENSE).

---

## 1. Prerequisites

- **Node.js** >= 22 (with **pnpm** >= 9 via Corepack)
- **.NET SDK** >= 10.0
- **Flutter SDK** stable channel (`Dart ^3.13.0`, for `SCRIPE-Coach-App`)
- **Docker** (Redis, RabbitMQ, SQL Server / PostgreSQL / Oracle)
- **Git** >= 2.40 (with `--recurse-submodules`)

---

## 2. Quick Start (CLI-First)

```bash
# 1. Clone with submodules
git clone --recurse-submodules https://github.com/SCRIPE-org/SCRIPE.git
cd SCRIPE

# 2. Restore monorepo dependencies and build CLI
scripe restore
scripe doctor --full

# 3. Start infrastructure & apply database migrations
scripe docker up -d
scripe db update --all

# 4. Start development stack
scripe dev all
```

*(If `scripe` is not globally linked, run `node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js <cmd>` from the monorepo root.)*

---

## 3. Branching, Micro-Commits & PR Discipline

Never commit directly to `main` or `development`.

1. **Domain-First Branch Naming:** Branch from `origin/development` using:
   - `<type>/<ISSUE-KEY>-<domain-slug>` (e.g., `feat/SCRIPE-808-unified-query-state-contract`, `fix/SCRIPE-807-navigation-blockers`)
   - Allowed types: `feat/`, `fix/`, `security/`, `refactor/`, `perf/`, `docs/`, `chore/`
   - Cross-repo changes MUST use the exact same branch name across all touched repositories.
   - Never embed `wave*`, `phase*`, `sprint*`, `task*`, or `milestone*` in branch names, filenames, or symbols.
2. **Commit-As-You-Go Micro-Slicing:** Commit each small compiling, tested slice immediately using Conventional Commits (`feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`).
3. **Submodule Push Order:** Push child submodule branches to `origin` **before** updating submodule pointers in the root `SCRIPE` monorepo.
4. **Pull Request Standard:** Target `development`, follow `.github/PULL_REQUEST_TEMPLATE.md`, include verification evidence at exact `HEAD` SHA, and wait for CodeRabbit + CI + peer review before merging.

---

## 4. Architecture & Governance Rules

All contributions must comply with `.agents/rules/` and pass `scripe arch-check`:

| Rule File | Scope |
|---|---|
| `.agents/rules/cli-tools.md` | CLI-first workflow, safety tiers, verification sequence |
| `.agents/rules/git-branching-and-pr-workflow.md` | Branching, micro-commits, 12-part PR standard |
| `.agents/rules/naming-conventions.md` | Domain-first naming invariants (`BE-036`, `FE-034`) |
| `.agents/rules/uat-readiness-and-seeding.md` | 11-point vertical-slice readiness, seeding, UAT proof |
| `.agents/rules/api-conventions.md` | `Result<T>`, endpoint versioning, rate limiting, CORS |
| `.agents/rules/security-and-infrastructure.md` | 5-layer PBAC, Multi-DB RLS, AES-GCM, audit logging |
| `.agents/rules/domain-modeling-and-performance.md` | `AuditableEntity`, specifications, UTC, AsNoTracking |
| `.agents/rules/deployment-and-environment.md` | Multi-DB providers, Docker Compose, secrets hygiene |

---

## 5. Quality & Formatting Gates

- **Backend (.NET 10):** `CSharpier` + `Roslynator`
- **Frontend & Docs (TypeScript):** `oxlint` + `oxfmt`
- **Universal Verification Gate:**

```bash
scripe build backend
scripe build frontend
scripe arch-check
scripe check --quick
```

*(On PR branches, use `scripe check --quick --changed --base origin/development` and `scripe arch-check --changed --base origin/development`.)*

---

## 6. Security & Code of Conduct

- Never commit `.env`, `appsettings.Secrets.json`, `.studio/token`, or credentials.
- Report security findings privately per [SECURITY.md](./SECURITY.md).
- Follow [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).

---

## 7. License & Intellectual Property Assignment

By submitting any commit, pull request, or feedback to this repository, you confirm that your contribution is governed by and assigned to SCRIPE exclusively under the [Proprietary Commercial Software License](./LICENSE) and your governing employment or contractor agreement.
