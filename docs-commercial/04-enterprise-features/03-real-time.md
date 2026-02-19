# Real-Time Features

## WebSocket-Powered Communication

NEXORA uses SignalR (WebSocket) for real-time features across the platform.

## Available Real-Time Features

### 1. Notifications
- Push notifications to specific users instantly
- Automatic unread count badge updates
- Multi-tab support — all open tabs receive updates
- No polling required — zero wasted bandwidth

### 2. Audit Stream
- Live audit event streaming to security dashboards
- Filter by tenant, user, action type
- Immediate visibility into platform operations

### 3. Dashboard Updates
- Live KPI and statistics updates
- No manual refresh required

## How It Works

When a user connects to the NEXORA frontend:
1. WebSocket connection established automatically
2. User joins their personal notification channel
3. Admin joins their tenant's audit channel (if authorized)
4. All updates pushed in real-time

## Reliability

- **Automatic reconnection** — If connection drops, client reconnects
- **Message ordering** — Events delivered in sequence
- **Fallback** — Long-polling fallback if WebSocket unavailable
