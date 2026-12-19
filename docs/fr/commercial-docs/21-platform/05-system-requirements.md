# Infrastructure & Exigences Système

Profils matériels de base, chaînes d'outils (toolchains) logicielles nécessaires et configurations réseau exactes requises pour héberger SCRIPE sur différentes échelles de déploiement.

SCRIPE est conçu pour être extraordinairement économe en ressources. Bien qu'il s'adapte dynamiquement pour consommer des clusters cloud massifs, il peut démarrer et exécuter l'intégralité de sa suite de tests confortablement sur l'ordinateur portable d'un développeur standard.

## Postes de Travail de Développement Local

| Composant | Minimum | Recommandé |
| --- | --- | --- |
| CPU | 4 cœurs (Intel i5 / AMD Ryzen 5) | 8 cœurs (Intel i7+ / AMD Ryzen 7+) |
| RAM | 8 Go | 16 Go+ |
| Disque | 20 Go libres (SSD) | 50 Go libres (NVMe SSD) |
| Système d'Exploitation | Windows 10/11, macOS 13+, Ubuntu 22.04+ | Windows 11, macOS 14+ |
| SDK .NET | 10.0+ | Dernier 10.x |
| Node.js | 20 LTS | 22 LTS |
| Docker | 24+ (optionnel) | Dernière version stable |
| IDE | VS Code + extensions | Rider / VS 2022 + VS Code |

## Serveurs Monolithiques de Production

| Composant | Minimum | Recommandé (100+ utilisateurs) |
| --- | --- | --- |
| CPU | 2 vCPUs | 4+ vCPUs |
| RAM | 4 Go | 8-16 Go |
| Disque | 40 Go SSD | 100 Go SSD |
| Base de Données | Même serveur (petit) | Serveur BDD dédié |
| Réseau | 100 Mbps | 1 Gbps |
| Système d'Exploitation | Windows Server 2022 / Ubuntu 22.04 | Idem |
| Certificat SSL | Requis (Let's Encrypt) | Certificat signé par une CA |

## Topologies de Microservices Mondiales

| Composant | Par Service | Services Partagés |
| --- | --- | --- |
| CPU par conteneur | 1-2 vCPUs | N/A |
| RAM par conteneur | 512 Mo - 2 Go | N/A |
| Base de Données | Partagée ou dédiée | Cluster (Haute Disponibilité - HA) |
| Redis | N/A | 2+ Go RAM, en cluster |
| Équilibreur de charge | N/A | Application LB (YARP / Nginx) |
| Orchestration Conteneurs | N/A | Docker Compose / Kubernetes |
| Surveillance | N/A | Prometheus + Grafana / Application Insights |

## Lignes de Base Matérielles des Bases de Données

| Base de Données | RAM Min | Disque Min | Notes |
| --- | --- | --- | --- |
| SQL Server 2022 | 4 Go | 50 Go | Édition Express gratuite pour < 10 Go de données |
| PostgreSQL 16 | 2 Go | 30 Go | Open-source, meilleur rapport coût-performance |
| Oracle 21c | 8 Go | 100 Go | Licence d'entreprise requise |
| SQLite | N/A | 1 Go | Dev/test uniquement, basé sur des fichiers |

## Topologie Réseau & Ports

- Port 443 (HTTPS) — Requis pour tous les déploiements en production
- Port 80 (HTTP) — Redirection vers HTTPS uniquement
- Port 5000/5001 — Backend Kestrel (derrière proxy inverse)
- Port 3000 — Frontend Vite + TanStack Router (derrière proxy inverse)
- Port 6379 — Redis (réseau interne uniquement)
- Port 1433/5432/1521 — Base de données (réseau interne uniquement)
- Prise en charge WebSocket — Requise pour les fonctionnalités temps réel SignalR

> [!TIP]
> Astuce Migration Cloud : SCRIPE est totalement indépendant du cloud (Cloud-agnostic). Déployez sur AWS ECS, Azure App Services ou Google Kubernetes Engine (GKE) en utilisant nos modèles d'Infrastructure-as-Code (IaC) fournis.

---

## See Also

- [Architectures de Déploiement](../../commercial-docs/21-platform)
- [La Pile Technologique (Stack) d'Entreprise](../../commercial-docs/21-platform)

