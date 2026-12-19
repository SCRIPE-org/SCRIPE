# Infrastruktur- & Systemvoraussetzungen

Hardware-Basisprofile, erforderliche Software-Toolchains und exakte Netzwerkkonfigurationen, die benötigt werden, um SCRIPE in verschiedenen Deployment-Maßstäben zu hosten.

SCRIPE ist darauf ausgelegt, außerordentlich ressourceneffizient zu sein. Während es dynamisch skaliert, um massive Cloud-Cluster zu bedienen, kann es problemlos auf einem Standard-Entwickler-Laptop booten und die gesamte Test-Suite ausführen.

## Lokale Entwicklungs-Workstations

| Komponente | Minimum | Empfohlen |
| --- | --- | --- |
| CPU | 4-Core (Intel i5 / AMD Ryzen 5) | 8-Core (Intel i7+ / AMD Ryzen 7+) |
| RAM | 8 GB | 16 GB+ |
| Disk | 20 GB frei (SSD) | 50 GB frei (NVMe SSD) |
| OS | Windows 10/11, macOS 13+, Ubuntu 22.04+ | Windows 11, macOS 14+ |
| .NET SDK | 10.0+ | Neueste 10.x |
| Node.js | 20 LTS | 22 LTS |
| Docker | 24+ (optional) | Neueste stabile Version |
| IDE | VS Code + Extensions | Rider / VS 2022 + VS Code |

## Produktions-Monolith-Server

| Komponente | Minimum | Empfohlen (100+ User) |
| --- | --- | --- |
| CPU | 2 vCPUs | 4+ vCPUs |
| RAM | 4 GB | 8-16 GB |
| Disk | 40 GB SSD | 100 GB SSD |
| Datenbank | Selber Server (klein) | Dedizierter DB-Server |
| Netzwerk | 100 Mbps | 1 Gbps |
| OS | Windows Server 2022 / Ubuntu 22.04 | Gleich |
| SSL Zertifikat | Erforderlich (Let's Encrypt) | CA-signiertes Zertifikat |

## Globale Microservice-Topologien

| Komponente | Pro Service | Shared Services |
| --- | --- | --- |
| CPU pro Container | 1-2 vCPUs | N/A |
| RAM pro Container | 512 MB - 2 GB | N/A |
| Datenbank | Shared oder dediziert | Clustered (HA) |
| Redis | N/A | 2+ GB RAM, clustered |
| Load Balancer | N/A | Application LB (YARP / Nginx) |
| Container Orchestration | N/A | Docker Compose / Kubernetes |
| Monitoring | N/A | Prometheus + Grafana / Application Insights |

## Hardware-Baselines für Datenbanken

| Datenbank | Min RAM | Min Disk | Notizen |
| --- | --- | --- | --- |
| SQL Server 2022 | 4 GB | 50 GB | Express Edition kostenlos für < 10 GB Daten |
| PostgreSQL 16 | 2 GB | 30 GB | Open-Source, bestes Kosten-Leistungs-Verhältnis |
| Oracle 21c | 8 GB | 100 GB | Enterprise-Lizenzierung erforderlich |
| SQLite | N/A | 1 GB | Nur Dev/Test, dateibasiert |

## Netzwerktopologie & Ports

- Port 443 (HTTPS) — Erforderlich für alle Produktions-Deployments
- Port 80 (HTTP) — Umleitung (Redirect) nur auf HTTPS
- Port 5000/5001 — Kestrel Backend (hinter Reverse Proxy)
- Port 3000 — Vite + TanStack Router Frontend (hinter Reverse Proxy)
- Port 6379 — Redis (nur im internen Netzwerk)
- Port 1433/5432/1521 — Datenbank (nur im internen Netzwerk)
- WebSocket-Unterstützung — Erforderlich für SignalR Echtzeitfunktionen

> [!TIP]
> Tipp für die Cloud-Migration: SCRIPE ist vollständig Cloud-agnostisch. Stellen Sie auf AWS ECS, Azure App Services oder Google Kubernetes Engine (GKE) bereit, indem Sie unsere bereitgestellten Infrastructure-as-Code (IaC) Vorlagen verwenden.

---

## See Also

- [Deployment-Architekturen](../../commercial-docs/21-platform)
- [Der Enterprise Technologie-Stack](../../commercial-docs/21-platform)

