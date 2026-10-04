# Tiempo Real (SignalR)

Hubs del Backend y hooks de React conectados persistentemente.

SCRIPE respira en el navegador: actualiza sin pedir autorización al usuario las grillas y campanillas de notificaciones.

## Arquitectura en Tiempo Real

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

## Hubs de SignalR

| Hub | Path | Purpose | Events |
| --- | --- | --- | --- |
| AuditHub | /hubs/audit | Real-time audit log streaming | AuditLogCreated |
| NotificationHub | /hubs/notification | Push notifications | NotificationReceived, UnreadCountChanged |

## Proveedor SignalR Global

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

## Hooks de React para SignalR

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

## Estados de Conexión (Reconexión automática)

| State | Description | Retry Timing |
| --- | --- | --- |
| Connected | Active WebSocket connection | — |
| Reconnecting | Lost connection, attempting reconnect | 0s → 2s → 5s → 10s → 30s |
| Disconnected | All retry attempts exhausted | Manual reconnect required |
| Connecting | Initial connection in progress | — |

> [!NOTE]
> La multiplexación del Hub separa los eventos a nivel de Servidor, por tanto la UI jamás recive alertas que pertenecen a inquilinos ajenos.

---

## See Also

- [Auditoría y Cumplimiento](../../technical-docs/22-security)
- [Gestión de Estado (Frontend)](../../technical-docs/24-frontend)
- [API de Comunicación Externa: Webhooks y Mensajería](../../technical-docs/25-api-reference)

