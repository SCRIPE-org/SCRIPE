# Вебхуки

Независимый диспетчер вебхуков с безопасными подписями HMAC и автоматическими повторными попытками по экспоненциальному закону.

Асинхронная подсистема отправки вебхуков, проверяющая целостность данных с помощью HMAC-SHA256 с настраиваемыми политиками повторных попыток.

## Движок Отправки Вебхуков

Движок отправки вебхуков асинхронно обрабатывает события домена. Он действует как потребитель исходящих сообщений, который прослушивает события, сопоставляет их с подписками на вебхуки арендаторов и ставит их в очередь на доставку. Процесс полностью отделен от основного потока HTTP-запросов, что гарантирует, что медленные сторонние серверы не повлияют на производительность платформы.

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

## Структура и Формат Данных

Все уведомления вебхуков, отправляемые SCRIPE, представляют собой HTTP POST-запросы, содержащие стандартный конверт данных JSON. Конверт содержит метаданные о событии, а тело данных внутри 'data' содержит сериализованное состояние измененного ресурса.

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

## Автоматический Повтор и Задержка

Когда внешняя конечная точка вебхука возвращает статус, отличный от 2xx, или время ожидания истекает, движок отправки ставит его в очередь на повтор. Он использует стратегию экспоненциальной задержки, чтобы увеличивать время ожидания между последующими попытками, предотвращая перегрузку целевого сервера.

| Attempt # | Delay After Previous | Cumulative Wait |
| --- | --- | --- |
| 1 (initial) | 0 min | Immediate |
| 2 | 5 min | 5 min |
| 3 | 30 min | 35 min |
| 4 | 2 h | ~2 h 35 min |
| 5 | 8 h | ~11 h |
| 6 (final) | 24 h | ~35 h — marks Abandoned |

## Безопасность Подписи HMAC-SHA256

Для предотвращения атак подделки все запросы вебхуков включают заголовок X-Scripe-Signature. Этот заголовок содержит подпись HMAC-SHA256 необработанного тела запроса JSON, вычисленную с использованием секретного ключа вебхука. Получатели должны вычислить подпись полученного тела и сравнить ее с помощью вспомогательной функции сравнения за постоянное время.

> [!NOTE]
> Уведомление о безопасности: Всегда проверяйте подписи вебхуков перед обработкой данных, чтобы гарантировать подлинность и предотвратить несанкционированный доступ или подделку.

## API Управления Вебхуками

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/webhooks | List all registered webhooks for the tenant |
| POST | /api/webhooks | Register a new webhook endpoint |
| PUT | /api/webhooks/{id} | Update endpoint URL or event filter |
| DELETE | /api/webhooks/{id} | Remove a webhook registration |
| POST | /api/webhooks/{id}/test | Send a test ping to the endpoint |

---

## See Also

- [Мониторинг Безопасности](../../technical-docs/17-module-analytics)
- [Marketplace](../../technical-docs/20-module-marketplace)
- [События домена (Domain Events)](../../technical-docs/02-architecture)

