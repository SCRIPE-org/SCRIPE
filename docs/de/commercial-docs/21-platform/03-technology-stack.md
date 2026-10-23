# Der Enterprise Technologie-Stack

Eine vollständig transparente Aufschlüsselung der genauen Frameworks, Bibliotheken und Open-Source-Pakete, die die SCRIPE-Core-Engine betreiben.

Wir erfinden das Rad nicht neu. SCRIPE fungiert als ultimativer architektonischer Klebstoff und integriert die absolut klassenbesten, praxiserprobten modernen Frameworks (.NET 10, Next.js 15, React 19) nahtlos in eine einzige, kohärente Enterprise-Vision.

## Die Backend-Architektur-Matrix

| Technologie | Version | Zweck | Warum gewählt |
| --- | --- | --- | --- |
| .NET | 10 (LTS) | Runtime & Framework | Enterprise-Grade, plattformübergreifend, hohe Leistung |
| ASP.NET Core | 10 | Web API Framework | Praxiserprobt, OpenAPI Support, Middleware Pipeline |
| EF Core | 10 | ORM & Datenzugriff | Multi-Provider Support, Migrationen, LINQ-Abfragen |
| SCRIPE mediator | 12+ | CQRS Mediator | Saubere Handler-Trennung, Pipeline Behaviors |
| FluentValidation | 11+ | Request-Validierung | Stark typisiert, testbare Validierungsregeln |
| SignalR | 10 | Echtzeit WebSockets | Auto-Reconnect, Hub-per-Feature, Group Management |
| Hangfire | 1.8+ | Verarbeitung von Background Jobs | Dashboard, Retry, geplante Jobs, Persistenz |
| Scriban | 5+ | Template Engine | Liquid-kompatibel, schnell, isolierte Ausführung (Sandboxed) |
| Serilog | 4+ | Strukturiertes Logging | Mehrere Sinks, Context Enrichment, Log-Level |
| Polly | 8+ | Resilience Patterns | Circuit Breaker, Retry, Timeout, Bulkhead |

## Die Frontend-Architektur-Matrix

| Technologie | Version | Zweck | Warum gewählt |
| --- | --- | --- | --- |
| Next.js | 16 (App Router) | React Framework | SSR, dateibasiertes Routing, Middleware, Streaming |
| React | 19 | UI-Bibliothek | Server Components, Concurrent Features, Hooks |
| TypeScript | 5.8+ | Typensicherheit | Fehlererkennung zur Kompilierzeit, bessere DX |
| TanStack Query | v5 | Server State Management | Auto-Caching, Background Refetch, Optimistic Updates |
| Zustand | 5+ | Client State Management | Minimaler Boilerplate, keine Provider, Persist Middleware |
| React Hook Form | 7+ | Formularmanagement | Unkontrollierte Komponenten, Zod-Integration |
| Zod | 3+ | Schema-Validierung | TypeScript-first, Domain Entity Schemata |
| Recharts | 2+ | Charts & Visualisierung | React-native, kompostierbar, responsiv |
| Framer Motion | 11+ | Animationen | Deklarativ, Gesten-Support, Layout-Animationen |

## DevOps & Deployment Infrastruktur

| Technologie | Zweck | Unterstützte Alternativen |
| --- | --- | --- |
| SQL Server | Primäre Datenbank | PostgreSQL, Oracle, SQLite |
| Redis | Verteiltes Caching | In-Memory Cache Fallback |
| Azure Blob Storage | Dateispeicherung | AWS S3, MinIO, Lokale Festplatte |
| Docker | Containerisierung | Direktes Deployment, IIS |
| Nginx / IIS | Reverse Proxy | Traefik, Caddy |
| GitHub Actions | CI/CD Pipeline | Azure DevOps, Jenkins |

## Multi-Datenbank-Strategie

Betreiben Sie einheitliche Einzeldatenbank-Topologien für schnelle Entwicklung oder partitionierte Pro-Modul-Datenbanken im Enterprise-Produktionsbetrieb.

| Datenbank-Engine | ORM / Treiber | Bereitstellungsmodell |
| --- | --- | --- |
| PostgreSQL 15+ | Npgsql EntityFrameworkCore | Hauptempfehlung: Mandantenschema oder Datenbank-pro-Mandant |
| Microsoft SQL Server 2022+ | Microsoft EntityFrameworkCore SqlServer | Enterprise-Cluster: Always On Availability Groups mit TDE |
| SQLite 3 | Microsoft EntityFrameworkCore Sqlite | Lokale Entwicklerarbeitsplätze und automatisierte Integrationstests |

## Striktes Dependency Locking

| Laufzeit | Mindestversion | Empfohlen |
| --- | --- | --- |
| .NET SDK | 10.0 | 10.0+ (aktuellste LTS) |
| Node.js | 20.x LTS | 22.x LTS |
| npm | 10+ | 10+ (gebündelt mit Node) |
| Docker | 24+ | Neueste stabile Version |
| SQL Server | 2019+ | 2022 |
| PostgreSQL | 14+ | 16+ |
| Oracle | 19c+ | 21c+ |
| Redis | 7+ | 7.2+ |

> [!TIP]
> Architektur-Hinweis: SCRIPE vermeidet bewusst hochaktuelle Alpha-Frameworks. Jede gewählte Technologie hat eine massive Enterprise-Unterstützung, die den Support für die nächsten 15 Jahre sicherstellt.

---

## See Also

- [Plattform-Architektur](../../commercial-docs/21-platform)
- [Infrastruktur- & Systemvoraussetzungen](../../commercial-docs/21-platform)

