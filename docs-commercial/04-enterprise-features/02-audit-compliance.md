# Audit & Compliance

## Comprehensive Audit Trail

Every write operation in NEXORA produces an immutable audit record capturing:

| Field | Description |
|-------|-------------|
| **Who** | User identity (admin ID, email, name) |
| **What** | Action performed (Create, Update, Delete, Login) |
| **When** | UTC timestamp with millisecond precision |
| **Where** | IP address, user agent, request URL |
| **Before** | Previous state of the data (JSON) |
| **After** | New state of the data (JSON) |
| **Duration** | Operation execution time |

## Real-Time Audit Streaming

Audit events are pushed to connected admin dashboards via WebSocket in real-time. Security teams can monitor admin activities as they happen.

## Audit Export

Export audit logs in multiple formats:
- **CSV** — For spreadsheet analysis
- **Excel** — Formatted, filterable workbook
- **PDF** — For compliance documentation

## Compliance Alignment

| Standard | NEXORA Capability |
|----------|-------------------|
| SOC 2 | Immutable audit logs, access controls, data encryption |
| ISO 27001 | Information security management controls |
| GDPR | Right to access/delete, data export, consent tracking |
| HIPAA | Access logging, role-based data protection |
| PCI DSS | Cardholder data protection, access restriction |

## Soft-Delete & Recycle Bin

Deleted records are not permanently removed — they're soft-deleted and available in the Recycle Bin for:
- **Recovery** — Accidental deletions can be restored
- **Compliance** — Data retention requirements met
- **Audit** — Complete history preserved
