# Webhooks

Distributeur de webhooks indépendant doté de signatures HMAC et de files de retentatives exponentielles.

Sous-système d'exécution asynchrone des webhooks sortants vérifiant l'intégrité via HMAC-SHA256 avec politiques de backoff configurables.

## Moteur d'Envoi de Webhooks

Le moteur d'envoi de webhooks traite les événements de domaine de manière asynchrone. Il agit comme un consommateur de boîte d'envoi qui écoute les événements, les fait correspondre aux abonnements de webhooks des locataires et les met en file d'attente pour livraison. Le processus est entièrement découplé du thread de requête HTTP principal, garantissant que les serveurs tiers lents n'affectent pas les performances de la plateforme.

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

## Structure et Format du Payload

Toutes les notifications de webhooks envoyées par SCRIPE sont des requêtes HTTP POST contenant une enveloppe de payload JSON standard. L'enveloppe contient des métadonnées sur l'événement, et le corps du payload à l'intérieur de 'data' contient l'état sérialisé de la ressource modifiée.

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

## Tentative Automatique et Backoff

Lorsqu'un point de terminaison de webhook externe renvoie un code d'état autre que 2xx ou expire, le moteur d'envoi le met en file d'attente pour une nouvelle tentative. Il utilise une stratégie de backoff exponentiel pour attendre plus longtemps entre les tentatives suivantes, évitant ainsi de surcharger le serveur cible.

| Attempt # | Delay After Previous | Cumulative Wait |
| --- | --- | --- |
| 1 (initial) | 0 min | Immediate |
| 2 | 5 min | 5 min |
| 3 | 30 min | 35 min |
| 4 | 2 h | ~2 h 35 min |
| 5 | 8 h | ~11 h |
| 6 (final) | 24 h | ~35 h — marks Abandoned |

## Sécurité de Signature HMAC-SHA256

Pour empêcher les attaques d'usurpation d'identité, toutes les requêtes de webhooks incluent un en-tête X-Scripe-Signature. Cet en-tête contient la signature HMAC-SHA256 du corps brut de la requête JSON, calculée à l'aide de la clé secrète du webhook. Les récepteurs doivent calculer la signature du corps reçu et la comparer à l'aide d'un assistant de comparaison en temps constant.

> [!NOTE]
> Avis de sécurité : Vérifiez toujours les signatures de webhook avant de traiter les payloads pour garantir l'authenticité et empêcher tout accès non autorisé ou usurpation d'identité.

## APIs de Gestion de Webhooks

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/webhooks | List all registered webhooks for the tenant |
| POST | /api/webhooks | Register a new webhook endpoint |
| PUT | /api/webhooks/{id} | Update endpoint URL or event filter |
| DELETE | /api/webhooks/{id} | Remove a webhook registration |
| POST | /api/webhooks/{id}/test | Send a test ping to the endpoint |

---

## See Also

- [Surveillance de la Sécurité](../../technical-docs/17-module-analytics)
- [Marketplace](../../technical-docs/20-module-marketplace)
- [Événements de Domaine (Domain Events)](../../technical-docs/02-architecture)

