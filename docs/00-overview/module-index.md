# Module Index

NEXORA is composed of independent, isolated modules. Each module is a bounded context with its own domain, application, and infrastructure layers.

## Current Modules

### 🔐 Identity Module
**Purpose:** Authentication, authorization, tenant management, and access control.

| Component | Description |
|-----------|-------------|
| Tenants | Hierarchical multi-tenancy with materialized paths |
| Admins | Admin user lifecycle with protected admin rules |
| Roles | RBAC + ABAC with scope overrides and field-level access |
| Permissions | Resource/Action model with module tagging |
| User Groups | Group-based access control (GBAC) |
| Security | JWT, refresh tokens, 2FA, password policies |
| Audit | Append-only audit trail with interceptor-based logging |

📁 Backend: `src/Modules/Identity/`  
📁 Frontend: `src/modules/system/` (admin panel UI)  
📖 Docs: [modules/identity/](./identity/README.md)

---

### 📊 Entitlements Module
**Purpose:** Commercial subscription management — editions, features, trials, and quotas.

| Component | Description |
|-----------|-------------|
| Editions | Plan definitions with feature configurations |
| Features | 61 seeded features across 3 layers (module, toggle, quota) |
| Subscriptions | 8 lifecycle handlers (assign, change, suspend, resume, etc.) |
| Versioning | Edition versioning with 4 rollout strategies |
| Trials | Trial snapshots, abuse prevention, 6-stage notifications |
| Quotas | Per-tenant + pooled quotas with atomic counters |
| Overrides | Per-tenant feature value overrides |
| Overflow | 3 overflow policies (Block, GracefulFreeze, SoftDeactivate) |

📁 Backend: `src/Modules/Entitlements/`  
📁 Frontend: `src/modules/entitlements/`  
📖 Docs: [modules/entitlements/](./entitlements/README.md)

---

### 📬 Communication Module
**Purpose:** Email, notifications, and webhook integration.

| Component | Description |
|-----------|-------------|
| Email | Templated email sending via SMTP/SendGrid |
| Notifications | Real-time notifications via SignalR |
| Webhooks | Configurable webhook subscriptions with retry policies |
| Templates | Handlebars-based message templates with localization |

📁 Backend: `src/Modules/Communication/`  
📁 Frontend: `src/modules/system/` (notifications UI)  
📖 Docs: [modules/communication/](./communication/README.md)

---

### 🖼️ Media Module
**Purpose:** File upload, download, and storage management.

| Component | Description |
|-----------|-------------|
| Upload | Multi-part upload with validation |
| Download | Streaming download with export support |
| Storage | Multi-backend: Local, S3, Azure Blob Storage |
| Thumbnails | Auto-generated image thumbnails |

📁 Backend: `src/Modules/Media/`  
📁 Frontend: Shared components in `@core/ui/`  
📖 Docs: [modules/media/](./media/README.md)

---

## Adding New Modules

Use the NEXORA CLI to scaffold new modules:

```bash
# Full backend + frontend module
nexora new-module Products

# Add a CRUD entity to a module
nexora new-feature Products Invoice --properties "Title:string:required:max(200),Amount:decimal:required"
```

Each new module automatically gets:
- Clean Architecture folder structure (Domain/Application/Infrastructure)
- Permission seeder with `RequiredModule` tagging
- Frontend module with SOLID View/ViewModel pattern
- Feature seeder entry for module-level gating

See the [NEXORA CLI Reference](../06-infrastructure/nexora-cli.md) for all available commands.
