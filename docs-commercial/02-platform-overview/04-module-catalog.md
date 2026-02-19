# Module Catalog

## Current Modules

### Identity Module (Included)
The core authentication and authorization module powering all access control.

**Features**:
- Admin and User management with full CRUD
- Role-based access control with 50+ granular permissions
- Multi-factor authentication (OTP via email)
- Tenant management with hierarchy support
- Menu system with per-tenant customization
- Webhook subscriptions and delivery
- Notification system with real-time push
- Audit trail with export capabilities
- Recycle bin with cascade restore
- Message templates with Scriban engine
- Dashboard with KPI analytics
- File and image management
- Download/export (CSV, Excel, PDF)

### Future Modules (Roadmap)

| Module | Status | Description |
|--------|--------|-------------|
| HR | 🗓 Planned | Employee management, attendance, payroll |
| Inventory | 🗓 Planned | Stock management, warehouses, transfers |
| Procurement | 🗓 Planned | Purchase orders, vendor management, RFQs |
| Sales | 🗓 Planned | Quotations, orders, invoicing |
| Finance | 🗓 Planned | General ledger, accounts, reporting |
| CRM | 🗓 Planned | Customer management, leads, opportunities |
| Projects | 🗓 Planned | Project tracking, timesheets, milestones |

## Module Independence

Each module is a self-contained unit with:
- Its own domain entities and business rules
- Its own database context and migrations
- Its own API controllers and endpoints
- Its own frontend pages and components

Modules communicate via domain events — no direct dependencies between modules.
