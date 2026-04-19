---
title: "Notification System"
description: "Real-time notification delivery via SignalR with auto-join groups, unread count tracking, and paginated history."
category: "features"
order: 5
last_updated: "2026-02-20"
lang: "en"
slug: "features/notification-system"
health_score: 70
health_grade: "Good"
---

# Notification System

Real-time notification delivery via SignalR with auto-join groups, unread count tracking, and paginated history.

## Notification Architecture

The Notification System uses SignalR for real-time push delivery. When a backend service calls NotificationService, the notification is persisted to the database and simultaneously pushed to the user's browser via the NotificationHub.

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

The NotificationHub is a strongly-typed SignalR hub that auto-joins users to their personal group (user_{userId}) on connection. It also pushes the initial unread count immediately.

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

### Auto-Join Pattern

- No client-side group management needed
- Notifications are targeted to specific users
- User can have multiple connections (tabs)  all receive the notification

## Hub Client Interface

<!-- INotificationHubClient.cs -->
```csharp
public interface INotificationHubClient
{
    Task NotificationReceived(NotificationDto notification);
    Task UnreadCountUpdated(int count);
}
```

## NotificationService Methods

| Method | Purpose |
| --- | --- |
| SendAsync(userId, title, message) | Create + persist + push via SignalR |
| GetUnreadCountAsync(userId) | Count unread notifications |
| MarkAsReadAsync(notificationId) | Mark single notification as read |
| MarkAllAsReadAsync(userId) | Mark all notifications as read |
| GetPagedAsync(userId, page, size) | Paginated notification list |

## Notification API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/notifications` | [List notifications (paginated)] | JWT | — |
| `GET` | `/api/notifications/unread-count` | [Get unread count] | JWT | — |
| `PUT` | `/api/notifications/{id}/read` | [Mark as read] | JWT | — |
| `PUT` | `/api/notifications/read-all` | [Mark all as read] | JWT | — |
| `DELETE` | `/api/notifications/{id}` | [Delete notification] | JWT | — |

---

## See Also

- [Email System](../../technical-docs/03-features)
- [Webhook System](../../technical-docs/03-features)

