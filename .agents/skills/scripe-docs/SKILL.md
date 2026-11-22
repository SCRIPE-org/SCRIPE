---
name: scripe-docs
description: Documentation Portal synchronization, API contract docs generation, model coverage audits, and architecture guide maintenance.
---

# SCRIPE Documentation Portal Synchronization

> **CLI-FIRST. ARCHITECTURE-ALWAYS. EVIDENCE-REQUIRED.**  
> Governs the standalone Documentation Portal (`SCRIPE-Docs-Portal/`, `:3002`), API model synchronization, and technical guide parity.

---

## 1. Documentation Portal Architecture

- **Stack:** Standalone Next.js 16, React 19, Tailwind CSS application residing in `SCRIPE-Docs-Portal/`.
- **Decoupled Architecture:** `SCRIPE-Frontend` performs redirects to `NEXT_PUBLIC_DOCS_URL` and contains zero legacy docs pages or content models.
- **Single Source of Truth:** API models and contracts in backend/frontend are automatically synchronized into documentation stubs via CLI codegen.

---

## 2. CLI Tooling Commands

Manage documentation synchronization and coverage via CLI:

```bash
# Launch documentation portal in local development (:3002)
scripe dev docs

# Compile production build of documentation portal
scripe build docs

# Synchronize TypeScript models and API endpoints into documentation stubs
scripe docs sync

# Verify documentation coverage against registered API endpoints
scripe docs validate

# Calculate API documentation completeness percentage
scripe docs coverage
```

---

## 3. Documentation Invariants

1. **Parity Law:** Every new REST API controller and CQRS command/query MUST be documented with request/response schemas, error codes, and PBAC permission requirements.
2. **Bilingual Requirement:** Documentation stubs must provide both English (`en`) and Arabic (`ar`) documentation sections where user-facing.
3. **Zero Dead Links:** All internal route links must validate against the Next.js App Router tree. Run `scripe docs validate` prior to release.
