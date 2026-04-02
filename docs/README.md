# NEXORA — Internal Engineering Documentation

> **Classification**: 🔴 INTERNAL ONLY — Contains proprietary implementation details.
> **Last Updated**: February 2026 | **Platform Version**: 1.0

---

## 🧭 Navigation

This documentation set is the **Internal Engineering Bible** for NEXORA. It covers every class, method, middleware, and configuration decision in sub-atomic detail.

| Section | Description | Files |
|---------|-------------|-------|
| [01 - Architecture](./01-architecture/) | System topology, `Program.cs` anatomy, middleware pipeline, DI map | 9 |
| [02 - Domain](./02-domain/) | Entity hierarchy, primitives, Identity entities, specifications | 6 |
| [03 - Database](./03-database/) | `BaseDbContext` deep dive, multi-provider, seeding, query filters | 7 |
| [04 - Security](./04-security/) | Authentication, authorization, CSRF, replay protection, rate limiting | 8 |
| [05 - Features](./05-features/) | Tenancy, audit, notifications, customizer studio, theme marketplace, page builder | 19 |
| [06 - Infrastructure](./06-infrastructure/) | Outbox, distributed locking, event bus, caching, blob storage, sagas | 10 |
| [07 - Mediator](./07-mediator/) | NEXORA pipeline, behaviors, domain event dispatch | 3 |
| [08 - API](./08-api/) | All 18 controllers, versioning, health checks, serialization | 6 |
| [09 - Frontend](./09-frontend/) | Next.js architecture, CRUD system, providers, state management | 10 |
| [10 - CLI](./10-cli/) | Code generator internals, all 8 commands, AST parsers | 4 |
| [11 - Performance](./11-performance/) | Zero-allocation patterns, managed code guarantee, DateTime discipline | 3 |

---

## 📐 Documentation Standards

### The Deep Dive Rule

Every file in this directory MUST adhere to these principles:

1. **Code-Level Specificity**: Cite exact class names, methods, and file paths.
   - ✅ "`DynamicPermissionPolicyProvider` requires `RequireClaim("admin", "true")`"
   - ❌ "The system checks permissions dynamically"

2. **Internal Secrets**: Reveal the "How" — reflection logic, middleware ordering, interceptor mechanics.
   - ✅ "`BaseDbContext.ApplyTenantFilterForEntity<T>` uses `MakeGenericMethod` to apply `HasQueryFilter` at runtime"
   - ❌ "Tenant filtering is automatic"

3. **Visual Proof**: Include Mermaid diagrams for every internal flow.

4. **File Size References**: Cite source file sizes to indicate complexity (e.g., "WebhookService — 19KB, the largest service").

---

## 🏗️ Architecture Quick Reference

```
NEXORA/
├── NEXORA-Backend/           # .NET 9 — Clean Architecture + NEXORA
│   └── src/
│       ├── Core/             # Domain + Application + Infrastructure
│       ├── Modules/          # Identity (+ future modules)
│       └── Host/API/         # Program.cs, Controllers, Middleware
├── NEXORA-Frontend/          # Next.js 15 — SOLID View/ViewModel
│   └── src/
│       ├── core/             # 15 subsystems (crud, ui, providers, store)
│       ├── modules/          # 6 modules (auth, system, home, profile, docs)
│       └── app/              # Next.js App Router (connectors only)
└── tools/
    └── nexora-cli/           # TypeScript CLI — 8 code generation commands
```

---

## 🔑 Key Terminology

| Term | Meaning |
|------|---------|
| **Planck Depth** | Documentation that covers compiler-level details (ValueTask, ConcurrentDictionary) |
| **Deep Dive Rule** | Mandate to cite exact classes/methods, never use vague descriptions |
| **Dual-Track** | Separation of internal (`docs/`) from commercial (`docs-commercial/`) docs |
| **Connector Pattern** | `src/app/` pages are thin wrappers that import Views from modules |
| **Orchestrator ViewModel** | A hook that composes multiple section ViewModels |

---

## ⚠️ Security Notice

This documentation contains:
- Exact middleware execution order (security-critical)
- Database reflection and filter bypass mechanisms
- Encryption implementation details
- Authentication token lifecycle secrets

**DO NOT** share this documentation externally. For client-facing docs, see `docs-commercial/`.
