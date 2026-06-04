# Surcharges par Locataire

Personnalisez les valeurs des fonctionnalités pour des locataires individuels, indépendamment de leur plan souscrit, avec des pistes d'audit complètes et une expiration facultative.

Les surcharges sont la porte de sortie qui rend votre système de droits suffisamment flexible pour le monde réel. Les accords d'entreprise, les offres promotionnelles, les tests bêta et les exceptions réglementaires nécessitent tous la capacité de personnaliser les fonctionnalités par locataire sans modifier le plan sous-jacent.

## Chaîne de Priorité de Résolution

Les surcharges se situent en haut de la chaîne de priorité de résolution. Lorsque le système résout une valeur de fonctionnalité pour un locataire, une surcharge l'emporte toujours — peu importe ce que dit l'édition ou la valeur par défaut.

**Feature Resolution Priority**

```mermaid
graph TD
    override["1. Tenant Override (Highest)"]
    sub{{"2. Active Subscription → Edition Features"}}
    addon(["3. Add-on Subscriptions"])
    default["4. Feature Default Value (Lowest)"]
    override -->|"Not set? →"| sub
    sub -->|"Not set? →"| addon
    addon -->|"Not set? →"| default
```

## Cas d'Utilisation dans le Monde Réel

### briefcase Accords d'Entreprise sur Mesure

Un client Fortune 500 a besoin de 10 000 utilisateurs sur un plan Pro qui est normalement plafonné à 500. Définissez une surcharge — aucune modification de code, aucune version personnalisée.

### gift Mises à Niveau Promotionnelles

Offrez à un locataire des fonctionnalités Premium pendant 30 jours à titre promotionnel. Définissez une surcharge avec expiration qui se rétablit automatiquement après la période de promotion.

### code Accès Bêta aux Fonctionnalités

Activez une fonctionnalité expérimentale pour certains locataires avant de la déployer sur tous les plans. Surchargez la fonctionnalité pour des locataires spécifiques pendant la bêta.

### clock Exceptions Limitées dans le Temps

Les exigences réglementaires peuvent nécessiter un accès temporaire aux fonctionnalités. Définissez une surcharge avec une date d'expiration — le système la rétablit automatiquement à son expiration.

## Définir une Surcharge

Les surcharges sont définies via un simple appel API. Chaque surcharge comprend la fonctionnalité, la valeur personnalisée, une date d'expiration facultative et une raison à des fins d'audit.

<!-- Override Request Example -->
```json
POST /api/tenant-features/{tenantId}/override
{
  "featureId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "value": "500",
  "expiresAt": "2026-12-31T23:59:59Z",
  "reason": "Enterprise deal: Extended storage"
}
```

## Piste d'Audit

Chaque action de surcharge est entièrement auditée. Le système trace qui a défini la surcharge, quand elle a été définie, la valeur précédente et la raison fournie.

| Événement | Données Suivies | Objectif |
| --- | --- | --- |
| Surcharge Créée | Fonctionnalité, locataire, valeur, raison, acteur, horodatage | Conformité et responsabilité |
| Surcharge Mise à Jour | Valeur précédente, nouvelle valeur, raison, acteur | Suivi de l'historique des modifications |
| Surcharge Expirée/Supprimée | Fonctionnalité, locataire, valeur finale, acteur | Vérification de la réversion |

## Points de terminaison API (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenant-features/{tenantId}/resolved` | [Get resolved features for tenant] | Required | `Features.View` |
| `POST` | `/api/tenant-features/{tenantId}/override` | [Set feature override] | Required | `Features.Update` |
| `DELETE` | `/api/tenant-features/{tenantId}/override/{featureId}` | [Remove override] | Required | `Features.Update` |
| `GET` | `/api/tenant-features/{tenantId}/overrides` | [List all overrides for tenant] | Required | `Features.View` |

> [!TIP]
> Les surcharges sont l'outil le plus puissant de votre arsenal de vente. Elles permettent à votre équipe commerciale de conclure des accords d'entreprise en quelques minutes — pas en sprints de développement.

---

## See Also

- [Gestion des Fonctionnalités (Features)](../../commercial-docs/19-modules/entitlements)
- [Gestion des Abonnements](../../commercial-docs/19-modules/entitlements)
- [Aperçu des Droits (Entitlements)](../../commercial-docs/19-modules/entitlements)

