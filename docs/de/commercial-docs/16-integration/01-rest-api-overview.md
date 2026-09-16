# Die RESTful Oberfläche

Eine makellose, vollständig dokumentierte RESTful API-Oberfläche mit dynamischer Filterung, Cursor-basierter Paginierung und reichen HATEOAS-Antworten.

Das Backend ist nicht nur ein Datenbank-Wrapper; es ist eine akribisch gestaltete HTTP-Oberfläche. SCRIPE bietet eine makellose RESTful API, die sich strikt an Standard-HTTP-Verben, Statuscodes und Hypermedia-Konventionen hält.

## Strikte Controller-Topographie

| Controller | Endpunkte | Beschreibung |
| --- | --- | --- |
| AuthController | 8 | Login, Registrierung, 2FA, Passwort-Reset, Sessions |
| UserController | 27 | CRUD, Bulk-Ops, Enterprise-Operationen |
| RoleController | 12 | Rollenverwaltung, Berechtigungszuweisung |
| TenantController | 10 | Mandanten-Lebenszyklus, Einstellungen, Aktivierung |
| AuditController | 6 | Audit-Log Abfrage, Export, Streaming |
| NotificationController | 5 | Push-Benachrichtigungen, als gelesen markieren, Präferenzen |
| FileController | 4 | Upload, Download, Löschen, Metadaten |
| TemplateController | 5 | E-Mail/Nachrichten-Vorlagen CRUD, Vorschau |
| MenuController | 6 | Dynamisches Menümanagement, Overrides |
| SettingsController | 4 | Systemeinstellungen, Mandanteneinstellungen |
| DashboardController | 3 | KPI-Daten, Chart-Daten, Zusammenfassungen |
| WebhookController | 5 | Abonnementverwaltung, Event-Katalog |
| RecycleBinController | 4 | Soft-deleted Elemente, Wiederherstellen, Purge |
| EditionsController | 11 | Edition CRUD, Funktionen, Versionierung, Rollout |
| FeaturesController | 5 | Feature CRUD, Wertetypen, Systemfunktionen |
| SubscriptionsController | 12 | Zuweisen, Hochstufen, Herabstufen, Lebenszyklus, Auswirkungsanalyse |
| TenantFeaturesController | 4 | Mandantenspezifische Überschreibungen, aufgelöste Funktionen |

## Standardisierte, vorhersehbare Payloads

Kein Parsen zufälliger Fehlerstrings mehr. Jede API-Antwort – ob erfolgreich oder ein katastrophaler Ausfall – ist in unserer standardisierten `Result<T>` Problem Details-Struktur verpackt, die absolute Vorhersehbarkeit für Frontends und Drittanbieter-Konsumenten garantiert.

<!-- Standard API Response -->
```json
// Success response
{
  "succeeded": true,
  "data": { ... },
  "message": "Operation completed successfully"
}

// Error response
{
  "succeeded": false,
  "errors": ["Validation failed: Email is required"],
  "errorCode": "VALIDATION_ERROR"
}
```

## Cursor & Offset Paginierung

<!-- Paginated Response Format -->
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 95,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## Strikte kryptographische Autorisierung

Jeder einzelne Controller ist standardmäßig gesperrt. SCRIPE verwendet eine robuste JWT-Token-Validierung, die präzise, granulare Berechtigungen und validierte Mandanten-Claims (Tenant Claims) erfordert, bevor ein einziges Byte JSON zurückgegeben wird.

<!-- Authentication Header -->
```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
X-Tenant-Id: 550e8400-e29b-41d4-a716-446655440000
```

## Interaktive OpenAPI-Portale

Wir generieren umfassende, tief annotierte Swagger (OpenAPI 3.0)-Dokumentation direkt aus dem C#-Quellcode zur Laufzeit. Entwickler können authentifizierte Payloads direkt in ihrem Browser interaktiv testen, sobald das System bootet.

- Automatisch generiert aus Controller-Attributen und XML-Dokumentation
- Try-it-out-Modus zum direkten Testen von Endpunkten
- JWT-Authentifizierungsunterstützung in der Swagger-UI
- Request/Response-Schema-Dokumentation mit Beispielen
- Gruppiert nach Controller für einfache Navigation
- Verfügbar unter /swagger im Entwicklungsmodus

---

## See Also

- [High-Volume Webhook-Dispatch](../../commercial-docs/16-integration)
- [API-Design & Architektur](../../commercial-docs/15-developer)

