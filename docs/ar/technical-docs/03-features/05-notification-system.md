# نظام الإشعارات

التسليم اللحظي عبر SignalR مع تتبع عدد الإشعارات غير المقروءة.

## بنية الإشعارات

يتم دفع الإشعارات لحظياً عبر SignalR وحفظها في نفس الوقت في قاعدة البيانات.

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

يضم المستخدمين تلقائياً لفرقهم ويدفع العدد غير المقروء على الفور.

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

### نمط الانضمام التلقائي

- No client-side group management needed
- Notifications are targeted to specific users
- User can have multiple connections (tabs)  all receive the notification

## واجهة عميل الـ Hub

<!-- INotificationHubClient.cs -->
```csharp
public interface INotificationHubClient
{
    Task NotificationReceived(NotificationDto notification);
    Task UnreadCountUpdated(int count);
}
```

## طرق NotificationService

| Method | Purpose |
| --- | --- |
| SendAsync(userId, title, message) | Create + persist + push via SignalR |
| GetUnreadCountAsync(userId) | Count unread notifications |
| MarkAsReadAsync(notificationId) | Mark single notification as read |
| MarkAllAsReadAsync(userId) | Mark all notifications as read |
| GetPagedAsync(userId, page, size) | Paginated notification list |

## نقاط نهاية الإشعارات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/notifications` | [List notifications (paginated)] | JWT | -- |
| `GET` | `/api/notifications/unread-count` | [Get unread count] | JWT | -- |
| `PUT` | `/api/notifications/{id}/read` | [Mark as read] | JWT | -- |
| `PUT` | `/api/notifications/read-all` | [Mark all as read] | JWT | -- |
| `DELETE` | `/api/notifications/{id}` | [Delete notification] | JWT | -- |

---

## See Also

- [نظام البريد الإلكتروني](../../technical-docs/03-features)
- [نظام خطافات الويب (Webhook)](../../technical-docs/03-features)

