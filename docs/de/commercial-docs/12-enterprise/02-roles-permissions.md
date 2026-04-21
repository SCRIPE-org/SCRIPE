# Granulare Zugriffskontrolle

Eine mathematisch rigorose, hierarchisch fokussierte Engine zur rollenbasierten Zugriffskontrolle (RBAC), die speziell für massive mandantenfähige B2B-Anwendungen entwickelt wurde.

In einer B2B-SaaS-Umgebung reichen 'Admin' und 'User' völlig aus. NEXORA bietet eine tief granulare, inhärent mandantenfähige Rollen- und Berechtigungs-Engine, die es Ihren Enterprise-Kunden ermöglicht, den Systemzugriff explizit auf ihre komplexen Unternehmenshierarchien abzubilden.

## Fähigkeitsbasierte Autorisierung (Capability-Based)

Anstatt feste Rollenüberprüfungen durchzuführen (`if (user.Role == 'Admin')`), prüft NEXORA auf granulare Fähigkeiten (`[HasPermission(Permissions.Invoices.Delete)]`). Dies entkoppelt Ihre Geschäftsautorisierungslogik grundlegend von der sich ständig ändernden Natur von Berufsbezeichnungen.

**RBAC Authorization Flow**

```mermaid
graph TD
    req["API Request with JWT"]
    extract(["Extract User Permissions from Token"])
    check(["Check Required Permission"])
    field{{"Apply Field-Level Restrictions"}}
    allow(["Request Authorized ✓"])
    deny["403 Forbidden ✗"]
    req --> extract
    extract --> check
    check -->|"Has permission"| field
    check -->|"No permission"| deny
    field --> allow
```

## Logische Berechtigungsgruppierung

| Category | Permissions | Description |
| --- | --- | --- |
| Users | View, Create, Update, Delete, Export | User account management |
| Roles | View, Create, Update, Delete | Role definition and assignment |
| Tenants | View, Create, Update, Deactivate | Tenant lifecycle management |
| Audit | View, Export, Delete | Audit trail access |
| Settings | View, Update | System configuration |
| HR | View, Create, Update, Delete, Export | Human resources module |
| User Groups | View, Create, Update, Delete | Group-based role and restriction batch assignment |
| Custom | Dynamically registered per module | Module-specific permissions |

## Unveränderliche Systemrollen (Immutable)

Standard-Systemrollen (z. B. 'Tenant_Admin') sind physisch gesperrt und können von Endbenutzern nicht gelöscht oder verheerend falsch konfiguriert werden, was die Kernstabilität der Plattform sicherstellt.

<!-- Field-Level Restriction Example -->
```json
{
  "role": "HR Manager",
  "restrictedFields": {
    "Employee": ["salary", "ssn", "bankAccount"],
    "User": ["passwordHash", "securityStamp"]
  },
  "effect": "Fields are automatically removed from API responses"
}
```

## Enterprise-Zugriffskontrollfunktionen

### shield Bereichsbeschränkte Vererbung (Scope-Restricted)

Verhindern Sie Privilegienerweiterungen, indem mathematisch sichergestellt wird, dass Benutzer keine Berechtigungen erteilen können, die sie nicht besitzen.

### users Reibungsloses Klonen von Rollen

Administratoren können komplexe Berechtigungsmatrizen sofort klonen, um schnell neue Abteilungsrollen zu erstellen.

### building Mandantenisolierte Rollen

Rollenkonfigurationen gehören ausschließlich dem Mandanten (Tenant). Ein 'Manager' bei Mandant A hat völlig andere Grenzen als ein 'Manager' bei Mandant B.

### zap Runtime-Berechtigungsentdeckung

Module registrieren ihre verfügbaren Berechtigungen dynamisch beim Booten der Anwendung, wodurch keine Hardcodierung erforderlich ist.

---

## See Also

- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/12-enterprise)
- [Authentifizierung & Sicherheit](../../commercial-docs/13-security)

