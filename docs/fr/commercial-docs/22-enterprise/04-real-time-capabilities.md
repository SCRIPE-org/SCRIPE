# Réactivité en Temps Réel

Intégration de WebSockets de pointe permettant des tableaux de bord en direct sous la seconde, une diffusion à l'échelle du système et un suivi de présence collaboratif.

Les applications d'entreprise modernes doivent être vivantes. SCRIPE intègre nativement un fond de panier (backplane) SignalR WebSocket distribué et hautement optimisé, fournissant une communication bidirectionnelle en temps réel à des millions de clients simultanés.

## Backplane WebSocket Distribué

Vous exécutez plusieurs nœuds d'API ? Aucun problème. Notre fond de panier Redis préconfiguré synchronise de manière transparente les messages WebSocket sur l'ensemble de votre cluster Kubernetes, garantissant qu'un utilisateur connecté au nœud A reçoit un message généré par le nœud B.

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

## Notifications Globales Instantanées

Le hub de notification unifié de la plateforme peut transmettre instantanément des alertes transactionnelles, des demandes d'approbation et des avertissements système directement dans l'interface utilisateur React sans interroger le serveur en boucle (polling), réduisant considérablement la charge de la base de données et la consommation de la batterie sur les clients mobiles.

| Feature | Description |
| --- | --- |
| Push notifications | Instant delivery via WebSocket — no polling required |
| Tenant isolation | Users only receive notifications for their tenant |
| Mark read/unread | Individual or bulk mark operations |
| Notification bell UI | Real-time count badge with dropdown |
| Offline queue | Missed notifications delivered on reconnect |
| Type-based channels | Subscribe to specific notification categories |

## Tableaux de Bord en Direct (Sub-Seconde)

Arrêtez d'obliger vos utilisateurs à rafraîchir la page. Les tableaux de bord opérationnels se redessinent dynamiquement à la milliseconde exacte où les métriques de base de données sous-jacentes changent, offrant un avantage concurrentiel massif pour les applications d'expédition (dispatch), de trading et de surveillance.

### bar-chart Rendu Télémétrique Dynamique

Les points de données des graphiques s'animent à l'écran au moment même où un événement backend est publié.

### zap Streaming Forensique en Temps Réel

Diffusez les journaux de sécurité et d'audit critiques directement vers les tableaux de bord des administrateurs dès qu'ils se produisent globalement.

### users Suivi de Présence & Verrouillage

Indiquez visuellement lorsqu'un collègue modifie activement une entité spécifique pour éviter les écrasements logiques.

### shield Diffusion Instantanée des Menaces

Diffusez les modifications critiques du protocole de sécurité forçant la ré-authentification immédiate des clients.

## Échelle Globale Soutenue par Redis

| Feature | Single Server | Redis Backplane | Azure SignalR |
| --- | --- | --- | --- |
| Concurrent connections | ~5,000 | ~50,000+ | ~100,000+ |
| Multi-server support | No | Yes | Yes |
| Sticky sessions needed | No | No | No |
| Infrastructure cost | Included | Redis server | Pay-per-unit |
| Best for | Small teams | Growing orgs | Enterprise scale |

---

## See Also

- [Moteur d'Audit & Conformité](../../commercial-docs/22-enterprise)
- [Mondialisation (i18n) d'Entreprise Globale](../../commercial-docs/22-enterprise)

