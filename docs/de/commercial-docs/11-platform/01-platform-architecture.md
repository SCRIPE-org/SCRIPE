# Plattform-Architektur

Erkunden Sie die strukturelle Perfektion von SCRIPEs Clean Architecture, AstraFlow mediator-Pipelines und undurchdringlichen Modulgrenzen, entwickelt für massive Enterprise-Skalierung.

Erleben Sie die Konvergenz von massiver horizontaler Skalierbarkeit und makelloser Code-Organisation. Die Architektur von SCRIPE ist ein akribisch konstruiertes Fundament, das gebaut wurde, um Jahrzehnten der Unternehmensentwicklung standzuhalten.

## Der evolutionäre modulare Monolith

Beginnen Sie mit radikaler operativer Einfachheit und entwickeln Sie sich dynamisch zu tiefgreifender Microservice-Komplexität, ohne jemals Ihr Kernfundament neu zu schreiben. Die absolute Modulisolierung von SCRIPE garantiert Null Reibung, wenn Sie von einem schnellen MVP zu einer universell verteilten Armada skalieren.

<!-- SCRIPE Architecture Layers -->
```text
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                       │
│  Next.js 16 App Router · React · TanStack Query · Zustand  │
├─────────────────────────────────────────────────────────────┤
│                     API Gateway Layer                        │
│  18 REST Controllers · 400+ Endpoints · Swagger/OpenAPI    │
├─────────────────────────────────────────────────────────────┤
│                     Application Layer                        │
│  AstraFlow mediator commands/queries · FluentValidation · explicit DTO mapping  │
├─────────────────────────────────────────────────────────────┤
│                       Domain Layer                          │
│  Entities · Value Objects · Domain Events · Specifications  │
├─────────────────────────────────────────────────────────────┤
│                    Infrastructure Layer                      │
│  EF Core · Redis · SignalR · Hangfire · Blob Storage       │
├─────────────────────────────────────────────────────────────┤
│                      Database Layer                         │
│  SQL Server │ PostgreSQL │ Oracle │ SQLite                  │
└─────────────────────────────────────────────────────────────┘
```

## Kompromisslose Clean Architecture

Ihre proprietäre Geschäftslogik sitzt im geschützten Kern. Durch die mathematische Isolierung der Domain von Infrastruktur- und HTTP-Transportschichten garantieren wir, dass Ihr Kern-IP perfekt lesbar, technologisch agnostisch und mühelos testbar bleibt.

**Abhängigkeitsfluss der Clean Architecture**

```mermaid
graph LR
    pres(["Presentation"])
    app(["Application"])
    domain(["Domain"])
    infra{{"Infrastructure"}}
    pres -->|"hängt ab von"| app
    app -->|"hängt ab von"| domain
    infra -->|"implementiert"| domain
```

## Undurchdringliche Modulgrenzen

Modulübergreifende Namespace-Verschmutzung ist physisch unmöglich. SCRIPE erzwingt eine definitive Modultrennung über striktes Tooling und automatisierte CI-Validierung, um sicherzustellen, dass massive Entwicklungsteams mit völliger Autonomie und ohne Merge-Kollisionen agieren.

| Grenz-Regel | Durchsetzung | Vorteil |
| --- | --- | --- |
| Keine modulübergreifenden Imports | TypeScript-Pfade + CI-Check | Echte Modul-Isolierung |
| Shared Code nur in @core/ | Import-Beschränkungen | Klarer Abhängigkeitsgraph |
| Modulübergreifend via URL/IDs | Routen-basierte Navigation | Null Kopplung (Zero coupling) |
| Jedes Modul hat eigene DI | Separater Container pro Modul | Unabhängiger Lebenszyklus |
| Domain Events für Modulübergreifend | Event Bus Pattern | Asynchrone Entkopplung |

## Praxiserprobte CQRS-Event-Pipelines

Zerstören Sie Datenbank-Deadlocks durch die definitive Aufteilung von Lese- und Schreibverantwortlichkeiten. Die AstraFlow mediator request-Pipeline agiert als zentrales Hochgeschwindigkeits-Nervensystem, das jede atomare Aktion vor der Ausführung aggressiv abfängt, validiert, authentifiziert und kryptographisch protokolliert.

**Request-Pipeline**

```mermaid
graph LR
    req["HTTP-Request"]
    val(["Validierung"])
    cache(["Cache-Prüfung"])
    audit{{"Audit-Logging"}}
    auth["Autorisierung"]
    handler(["Handler-Logik"])
    resp["Response"]
    req --> val
    val --> cache
    cache --> audit
    audit --> auth
    auth --> handler
    handler --> resp
```

## Reibungslose Deployment-Topologien

| Monolithische Dominanz | Gateway-Agilität | Microservice-Überlegenheit |
| --- | --- | --- |
| ✅ Einzige deploybare Einheit |  API Gateway + Backend-Services | ✅ Jedes Modul als separater Service |
| ✅ Am einfachsten zu betreiben |  Skalierung auf Modulebene | ✅ Unabhängige Deployment-Zyklen |
| ✅ Am besten für Teams < 10 Devs |  Team-Autonomie pro Modul | ✅ Maximale horizontale Skalierung |
| ✅ Niedrigste Infrastrukturkosten |  Moderate Infrastrukturkosten | ✅ Volle Team-Unabhängigkeit |
| ✅ Ideal für MVP/Startup-Phase |  Ideal für wachsende Organisationen | ✅ Ideal für Enterprise-Skalierung |

---

## See Also

- [Der Enterprise Technologie-Stack](../../commercial-docs/11-platform)
- [Deployment-Architekturen](../../commercial-docs/11-platform)

