# Abonnements Utilisateurs

Gestion des abonnements utilisateur-forfait de niveau 2 avec cycle de vie complet, rapprochement automatique, contrôle d'accès aux fonctionnalités et libre-service.

### 🔄 Cycle de Vie Complet

Gratuit → Essai → Actif → En retard → Annulé → Expiré avec transitions automatiques.

### 🤖 Rapprochement Automatique

Une tâche d'arrière-plan quotidienne gère automatiquement l'expiration des essais, le renouvellement et l'échéance.

### 🎛️ Filtrage des Fonctionnalités

UserFeatureCheckerService détermine à quelles fonctionnalités chaque utilisateur accède selon son forfait.

### 👤 Libre-Service

Les utilisateurs peuvent consulter l'état de leur abonnement via le point de terminaison /me.

### 📋 Piste d'Audit

Le modèle immuable Cancel+Replace conserve un historique complet par cycle de facturation.

### 🔔 Événements de Domaine

Les événements Created, Cancelled et Renewed alimentent les webhooks et les systèmes de notification.

## Cycle de Vie de l'Abonnement

| Status | Description | Can Transition To |
| --- | --- | --- |
| Free | No billing, on free plan | Trial, Active |
| Trial | Trial period active | Active (auto-renew), Expired (no renew) |
| Active | Paid and current | PastDue, Cancelled, Expired |
| PastDue | Payment failed, grace period active | Active (recovered), Expired |
| Cancelled | Manually cancelled (terminal) | — |
| Expired | Period ended (terminal) | — |

## Rapprochement Automatique

| Job | Schedule | What it does |
| --- | --- | --- |
| UserSubscriptionReconciliationJob | Daily 5:00 AM UTC | Trial expiry, period expiry, auto-renewal |

---

## See Also

- [Plans Locataires](../../commercial-docs/29-modules/entitlements)
- [Aperçu des Droits (Entitlements)](../../commercial-docs/29-modules/entitlements)
- [Facturation et Paiements](../../commercial-docs/29-modules/entitlements)

