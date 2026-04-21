# Echtzeit-Reaktivität

Modernste WebSockets-Integration, die Live-Dashboards im Sub-Sekunden-Bereich, systemweites Broadcasting und kollaboratives Presence-Tracking ermöglicht.

Moderne Unternehmensanwendungen müssen lebendig sein. NEXORA integriert out-of-the-box eine hochoptimierte, verteilte SignalR WebSocket-Backplane und liefert Echtzeit-, bidirektionale Kommunikation an Millionen gleichzeitiger Clients.

## Verteilte WebSocket Backplane

Sie betreiben mehrere API-Nodes? Kein Problem. Unsere vorkonfigurierte Redis-Backplane synchronisiert WebSocket-Nachrichten transparent über Ihren gesamten Kubernetes-Cluster und stellt sicher, dass ein mit Node A verbundener Benutzer eine von Node B generierte Nachricht erhält.

<!-- SignalR Real-Time Architecture -->
```text
┌──────────────────────────────────────────────────────┐
│                  SignalR Hub Layer                    │
│                                                      │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │Notification│ │   Audit    │ │  Dashboard │      │
│  │    Hub     │ │    Hub     │ │    Hub     │      │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘      │
│        │              │              │               │
│        └──────────────┼──────────────┘               │
│                       │                              │
│  ┌────────────────────▼──────────────────────┐      │
│  │       Tenant-Scoped Group Management      │      │
│  │  Users auto-join tenant group on connect  │      │
│  └───────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────┘
           │              │              │
     ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐
     │  Browser  │ │  Mobile   │ │  Desktop  │
     │  Client   │ │  Client   │ │  Client   │
     └───────────┘ └───────────┘ └───────────┘
```

## Verzögerungsfreie globale Benachrichtigungen

Der einheitliche Benachrichtigungs-Hub der Plattform kann transaktionale Alarme, Genehmigungsanfragen und Systemwarnungen sofort direkt in die React-UI pushen, ohne dass der Server gepollt wird, was die Datenbanklast und den Batterieverbrauch auf mobilen Clients drastisch reduziert.

| Feature | Description |
| --- | --- |
| Push notifications | Instant delivery via WebSocket — no polling required |
| Tenant isolation | Users only receive notifications for their tenant |
| Mark read/unread | Individual or bulk mark operations |
| Notification bell UI | Real-time count badge with dropdown |
| Offline queue | Missed notifications delivered on reconnect |
| Type-based channels | Subscribe to specific notification categories |

## Live-Dashboards im Sub-Sekunden-Bereich

Zwingen Sie Ihre Benutzer nicht länger, die Seite zu aktualisieren. Operative Dashboards werden in exakt der Millisekunde neu gerendert, in der sich zugrunde liegende Datenbankmetriken ändern, was einen massiven Wettbewerbsvorteil für Dispatch-, Trading- und Monitoring-Anwendungen bietet.

### bar-chart Dynamisches Telemetrie-Rendering

Diagrammdatenpunkte animieren sich in dem Moment auf dem Bildschirm, in dem ein Backend-Ereignis veröffentlicht wird.

### zap Echtzeit forensisches Streaming

Streamen Sie kritische Sicherheits- und Audit-Protokolle direkt an Administrator-Dashboards, während sie global auftreten.

### users User Presence & Sperrung

Geben Sie visuell an, wenn ein Kollege eine bestimmte Entität aktiv bearbeitet, um logische Überschreibungen zu verhindern.

### shield Sofortiges Threat-Broadcasting

Senden Sie kritische Änderungen des Sicherheitsprotokolls, die sofortige Reauthentifizierungen der Clients erzwingen.

## Redis-gestützte globale Skalierung

| Feature | Single Server | Redis Backplane | Azure SignalR |
| --- | --- | --- | --- |
| Concurrent connections | ~5,000 | ~50,000+ | ~100,000+ |
| Multi-server support | No | Yes | Yes |
| Sticky sessions needed | No | No | No |
| Infrastructure cost | Included | Redis server | Pay-per-unit |
| Best for | Small teams | Growing orgs | Enterprise scale |

---

## See Also

- [Audit- & Compliance-Engine](../../commercial-docs/12-enterprise)
- [Globale Enterprise i18n](../../commercial-docs/12-enterprise)

