# Sistema de Notificaciones

Entrega de notificaciones en tiempo real vía SignalR con unión automática a grupos y recuento de no leídos.

## Arquitectura de Notificaciones

Persistencia en la base de datos simultánea con el envío (push) instantáneo al navegador del usuario a través del NotificationHub.

**Notification Flow**

```mermaid
graph TD
    backend["Backend Service"]
    svc(["NotificationService"])
    db(["Database"])
    hub(["NotificationHub"])
    client{{"Browser (SignalR)"}}
    backend -->|"SendNotification(userId, message)"| svc
    svc -->|"Save Notification entity"| db
    svc -->|"SendAsync()"| hub
    hub -->|"Real-time push to user_{userId} group"| client
```

## NotificationHub

Hub fuertemente tipado de SignalR que agrupa a los usuarios en su espacio personal y actualiza los recuentos al instante.

<!-- NotificationHub.cs -->
```csharp
public class NotificationHub : Hub<INotificationHubClient>
{
    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId != null)
        {
            // Auto-join user-specific group
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
            
            // Push initial unread count
            var count = await _notificationService.GetUnreadCountAsync(Guid.Parse(userId));
            await Clients.Caller.UnreadCountUpdated(count);
        }
    }
}
```

### Patrón de Unión Automática (Auto-Join)

- No client-side group management needed
- Notifications are targeted to specific users
- User can have multiple connections (tabs)  all receive the notification

## Interfaz del Cliente del Hub

<!-- INotificationHubClient.cs -->
```csharp
public interface INotificationHubClient
{
    Task NotificationReceived(NotificationDto notification);
    Task UnreadCountUpdated(int count);
}
```

## Métodos del NotificationService

| Method | Purpose |
| --- | --- |
| SendAsync(userId, title, message) | Create + persist + push via SignalR |
| GetUnreadCountAsync(userId) | Count unread notifications |
| MarkAsReadAsync(notificationId) | Mark single notification as read |
| MarkAllAsReadAsync(userId) | Mark all notifications as read |
| GetPagedAsync(userId, page, size) | Paginated notification list |

## Endpoints de Notificaciones

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/notifications` | [List notifications (paginated)] | JWT | -- |
| `GET` | `/api/notifications/unread-count` | [Get unread count] | JWT | -- |
| `PUT` | `/api/notifications/{id}/read` | [Mark as read] | JWT | -- |
| `PUT` | `/api/notifications/read-all` | [Mark all as read] | JWT | -- |
| `DELETE` | `/api/notifications/{id}` | [Delete notification] | JWT | -- |

---

## See Also

- [Sistema de Correo Electrónico](../../technical-docs/03-features)
- [Sistema de Webhooks](../../technical-docs/03-features)

