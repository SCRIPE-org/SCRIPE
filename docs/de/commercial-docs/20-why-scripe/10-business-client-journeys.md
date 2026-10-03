# Kundenreisen für Unternehmen

Erfahren Sie, wie kleine Unternehmen, Konzerne und B2B2C-Betreiber ihre Workspaces auf der SCRIPE-Plattform aufbauen und skalieren.

Jedes Unternehmen wächst anders. SCRIPE unterstützt Teams von 50 Personen bis hin zu Großkonzernen und White-Label-Betreibern mit Millionen Endkunden.

## Reise 1: Mittelstand (50–200 Mitarbeiter)

Self-Service-Onboarding in Stunden statt Monaten — keine Berater, keine langwierigen Implementierungen.

### zap Self-Service-Registrierung

Online abonnieren, sofortige Bereitstellung und geführte Ersteinrichtung über einen intelligenten Assistenten.

### users Team-Workspace einrichten

Mitarbeiter per CSV-Import oder E-Mail einladen mit sofortiger Rollenzuweisung.

### shield Rollen & Berechtigungen

Vordefinierte Rollen (Admin, Manager, Staff, Viewer) oder individuelle Berechtigungsprofile.

### settings Modulkonfiguration

Wählen Sie bis zu 3 Kernmodule aus dem Katalog und aktivieren Sie Funktionen per Schalter.

### bar-chart-2 Integrierte Analysen

Echtzeit-Dashboards für Benutzeraktivität und Teamproduktivität ohne externe BI-Tools.

### message-square Standard-Support

E-Mail-Support mit 48h-Reaktionszeit und umfassender Self-Service-Dokumentation.

## Reise 2: Enterprise (500+ Mitarbeiter)

Infrastruktur für komplexe Unternehmensorganisationen mit Mehrebenen-Hierarchien, SSO und forensischen Audit-Trails.

### building Mehrebenen-Abteilungshierarchie

Vollständiges Organigramm mit vererbten Richtlinien und zentraler Governance abbilden.

### palette Individuelles Branding je Abteilung

Eigene Logos, Farbschemata und Domains für jede Geschäftseinheit bei zentraler Verwaltung.

### key SSO-Integration

Nahtlose Anbindung an Azure AD, Okta, Google Workspace über SAML 2.0 und OIDC.

### lock Erweitertes RBAC auf Feldebene

Granulare Zugriffskontrolle mit Einschränkungen bis auf einzelne Datenfelder hinunter.

### globe Multi-Regionen-Deployment

Geografisch verteilte Instanzen zur Einhaltung lokaler Datenschutzvorgaben.

### file-text Forensischer Prüfpfad

Echtzeit-Audit-Pipeline aus 4 Quellen für HTTP-Aufrufe, Datenänderungen und Sicherheitsereignisse.

## Reise 3: B2B2C-Betreiber (Eigene Endkunden verwalten)

Der stärkste SCRIPE-Anwendungsfall: Betreiben Sie Ihre eigene Plattform unter Ihrer Marke für Ihre Kunden.

### users Endkunden-Management

Kunden als Mandanten verwalten: Onboarding, Upgrades, Aussetzung und Offboarding im großen Maßstab.

### layout Vollständiges White-Labeling

Ihre Kunden sehen nur Ihre Marke. SCRIPE bleibt im Hintergrund zu 100 % unsichtbar.

### credit-card Kundenabrechnung & Abonnements

Eigene Tarifstufen und Feature-Pakete für Ihre Endkunden direkt im Entitlements-Modul definieren.

### bell Gebrandete Kundenbenachrichtigungen

E-Mails und In-App-Hinweise über Ihre Domain mit mehrsprachigen Scriban-Vorlagen versenden.

### trending-up Betreiber-Telemetrie & Analytics

Nutzungsmuster und Aktivitäten Ihrer Kunden über isolierte Mandanten-Dashboards auswerten.

### plug Eingebettete APIs & SDKs

Bauen Sie individuelle Web- und Mobile-Apps direkt auf den robusten SCRIPE-APIs auf.

## Vergleich der Stufenfähigkeiten

Übersicht über den Leistungsumfang für jeden Unternehmenstyp.

| Capability | Small Business (50-200 users) | Enterprise (500+ users) | B2B2C Operator |
| --- | --- | --- | --- |
| Tenant Hierarchy | Flat workspace | Multi-department hierarchy | Multi-tier (operator + end customers) |
| User Limit | Up to 200 | Unlimited | Unlimited + customer accounts |
| Branding | Shared platform branding | Per-department custom branding | Full white-label + custom domain |
| SSO / Identity | Email + 2FA | SSO (SAML, OIDC, Azure AD) | SSO + customer identity federation |
| RBAC Complexity | Role-based (5–10 roles) | Advanced RBAC + field-level security | Operator roles + end-user permission matrix |
| Modules Available | Up to 10 modules | All modules | All modules + customer-facing portals |
| API Access | Standard REST API | Full API + webhooks + audit | Full API + embedded SDKs + reseller APIs |
| Support Level | Standard (email) | Dedicated SLA + 4h response | White-glove + on-site incubation |
| Compliance | Basic audit trail | GDPR, SOX, HIPAA-ready | Full compliance suite + DPA agreements |
| Custom Domain | Optional add-on | Included | Mandatory (own branding) |

## Standard-Onboarding-Reise

Strukturierte Schritte für einen reibungslosen und schnellen Produktivstart.

**Business Client Onboarding Journey**

```mermaid
graph TD
    signup(["Subscribe to SCRIPE Plan"])
    workspace(["Workspace Provisioned (auto)"])
    admin["Admin Account & First Login"]
    modules(["Select & Configure Modules"])
    users["Invite Team / Import Users"]
    roles{{"Assign Roles & Permissions"}}
    branding(["Configure Branding & Domain"])
    golive(["Go Live — Production Ready!"])
    signup --> workspace
    workspace --> admin
    admin --> modules
    modules --> users
    users --> roles
    roles --> branding
    branding --> golive
```

> [!TIP]
> Unsicher über den richtigen Weg? Buchen Sie ein kostenloses 30-minütiges Beratungsgespräch.

---

## See Also

- [Warum SCRIPE wählen?](../../commercial-docs/20-why-scripe)
- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/22-enterprise)
- [Workspace-Führungen](../../commercial-docs/20-why-scripe)

