---
name: scripe-docs
description: SCRIPE Documentation Portal Synchronization. Keeps technical documentation, TypeScript models, API contracts, and architecture guides synchronized with the decoupled documentation portal (SCRIPE-Docs-Portal on :3002).
---

# SCRIPE Documentation Portal Synchronization (`scripe-docs`)

> **DECOUPLED DOCUMENTATION. AUTOMATED SYNC. CONTRACT COMPLETENESS.**  
> Authoritative guidance for maintaining technical documentation, API guides, and architecture references housed in `SCRIPE-Docs-Portal/` (`docs.scripe.org` / `:3002`).

---

## 1. Portal Architecture & Boundaries

`SCRIPE-Docs-Portal` is a standalone Next.js 16 monorepo application:
- **Location:** `SCRIPE-Docs-Portal/` (running on `:3002`).
- **Target Audience:** Developers, integrators, and enterprise administrators.
- **Frontend Relationship:** `SCRIPE-Frontend` redirects docs links to `NEXT_PUBLIC_DOCS_URL` and contains zero legacy docs pages.

---

## 2. Documentation Synchronization Commands

Always use the CLI to synchronize contracts and validate parity:

```bash
# 1. Sync TypeScript models and endpoints into documentation stubs
scripe docs sync

# 2. Verify model coverage and documentation parity
scripe docs validate

# 3. Calculate API documentation completeness scorecard
scripe docs coverage

# 4. Compile documentation portal to verify 0 build errors
scripe build docs
```

---

## 3. Parity Rules
1. Every new public API controller must have a corresponding endpoint entry in the docs portal.
2. Every domain DTO must be synced via `scripe docs sync`.
3. Bilingual documentation (English and Arabic) must maintain key parity via `scripe validate-locales --docs`.
