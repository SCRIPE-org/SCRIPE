# Editionen & Pläne

Definieren, verwalten und versionieren Sie Ihre SaaS-Produktpläne mit der leistungsstarken Editions-Engine von SCRIPE.

Editionen sind die Bausteine Ihrer SaaS-Preisstrategie. Jede Edition bündelt eine spezifische Gruppe von Funktionswerten (boolesche Schalter, numerische Limits, String-Konfigurationen) in einen benannten Plan, der Mandanten über Abonnements zugewiesen werden kann.

## Was sind Editionen?

Eine Edition ist ein benannter Plan (z. B. 'Basic', 'Pro', 'Enterprise'), der eine bestimmte Kombination von Funktionswerten definiert. Wenn ein Mandant eine Edition abonniert, erhält er automatisch Zugriff auf genau die Funktionen, die diese Edition definiert — nicht mehr und nicht weniger.

<!-- Edition Example: Pro Plan -->
```json
{
  "name": "Pro",
  "scope": "System",
  "isDefault": false,
  "overflowEditionId": "enterprise-id",
  "features": [
    { "feature": "MaxUsers",     "value": "50" },
    { "feature": "ApiAccess",    "value": "true" },
    { "feature": "StorageGB",    "value": "100" },
    { "feature": "CustomDomain", "value": "true" },
    { "feature": "Priority",     "value": "Standard" }
  ]
}
```

## System- vs. Retail-Editionen

| Bereich | Erstellt von | Anwendungsfall |
| --- | --- | --- |
| System | Plattformbesitzer (Root-Mandant) | Globale Pläne, die allen Mandanten zur Verfügung stehen (Basic, Pro, Enterprise) |
| Retail | Reseller-Mandanten | Benutzerdefinierte Pläne für Unter-Mandanten (White-Label-Reselling) |

## Überlaufrichtlinien (Overflow Policies)

Wenn ein Mandant die Limits seiner Edition überschreitet, bestimmt die Überlaufrichtlinie das Verhalten. Dies schafft natürliche Upsell-Pfade, ohne die Benutzererfahrung zu beeinträchtigen.

### arrow-up Upgrade vorschlagen

Wenn Limits erreicht sind, gibt das System einen Upgrade-Vorschlag zurück, der auf die Überlauf-Edition verweist — und schafft so einen nahtlosen Upsell-Pfad.

### alert-triangle Harte Blockade (Hard Block)

Limit strikt durchsetzen. Befehle werden mit einer klaren Fehlermeldung abgelehnt, die anzeigt, dass die Funktion für den aktuellen Plan ausgelastet ist.

## Versionierung & Rollouts

Editionsversionen ermöglichen es Ihnen, Planfunktionen zu ändern, ohne bestehende Abonnenten zu stören. Erstellen Sie eine neue Version mit aktualisierten Funktionswerten und wählen Sie dann Ihre Rollout-Strategie.

| Strategie | Verhalten | Am besten für |
| --- | --- | --- |
| Sofortig | Alle abonnierten Mandanten werden sofort aktualisiert | Fehlerbehebungen, Sicherheitspatches |
| Canary | Prozentbasierter, schrittweiser Rollout | Funktionsexperimente, Risikominderung |
| Geplant | Bereitstellung zu einem bestimmten Datum/Uhrzeit | Abgestimmte Produkteinführungen, Abrechnungszyklen |

## API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/editions` | [List all editions] | Required | `Editions.View` |
| `POST` | `/api/editions` | [Create new edition] | Required | `Editions.Create` |
| `PUT` | `/api/editions/{id}` | [Update edition] | Required | `Editions.Update` |
| `DELETE` | `/api/editions/{id}` | [Delete edition] | Required | `Editions.Delete` |
| `POST` | `/api/editions/{id}/features` | [Set edition features] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions` | [Create edition version] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions/{vId}/apply` | [Apply version (rollout)] | Required | `Editions.Update` |

> [!TIP]
> Editionen werden niemals aus der Datenbank gelöscht — sie werden weich gelöscht (soft-deleted), um den Abonnementverlauf und die Audit-Trails zu erhalten. Aktive Abonnements verhindern das Löschen von Editionen vollständig.

---

## See Also

- [Berechtigungsübersicht](../../commercial-docs/19-modules/entitlements)
- [Abonnementverwaltung](../../commercial-docs/19-modules/entitlements)
- [Kommerzielle Lizenzierung & ROI](../../commercial-docs/17-pricing)

