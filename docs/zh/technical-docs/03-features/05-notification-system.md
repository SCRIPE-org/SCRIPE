# 通知系统

基于 SignalR 的实时通知推送，具备自动加入分组、未读数量跟踪和分页历史记录。

## 通知架构

通知系统持久化数据的同时，通过 NotificationHub 推送到用户浏览器。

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

在用户连接时自动将其加入个人组 (user_{userId})，并立即推送未读数量。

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

### 自动加入 (Auto-Join) 模式

- No client-side group management needed
- Notifications are targeted to specific users
- User can have multiple connections (tabs)  all receive the notification

## Hub 客户端接口

<!-- INotificationHubClient.cs -->
```csharp
public interface INotificationHubClient
{
    Task NotificationReceived(NotificationDto notification);
    Task UnreadCountUpdated(int count);
}
```

## NotificationService 方法

| Method | Purpose |
| --- | --- |
| SendAsync(userId, title, message) | Create + persist + push via SignalR |
| GetUnreadCountAsync(userId) | Count unread notifications |
| MarkAsReadAsync(notificationId) | Mark single notification as read |
| MarkAllAsReadAsync(userId) | Mark all notifications as read |
| GetPagedAsync(userId, page, size) | Paginated notification list |

## 通知 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/notifications` | [List notifications (paginated)] | JWT | -- |
| `GET` | `/api/notifications/unread-count` | [Get unread count] | JWT | -- |
| `PUT` | `/api/notifications/{id}/read` | [Mark as read] | JWT | -- |
| `PUT` | `/api/notifications/read-all` | [Mark all as read] | JWT | -- |
| `DELETE` | `/api/notifications/{id}` | [Delete notification] | JWT | -- |

---

## See Also

- [邮件系统](../../technical-docs/03-features)
- [Webhook 系统](../../technical-docs/03-features)

