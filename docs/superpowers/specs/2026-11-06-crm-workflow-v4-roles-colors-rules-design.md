# SCRIPE CRM — 5-Round Brainstorming & Council Master Specification (`SCRIPE-777` & `SCRIPE-776`–`SCRIPE-784`)

See full specification in `C:/Users/seifmoustafa/.gemini/antigravity/brain/8bd25edc-2619-4826-9374-aa66575beafc/SCRIPE_CRM_WORKFLOW_V4_COUNCIL_AND_DESIGN_SPEC.md`:
1. **`SCRIPE-776` — Decoupled CRM Pipeline/Workflow Roles & Hybrid 18-Token + Custom Hex Harmonic Color Engine**:
   - Keep System RBAC Roles (`Identity` module, e.g. `CRM Sales Rep`, `CRM Sales Manager` with `crm.workflow_roles.manage`) completely SEPARATE from CRM Pipeline/Workflow Roles (`CrmPipelineRole` / Approval Queues: `Deal Desk Approver`, `Executive Sponsorship Board`, `Finance Gatekeeper`, `Legal & Contract Reviewer`, `Academy Technical Director`, `Venue Inventory Approver`).
   - Each CRM Pipeline Role has members, approval threshold limit, and Backup/Delegation Role, managed in `/crm/settings?tab=pipeline-roles` and inline-creatable inside the Workflow Studio (`crm.workflow_roles.manage`).
   - 18 curated Nexus semantic color tokens + Custom Hex (`#RRGGBB`) picker harmonized via `color-mix(in srgb, ...)`.
2. **`SCRIPE-778` — Step-2 Typed Rule Configurator, Multi-Condition Builder (`AND`/`OR`) & Multi-Tier Approval Matrix (`Any`/`All` Quorum)**.
3. **`SCRIPE-779` — Stage Node Inspector v4: SAP-Style Stage Field-Locking Matrix (`Editable`, `Required`, `Read-Only/Locked` per stage) & Stage Playbook Auto-Tasks**.
4. **`SCRIPE-780` — 2D Canvas Live Simulation Sandbox (`Test / Simulate Workflow`), Workflow Version History (`v1..vN`) & JSON Blueprint Import/Export**.
5. **`SCRIPE-781` — 2-Pane Left-Sidebar Nested CRM Settings Workspace (`/crm/settings?tab=...` with 3 Domain Groups, 8 Sub-Pages & Quick-Jump Header Menu)**.
6. **`SCRIPE-782` — Account & Contact 360 Rollup Drawer, Odoo-Style `Complete & Schedule Next Activity` Chaining & Bidirectional Transition Audit Ledger**.
7. **`SCRIPE-783` — Dynamic Pipeline-Aware Overview & Reports (Pipeline Switcher, Custom Stage/Color Funnels, Quota Attribution & SLA Breach Radar)**.
8. **`SCRIPE-784` — In-App Smart Guide, Interactive User-Journey Coach, Contextual Smart Tip Ribbons & Rich Bilingual Nexus Tooltips**.
