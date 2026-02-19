# Real-Time Capabilities

> WebSocket-powered features using SignalR hubs for instant notifications, audit streaming, and dashboard updates.

---

## SignalR Hub Architecture

```mermaid
graph TB
    subgraph "Backend Events"
        ADMIN_CREATE[Admin Created]
        ROLE_CHANGE[Role Changed]
        AUDIT_EVENT[Audit Logged]
        SECURITY_EVENT[Security Alert]
    end
    
    subgraph "SignalR Hubs"
        NH[NotificationHub<br/>/hubs/notifications]
        AH[AuditHub<br/>/hubs/audit]
        DH[DashboardHub<br/>/hubs/dashboard]
    end
    
    subgraph "Connected Clients"
        ADMIN1[Admin Browser 1]
        ADMIN2[Admin Browser 2]
        MONITOR[Security Monitor]
    end
    
    ADMIN_CREATE --> NH
    ROLE_CHANGE --> NH
    AUDIT_EVENT --> AH
    SECURITY_EVENT --> AH
    
    NH --> ADMIN1
    NH --> ADMIN2
    AH --> MONITOR
    DH --> ADMIN1
```

## Available Hubs

### NotificationHub (`/hubs/notifications`)

| Event | Trigger | Payload |
|-------|---------|---------|
| `NewNotification` | Any notification created | Title, body, type, action URL |
| `NotificationRead` | Notification marked as read | Notification ID |
| `UnreadCountChanged` | Read/new notification | Updated count |
| `BulkNotification` | System-wide announcement | Message, severity |

### AuditHub (`/hubs/audit`)

| Event | Trigger | Payload |
|-------|---------|---------|
| `AuditEntry` | Any API request logged | Full audit log entry |
| `SecurityAlert` | CSRF/replay violation | Alert type, IP, timestamp |
| `EntityChanged` | Domain entity modified | Entity type, before/after diff |

### DashboardHub (`/hubs/dashboard`)

| Event | Trigger | Payload |
|-------|---------|---------|
| `StatsUpdated` | Entity count changed | Updated KPI values |
| `ChartDataUpdated` | Periodic refresh | Chart data points |

---

## Tenant Isolation in WebSockets

WebSocket connections are **tenant-scoped**:

```csharp
// When admin connects, joined to tenant-specific group
await Groups.AddToGroupAsync(connectionId, $"tenant:{tenantId}");

// When broadcasting, sent only to tenant group
await Clients.Group($"tenant:{tenantId}").SendAsync("NewNotification", payload);
```

Admin in Tenant A will **never** receive notifications for Tenant B.

---

## Connection Management

| Feature | Implementation |
|---------|---------------|
| **Authentication** | JWT token validated on WebSocket handshake |
| **Reconnection** | Automatic with exponential backoff (client-side) |
| **Heartbeat** | 15-second keep-alive pings |
| **Fallback** | Long polling if WebSocket unavailable |
| **Compression** | WebSocket per-message compression enabled |

---

## Frontend Integration

```typescript
// Next.js client — connects on app mount
const connection = new signalR.HubConnectionBuilder()
  .withUrl("/hubs/notifications", {
    accessTokenFactory: () => getAccessToken()
  })
  .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
  .build();

connection.on("NewNotification", (notification) => {
  // Show toast, increment badge counter
  toast.info(notification.title);
  setUnreadCount(prev => prev + 1);
});
```
