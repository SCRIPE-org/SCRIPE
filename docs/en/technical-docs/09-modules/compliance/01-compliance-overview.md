# Compliance Module

GDPR, CCPA, and PDPA compliance automation — regulations, DSR handling, consent management, data retention, inventory, and report generation.

The Compliance module is NEXORA's built-in regulatory compliance engine. It helps platform operators and their tenants stay compliant with major data protection laws (GDPR, CCPA, PDPA) through automated tools for managing data subject requests, consent records, retention policies, and generating audit-ready compliance reports.

## What is the Compliance Module?

The Compliance module provides six interconnected sub-systems that cover the full compliance lifecycle. Instead of building compliance tooling from scratch, NEXORA tenants get a production-ready system that tracks, automates, and reports on their data protection obligations.

## Six Sub-Systems

Each sub-system handles a specific compliance domain:

**Six Sub-Systems**

```mermaid
graph TD
    dsr(["DSR Engine"])
    %% dsr: Handles Subject Requests (Export, Erasure, Rectification)
    consent(["Consent Ledger"])
    %% consent: Immutable tracking of consent states & snapshots
    retention(["Retention Jobs"])
    %% retention: Enforces data destruction policies based on age
    inventory{{"Data Inventory"}}
    %% inventory: Maps sensitive PII locations across modules
    reports(["Reporting"])
    %% reports: Generates RoPA and DPIA compliance reports
    identity["Identity Module"]
    %% identity: Provides User/Admin context & Auth
    entitlements["Entitlements Module"]
    %% entitlements: Feature-gates compliance capabilities
    identity -->|"initiates requests"| dsr
    identity -->|"grants/revokes"| consent
    entitlements -->|"gates policies"| retention
    inventory -->|"guides erasure"| dsr
    inventory -->|"targets data"| retention
    dsr -->|"audit trails"| reports
    consent -->|"audit trails"| reports
```

## Backend Architecture

The Compliance backend follows the standard NEXORA 3-project module layout (Domain / Application / Infrastructure) with a dedicated ComplianceDbContext and ComplianceController.

## Frontend Architecture

The frontend is organized as six independent sub-modules under src/modules/compliance/, each with its own domain, data, and presentation layers following the View/ViewModel pattern.

## API Endpoints Overview

All endpoints are under /api/v1/compliances/ and require authentication with the compliance.view permission.

---

## See Also

- [Data Subject Requests (DSR)](../../technical-docs/09-modules/compliance)
- [Consent Management](../../technical-docs/09-modules/compliance)
- [Data Retention Policies](../../technical-docs/09-modules/compliance)

