# NEXORA Page-by-Page Testing Guide

> **Login**: `superadmin` / `P@ssw0rd`
> **Frontend**: `http://localhost:3000` | **Backend**: `http://localhost:5035`

---

## Core Pages (Phase 1 — Established, Production-Tested)

### 1. `/dashboard` — Main Dashboard
**What it does**: KPI cards, login activity chart, recent changes table, event distribution, security events, top blocked IPs.
**How to test**:
- [ ] Page loads with real data from backend
- [ ] All chart widgets render (not blank)
- [ ] Export buttons (Overview, Analytics, Security) trigger CSV/PDF download
- [ ] Drill-down into tenant context works (if multiple tenants exist)

---

### 2. `/admins` — Admin Management
**What it does**: Full CRUD for platform admins. Paginated table with search, bulk actions, role assignment.
**How to test**:
- [ ] Table loads with admin list
- [ ] Click **Add Admin** → dialog opens with form → fill and submit
- [ ] Edit an admin (click row or edit button) → update dialog
- [ ] Delete an admin → confirmation dialog → soft delete
- [ ] Toggle active/inactive switch
- [ ] Bulk select → Activate/Deactivate/Delete
- [ ] Search by name/email
- [ ] Pagination works (next/prev)

---

### 3. `/roles` — Role Management
**What it does**: CRUD for RBAC roles. Permission assignment per role.
**How to test**:
- [ ] Table loads with role list
- [ ] Create role → assign permissions → save
- [ ] Edit role → add/remove permissions
- [ ] Clone role
- [ ] Delete role (non-system roles only)

---

### 4. `/tenants` — Tenant Management
**What it does**: CRUD for tenants with tree hierarchy, settings, branding, domains.
**How to test**:
- [ ] Tenant table/tree loads
- [ ] Create new tenant → fill details → submit
- [ ] Click tenant → detail view with stats
- [ ] Edit tenant settings
- [ ] Manage domains (add, verify, set primary)
- [ ] Drill-down into tenant context (header switcher)

---

### 5. `/users` — End Users
**What it does**: View/manage client-side users (not admins).
**How to test**:
- [ ] Table loads with user list
- [ ] Toggle active/inactive
- [ ] Unlock locked user
- [ ] Bulk actions work
- [ ] Search and pagination

---

### 6. `/user-groups` — User Groups
**What it does**: Group admins/users together for role/restriction inheritance.
**How to test**:
- [ ] Table loads
- [ ] Create group → add members → assign roles
- [ ] Edit group membership
- [ ] Delete group

---

## Monitoring & Audit (Phase 1)

### 7. `/audit` — Audit Trail
**What it does**: Searchable audit logs with analytics, timeline, top actors, compliance reports.
**How to test**:
- [ ] Logs tab loads with paginated entries
- [ ] Click log entry → detail view
- [ ] Analytics tab shows charts (activity timeline, heatmap, top actors)
- [ ] Filter by module, action type, date range
- [ ] **Export button** → triggers CSV download via `auditRepository.exportLogs()`
- [ ] Compliance Report tab loads

---

### 8. `/recycle-bin` — Recycle Bin
**What it does**: View soft-deleted entities, restore them.
**How to test**:
- [ ] Delete an admin/role → it appears here
- [ ] Click Restore → entity returns to original table
- [ ] Bulk restore works

---

## Messaging & Notifications

### 9. `/message-templates` — Message Templates
**What it does**: Email/notification template CRUD with Scriban template engine.
**How to test**:
- [ ] Table loads
- [ ] Create template → fill subject + body → save
- [ ] Preview template with sample data
- [ ] Clone template
- [ ] Delete template

---

### 10. `/emails` — Email Center
**What it does**: Send emails to admins/users, view sent history, statistics.
**How to test**:
- [ ] Send single email → select recipient → compose → send
- [ ] Send bulk email → select multiple recipients → send
- [ ] Sent history tab loads
- [ ] Statistics tab shows charts

---

### 11. `/notifications` — Notification Hub
**What it does**: Send in-app notifications, manage preferences.
**How to test**:
- [ ] Send notification → select targets → compose → send
- [ ] Bell icon in header shows unread count
- [ ] Click bell → notification dropdown with mark-read

---

### 12. `/webhooks` — Webhook Management
**What it does**: CRUD for webhook subscriptions with delivery log.
**How to test**:
- [ ] Table loads
- [ ] Create webhook → URL + events → save
- [ ] Toggle enable/disable
- [ ] Test ping button → sends test payload
- [ ] Rotate secret
- [ ] Click webhook → detail view with delivery logs

---

## Entitlements Module (Phase 2)

### 13. `/entitlements/features` — Feature Definitions
**What it does**: CRUD for features that can be gated per edition/tenant.
**How to test**:
- [ ] Table loads with system features
- [ ] Create feature (Boolean/Numeric/Label) → save
- [ ] Edit feature
- [ ] Delete feature

---

### 14. `/entitlements/editions` — Editions
**What it does**: Edition management (Free, Starter, Business, Enterprise) with feature configuration and pricing.
**How to test**:
- [ ] Table loads with editions
- [ ] Click edition → detail page
- [ ] Set feature values per edition
- [ ] Manage pricing (currencies, billing cycles)
- [ ] Create/manage promotions
- [ ] Version management (draft → publish)

---

### 15. `/entitlements/subscriptions` — Subscriptions
**What it does**: View/manage tenant subscriptions, assign editions, lifecycle operations.
**How to test**:
- [ ] Table loads with subscription list
- [ ] Assign subscription to tenant
- [ ] Upgrade/Downgrade edition
- [ ] Suspend/Resume/Cancel subscription
- [ ] Export subscriptions (CSV)

---

### 16. `/entitlements/overrides` — Feature Overrides
**What it does**: Override edition feature values for specific tenants.
**How to test**:
- [ ] Select tenant → see resolved features
- [ ] Set override for a feature → save
- [ ] Remove override → falls back to edition default

---

### 17. `/entitlements/billing` — Billing Configuration
**What it does**: Tenant plan builder, billing mode setup, revenue dashboards.
**How to test**:
- [ ] Page loads with billing config
- [ ] Plan management (create, edit, assign features)
- [ ] Revenue/stats display

---

### 18. `/entitlements/invoices` — Invoices
**What it does**: View invoices with Pay, Void, Download PDF actions.
**How to test**:
- [ ] Table loads
- [ ] **Pay** button → triggers payment mutation with toast
- [ ] **Void** button → voids invoice with toast
- [ ] **Download PDF** button → downloads file

---

## Security (Phase 3)

### 19. `/security/ip-policies` — IP Allowlisting
**What it does**: CRUD for IP allow/block list with CIDR support.
**How to test**:
- [ ] Table loads
- [ ] **Add IP Policy** button → dialog opens with form
- [ ] Fill CIDR, description, action type → submit
- [ ] Edit existing policy
- [ ] Delete policy

---

### 20. `/security/devices` — Device Sessions
**What it does**: View trusted/active devices, revoke sessions.
**How to test**:
- [ ] Table loads with device sessions
- [ ] Trust/untrust a device
- [ ] Revoke individual session
- [ ] Revoke all sessions

---

### 21. `/security/events` — Security Events
**What it does**: View security events (login attempts, blocks, anomalies).
**How to test**:
- [ ] Table loads with events
- [ ] Stats section shows charts
- [ ] Filter by event type

---

### 22. `/compliance` — Compliance Center
**What it does**: Data retention, DSR management, consent tracking, DPA management, evidence generation, encryption status.
**How to test**:
- [ ] **Data Retention** tab → view/add retention policies → `toast.info("Coming soon")`
- [ ] **DSR Requests** tab → submit/review DSR → `toast.info("Coming soon")`
- [ ] **Consent** tab → view consent history
- [ ] **DPA** tab → view/accept agreements
- [ ] **Evidence** tab → generate compliance package → toast

---

## System & Configuration

### 23. `/identity-providers` — SSO / OIDC Configuration
**What it does**: CRUD for external identity providers (OIDC, SAML).
**How to test**:
- [ ] Table loads
- [ ] Create provider → fill config → save
- [ ] Test connection button
- [ ] Edit/delete provider

---

### 24. `/oauth-apps` — OAuth Applications (OIDC Server)
**What it does**: Register OAuth client applications.
**How to test**:
- [ ] Table loads
- [ ] Create application → fill redirect URIs → save
- [ ] Regenerate client secret
- [ ] Delete application

---

## Ecosystem Module (Phase 4)

### 25. `/plugins` — Plugin Management
**What it does**: View installed plugins, enable/disable, configure, uninstall.
**How to test**:
- [ ] Table loads with plugin list
- [ ] Enable/disable toggle works
- [ ] Configure button opens settings dialog
- [ ] Uninstall button with confirmation

---

### 26. `/marketplace` — Module Marketplace
**What it does**: Browse available modules/plugins to install.
**How to test**:
- [ ] Catalog loads with cards/grid
- [ ] Category filter works
- [ ] **Install/Purchase** button → triggers mutation with loading state and toast

---

### 27. `/integrations` — Integration Connectors
**What it does**: Configure external integrations (Slack, Teams, Jira, etc).
**How to test**:
- [ ] Connector cards/table loads
- [ ] **Configure** button opens settings dialog
- [ ] **Test Connection** button triggers test and shows result
- [ ] Toggle enable/disable

---

### 28. `/workflows` — Workflow Engine
**What it does**: Define and manage approval workflows, track instances.
**How to test**:
- [ ] Definitions tab loads
- [ ] **Create Workflow** button → dialog opens
- [ ] Instances tab shows running workflows
- [ ] **Start** button triggers workflow execution
- [ ] Approve/Reject/Cancel actions on instances

---

### 29. `/templates` — Template Gallery
**What it does**: Starter templates for modules.
**How to test**:
- [ ] Table/grid loads with templates
- [ ] **Create** button → dialog opens
- [ ] **Apply** button applies template
- [ ] **Delete** button removes template

---

### 30. `/reports` — Report Builder
**What it does**: Build custom reports from data sources with field selection and filters.
**How to test**:
- [ ] Page loads with data source selector
- [ ] Select data source → fields populate
- [ ] Build report definition → **Run** button executes
- [ ] **Export CSV** button downloads results

---

### 31. `/bulk-operations` — Bulk Operations
**What it does**: Batch import/export with progress tracking.
**How to test**:
- [ ] Table loads (may be empty)
- [ ] **Import** button → file picker opens
- [ ] **Export** button → triggers data download
- [ ] Cancel button on running operation

---

### 32. `/developer` — Developer Portal
**What it does**: API docs overview, webhook tester, SDK examples, platform health.
**How to test**:
- [ ] Page loads with API overview cards (version, modules, auth method, health)
- [ ] Webhook tester → enter URL → select event → **Send Test** → shows result
- [ ] SDK examples tabs (JavaScript, C#, Curl) display code
- [ ] Health indicator shows green/red

---

### 33. `/graphql` — GraphQL Explorer
**What it does**: Interactive GraphQL query editor with schema introspection.
**How to test**:
- [ ] Page loads with query editor
- [ ] **Introspect** button → schema loads (types, fields)
- [ ] Type a query: `{ plugins { id name isEnabled } }` → **Execute** → results display
- [ ] Variables panel works
- [ ] Error messages display properly for bad queries

---

## Profile & Settings

### 34. `/profile` — Admin Profile
**What it does**: Edit own profile, avatar, change password, manage sessions, 2FA, security log.
**How to test**:
- [ ] Profile info displays correctly
- [ ] Edit profile → save
- [ ] Change password
- [ ] View active sessions → revoke
- [ ] Enable/disable 2FA
- [ ] Security log shows login history

---

### 35. `/settings` — Tenant Settings & Branding
**What it does**: Customize tenant branding, theme, login page, menu management.
**How to test**:
- [ ] Settings load with current values
- [ ] Edit branding → publish
- [ ] Theme marketplace accessible
- [ ] Menu management works

---

## Quick Smoke Test Checklist

1. [ ] Login works → lands on dashboard
2. [ ] Dashboard KPIs show real data
3. [ ] Create an admin → appears in list
4. [ ] Create a role → assign permissions
5. [ ] Create a tenant → appears in tree
6. [ ] Audit log shows the creates you just did
7. [ ] GraphQL Explorer → introspect → execute query
8. [ ] Developer portal loads with health check
9. [ ] Webhook tester sends test payload
10. [ ] Navigation between all sidebar items works
11. [ ] All tables paginate correctly
12. [ ] All "Add" buttons open dialogs (no dead buttons)
13. [ ] Language switcher (EN/AR) works with RTL
