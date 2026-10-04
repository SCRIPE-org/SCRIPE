# Webhooks

Gateway-unabhängiger Webhook-Verteiler mit sicheren HMAC-Signaturen und automatischen exponentiellen Wiederholungswarteschlangen.

Asynchrones Webhook-Ausführungssystem, das die Payload-Integrität über HMAC-SHA256-Header mit konfigurierbaren Wiederholungsrichtlinien überprüft.

## Webhook-Versand-Engine

Die Webhook-Versand-Engine verarbeitet Domänenereignisse asynchron. Sie fungiert als Outbox-Consumer, der auf Ereignisse lauscht, diese mit Webhook-Abonnements von Mandanten abgleicht und sie für die Zustellung einreiht. Der Prozess ist vollständig vom Haupt-HTTP-Anforderungsthread entkoppelt, wodurch sichergestellt wird, dass langsame Server von Drittanbietern die Plattformleistung nicht beeinträchtigen.

**Webhook Dispatch Flow**

```mermaid
graph TD
    n1["Domain Event Raised"]
    n2(["WebhookDispatcher (INotificationHandler)"])
    n3(["Lookup Active Tenant Webhooks (filtered by EventType)"])
    n4["HTTP POST to Endpoint URL"]
    n5(["Success (2xx)"])
    n6["Failure (non-2xx or timeout)"]
    n7{{"Queue to WebhookDeliveryAttempts"}}
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n4 -->|"2xx"| n5
    n4 -->|"non-2xx"| n6
    n6 --> n7
```

## Payload-Struktur und -Format

Alle von SCRIPE gesendeten Webhook-Benachrichtigungen sind HTTP-POST-Anforderungen, die einen standardmäßigen JSON-Payload-Umschlag enthalten. Der Umschlag enthält Metadaten über das Ereignis, und der Payload-Text innerhalb von 'data' enthält den serialisierten Zustand der geänderten Ressource.

<!-- Webhook Payload Envelope -->
```json
{
  "id": "evt_01HXZ8FQ2N4JMKRV9C3T6S7YBW",
  "type": "admin.created",
  "timestamp": "2026-06-28T14:30:00.000Z",
  "tenantId": "enc_a1b2c3d4e5",
  "data": {
    "id": "enc_f6g7h8i9j0",
    "email": "admin@company.com",
    "name": "Alice Johnson",
    "createdAt": "2026-06-28T14:30:00.000Z"
  }
}
```

<!-- Signature Verification (C# Receiving Server) -->
```csharp
// Verify the X-Scripe-Signature header on your webhook receiver
public static bool VerifySignature(
    string rawBody,
    string receivedSignature,
    string secretKey)
{
    using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secretKey));
    var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(rawBody));
    var computed = Convert.ToHexString(hash).ToLower();

    // Constant-time comparison — prevents timing attacks
    return CryptographicOperations.FixedTimeEquals(
        Encoding.UTF8.GetBytes(computed),
        Encoding.UTF8.GetBytes(receivedSignature));
}
```

## Automatische Wiederholung und Backoff

Wenn ein externer Webhook-Endpunkt einen Nicht-2xx-Statuscode zurückgibt oder eine Zeitüberschreitung auftritt, reiht die Versand-Engine ihn für eine Wiederholung ein. Sie verwendet eine exponentielle Backoff-Strategie, um zwischen aufeinanderfolgenden Versuchen länger zu warten und eine Überlastung des Zielservers zu verhindern.

| Attempt # | Delay After Previous | Cumulative Wait |
| --- | --- | --- |
| 1 (initial) | 0 min | Immediate |
| 2 | 5 min | 5 min |
| 3 | 30 min | 35 min |
| 4 | 2 h | ~2 h 35 min |
| 5 | 8 h | ~11 h |
| 6 (final) | 24 h | ~35 h — marks Abandoned |

## HMAC-SHA256-Signatursicherheit

Um Spoofing-Angriffe zu verhindern, enthalten alle Webhook-Anforderungen einen X-Scripe-Signature-Header. Dieser Header enthält die HMAC-SHA256-Signatur des rohen JSON-Anforderungstexts, die unter Verwendung des geheimen Webhook-Schlüssels berechnet wurde. Empfänger müssen die Signatur des empfangenen Texts berechnen und diese mithilfe eines Hilfsprogramms für zeitkonstante Vergleiche vergleichen.

> [!NOTE]
> Sicherheitshinweis: Überprüfen Sie Webhook-Signaturen immer vor der Verarbeitung von Payloads, um die Authentizität zu garantieren und unbefugten Zugriff oder Spoofing zu verhindern.

## Webhook-Verwaltungs-APIs

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/webhooks | List all registered webhooks for the tenant |
| POST | /api/webhooks | Register a new webhook endpoint |
| PUT | /api/webhooks/{id} | Update endpoint URL or event filter |
| DELETE | /api/webhooks/{id} | Remove a webhook registration |
| POST | /api/webhooks/{id}/test | Send a test ping to the endpoint |

---

## See Also

- [Sicherheitsüberwachung](../../technical-docs/17-module-analytics)
- [Marktplatz](../../technical-docs/20-module-marketplace)
- [Domain Events](../../technical-docs/02-architecture)

