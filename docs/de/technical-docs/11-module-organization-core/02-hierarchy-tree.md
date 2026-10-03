# Mehrstufiger Organisationsbaum

Juristische Personen, strategische Geschäftseinheiten, regionale Niederlassungen und Betriebsstätten.

Organisation Core definiert den strukturellen Bauplan des Unternehmens über 5 hierarchische Betriebsebenen.

> [!NOTE]
> **Strikte Bereichsisolation**
> 
> Jeder untergeordnete Betriebsdatensatz erbt die organisatorischen Grenzen seines übergeordneten Knotens.

## 5-stufige Organisationshierarchie

Unternehmensholding -> Juristische Person -> Geschäftseinheit -> Regionalfiliale -> Physischer Campus.

<!-- 5-Tier Organizational Hierarchy Structure -->
```text
Level 1: Legal Entity [Acme Holding Corp, Delaware LLC]
└── Level 2: Branch [Europe Regional Hub - London]
    └── Level 3: Department [Sports & Athletics Facilities]
        └── Level 4: Business Unit [Olympic Stadium Complex]
            └── Level 5: Operational Team [Groundskeeping & Court Prep]
```

## Steuer- & Rechtsraum-Abgrenzung

Zuordnung juristischer Einheiten zu individuellen USt-IDs, Steuernummern und Handelsgerichtsbezirken.

## Organisationsbaum-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/organization-core/branches` | Betriebsstandorte einer juristischen Person auflisten | Bearer JWT | `org.branches.view` |
| `POST` | `/api/v1/organization-core/legal-entities` | Konfigurationen juristischer Personen abrufen | Bearer JWT | `org.entities.manage` |

---

## See Also

- [Organization-Core-Modul](../../technical-docs/11-module-organization-core)
- [Standortübergreifende Governance & Delegation](../../technical-docs/11-module-organization-core)

