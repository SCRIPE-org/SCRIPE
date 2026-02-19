# Notification System

> **Source**: `NotificationService.cs` (8KB), `NotificationHub.cs` (84 lines), `NotificationsController.cs` (7KB)
> **Depth**: SignalR hub, auto-join groups, unread count broadcast.

---

## Architecture

```mermaid
sequenceDiagram
    participant Backend as Backend Service
    participant NotifSvc as NotificationService
    participant DB as Database
    participant Hub as NotificationHub
    participant Client as Browser (SignalR)
    
    Backend->>NotifSvc: SendNotification(userId, message)
    NotifSvc->>DB: Save Notification entity
    NotifSvc->>Hub: SendAsync("NotificationReceived", notification)
    Hub->>Client: Real-time push to user_{userId} group
    NotifSvc->>Hub: SendAsync("UnreadCountUpdated", count)
    Hub->>Client: Updated badge count
```

## NotificationHub (84 lines)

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

### Auto-Join Pattern
When a user connects via WebSocket, they're automatically added to `user_{userId}` group. This means:
- No client-side group management needed
- Notifications are targeted to specific users
- User can have multiple connections (tabs) — all receive the notification

## INotificationHubClient

```csharp
public interface INotificationHubClient
{
    Task NotificationReceived(NotificationDto notification);
    Task UnreadCountUpdated(int count);
}
```

## NotificationService (8KB)

| Method | Purpose |
|--------|---------|
| `SendAsync(userId, title, message)` | Create + persist + push |
| `GetUnreadCountAsync(userId)` | Count unread notifications |
| `MarkAsReadAsync(notificationId)` | Mark single as read |
| `MarkAllAsReadAsync(userId)` | Mark all as read |
| `GetPagedAsync(userId, page, size)` | Paginated notification list |

## Controller Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/notifications` | GET | List notifications (paginated) |
| `/api/notifications/unread-count` | GET | Get unread count |
| `/api/notifications/{id}/read` | PUT | Mark as read |
| `/api/notifications/read-all` | PUT | Mark all as read |
| `/api/notifications/{id}` | DELETE | Delete notification |
