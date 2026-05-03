# Compliance Module

[modules.compliance.overview.intro]

## [modules.compliance.overview.whatIsTitle]

[modules.compliance.overview.whatIsIntro]

## [modules.compliance.overview.subModulesTitle]

[modules.compliance.overview.subModulesIntro]

**[modules.compliance.overview.subModulesTitle]**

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

## [modules.compliance.overview.backendTitle]

[modules.compliance.overview.backendIntro]

## [modules.compliance.overview.frontendTitle]

[modules.compliance.overview.frontendIntro]

## [modules.compliance.overview.endpointsTitle]

[modules.compliance.overview.endpointsIntro]

---

## See Also

- [Data Subject Requests (DSR)](../../technical-docs/09-modules/compliance)
- [Consent Management](../../technical-docs/09-modules/compliance)
- [Data Retention Policies](../../technical-docs/09-modules/compliance)

