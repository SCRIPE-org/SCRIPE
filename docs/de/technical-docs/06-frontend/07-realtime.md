# Echtzeit (SignalR)

AuditHub, NotificationHub, React-Hooks und Gruppen-Scoping.

Echtzeit-Kommunikation für Benachrichtigungen und Audits.

## Echtzeit-Architektur

**Real-Time Communication Architecture**

```mermaid
graph LR
    backend(["ASP.NET Core"])
    signalr(["SignalR Hubs"])
    %% signalr: WebSocket + fallback
    provider(["SignalRProvider"])
    %% provider: React Context
    hooks{{"Custom Hooks"}}
    audit(["AuditHub"])
    notif(["NotificationHub"])
    backend --> signalr
    signalr --> audit
    signalr --> notif
    provider -->|"connects"| signalr
    hooks -->|"uses context"| provider
```

## SignalR Hubs

| Hub | Path | Purpose | Events |
| --- | --- | --- | --- |
| AuditHub | /hubs/audit | Real-time audit log streaming | AuditLogCreated |
| NotificationHub | /hubs/notification | Push notifications | NotificationReceived, UnreadCountChanged |

## SignalR Provider

<!-- SignalRProvider — Connection Management -->
<!-- highlight lines: 14, 15, 16, 26, 27 -->
```typescript
// Manages SignalR connections with automatic reconnection
/**
 * Exported function defining parameters and fields for signal r provider configurations.
 */
export function SignalRProvider({ children }: { children: ReactNode }) {
  const { token } = useAuthStore();
  const [auditConnection, setAuditConnection] = useState<HubConnection | null>(null);
  const [notifConnection, setNotifConnection] = useState<HubConnection | null>(null);

  useEffect(() => {
    if (!token) return;

    // Create connection with auto-reconnect
    const audit = new HubConnectionBuilder()
      .withUrl(`${API_URL}/hubs/audit`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    const notif = new HubConnectionBuilder()
      .withUrl(`${API_URL}/hubs/notification`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .build();

    audit.start().catch(console.error);
    notif.start().catch(console.error);

    setAuditConnection(audit);
    setNotifConnection(notif);

    return () => {
      audit.stop();
      notif.stop();
    };
  }, [token]);

  return (
    <SignalRContext.Provider value={{ auditConnection, notifConnection }}>
      {children}
    </SignalRContext.Provider>
  );
}
```

## React Hooks

#### Audit Stream

<!-- useAuditStream.ts -->
```typescript
export function useAuditStream(maxItems = 100) {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const { auditConnection } = useSignalR();

  useEffect(() => {
    if (!auditConnection) return;

    const handler = (log: AuditLogDto) => {
      setLogs(prev => [log, ...prev].slice(0, maxItems));
    };

    auditConnection.on("AuditLogCreated", handler);
    return () => auditConnection.off("AuditLogCreated", handler);
  }, [auditConnection, maxItems]);

  return { logs, clearLogs: () => setLogs([]) };
}
```

#### Notifications

<!-- useNotifications.ts -->
```typescript
export function useNotifications() {
  const [unreadCount, setUnreadCount] = useState(0);
  const { notifConnection } = useSignalR();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!notifConnection) return;

    notifConnection.on("NotificationReceived", (notif) => {
      // Invalidate notifications query to show new ones
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.info(notif.title);
    });

    notifConnection.on("UnreadCountChanged", (count: number) => {
      setUnreadCount(count);
    });

    return () => {
      notifConnection.off("NotificationReceived");
      notifConnection.off("UnreadCountChanged");
    };
  }, [notifConnection, queryClient]);

  return { unreadCount };
}
```

## Verbindungsstatus

| State | Description | Retry Timing |
| --- | --- | --- |
| Connected | Active WebSocket connection | — |
| Reconnecting | Lost connection, attempting reconnect | 0s → 2s → 5s → 10s → 30s |
| Disconnected | All retry attempts exhausted | Manual reconnect required |
| Connecting | Initial connection in progress | — |

> [!NOTE]
> SignalR Verbindungen sind strikt nach Mandanten isoliert.

---

## See Also

- [Audit & Compliance](../../technical-docs/04-security)
- [State Management](../../technical-docs/06-frontend)
- [Webhook-, E-Mail- & Benachrichtigungs-API](../../technical-docs/05-api-reference)

