# Isolation des Locataires

SÃ©grÃ©gation des donnÃ©es et modÃ¨les de dÃ©ploiement hybrides.

Assurez une isolation absolue des donnÃ©es au niveau des lignes.

## [commercial.tenantIsolation.whatItMeansTitle]

[commercial.tenantIsolation.whatItMeansContent]

### users [commercial.tenantIsolation.isolUserData]

[commercial.tenantIsolation.isolUserDataDesc]

### folder [commercial.tenantIsolation.isolFiles]

[commercial.tenantIsolation.isolFilesDesc]

### settings [commercial.tenantIsolation.isolSettings]

[commercial.tenantIsolation.isolSettingsDesc]

### bell [commercial.tenantIsolation.isolNotifications]

[commercial.tenantIsolation.isolNotificationsDesc]

### clipboard-list [commercial.tenantIsolation.isolAuditLogs]

[commercial.tenantIsolation.isolAuditLogsDesc]

### shield [commercial.tenantIsolation.isolPermissions]

[commercial.tenantIsolation.isolPermissionsDesc]

## [commercial.tenantIsolation.diagramTitle]

[commercial.tenantIsolation.diagramContent]

```text
┌──────────────────────────────────────────────────────────────────┐
│                        SCRIPE Platform                           │
│                                                                  │
│  ┌───────────────────────────┐   ┌───────────────────────────┐  │
│  │      Company A Workspace  │   │      Company B Workspace  │  │
│  │  ─────────────────────── │   │  ─────────────────────── │  │
│  │  👥  Team: 42 members     │   │  👥  Team: 18 members     │  │
│  │  📁  Files: 1,200 items   │   │  📁  Files: 340 items     │  │
│  │  ⚙️   Settings: Custom    │   │  ⚙️   Settings: Custom    │  │
│  │  📋  Audit Logs: Private  │   │  📋  Audit Logs: Private  │  │
│  │  🔔  Notifications: Own   │   │  🔔  Notifications: Own   │  │
│  │                           │   │                           │  │
│  │  ❌ Cannot see Company B  │   │  ❌ Cannot see Company A  │  │
│  └───────────────────────────┘   └───────────────────────────┘  │
│                                                                  │
│              🔒 Zero Cross-Workspace Data Access 🔒              │
└──────────────────────────────────────────────────────────────────┘
```

## [commercial.tenantIsolation.zeroTrustTitle]

[commercial.tenantIsolation.zeroTrustContent]

- [commercial.tenantIsolation.zeroTrustItem1]
- [commercial.tenantIsolation.zeroTrustItem2]
- [commercial.tenantIsolation.zeroTrustItem3]
- [commercial.tenantIsolation.zeroTrustItem4]
- [commercial.tenantIsolation.zeroTrustItem5]

> [!TIP]
> [commercial.tenantIsolation.zeroTrustTip]

## [commercial.tenantIsolation.complianceTitle]

[commercial.tenantIsolation.complianceContent]

### file-check [commercial.tenantIsolation.complianceGdpr]

[commercial.tenantIsolation.complianceGdprDesc]

### activity [commercial.tenantIsolation.complianceAuditTrail]

[commercial.tenantIsolation.complianceAuditTrailDesc]

### lock [commercial.tenantIsolation.complianceEncryption]

[commercial.tenantIsolation.complianceEncryptionDesc]

### map-pin [commercial.tenantIsolation.complianceDataResidency]

[commercial.tenantIsolation.complianceDataResidencyDesc]

| [commercial.tenantIsolation.tblCompH1] | [commercial.tenantIsolation.tblCompH2] | [commercial.tenantIsolation.tblCompH3] |
| --- | --- | --- |
| [commercial.tenantIsolation.tblCompR1C1] | [commercial.tenantIsolation.tblCompR1C2] | [commercial.tenantIsolation.tblCompR1C3] |
| [commercial.tenantIsolation.tblCompR2C1] | [commercial.tenantIsolation.tblCompR2C2] | [commercial.tenantIsolation.tblCompR2C3] |
| [commercial.tenantIsolation.tblCompR3C1] | [commercial.tenantIsolation.tblCompR3C2] | [commercial.tenantIsolation.tblCompR3C3] |
| [commercial.tenantIsolation.tblCompR4C1] | [commercial.tenantIsolation.tblCompR4C2] | [commercial.tenantIsolation.tblCompR4C3] |

## [commercial.tenantIsolation.faqTitle]

- [commercial.tenantIsolation.faqItem1]
- [commercial.tenantIsolation.faqItem2]
- [commercial.tenantIsolation.faqItem3]
- [commercial.tenantIsolation.faqItem4]

> [!NOTE]
> [commercial.tenantIsolation.assuranceNote]

---

## See Also

- [Architecture Multi-Tenant d'Entreprise](../../commercial-docs/12-enterprise)
- [SLA & Garanties](../../commercial-docs/12-enterprise)
- [Protection des Données & Confidentialité](../../commercial-docs/13-security)

