# Plans Locataires

Générateur de forfaits B2B2C permettant aux locataires de créer des forfaits d'abonnement pour leurs utilisateurs finaux avec regroupement de fonctionnalités, tarification et gestion du cycle de vie.

### 🏗️ Générateur Visuel de Plans

Les administrateurs locataires conçoivent des forfaits d'abonnement via une interface claire — aucun code requis.

### 🔑 Regroupement de Fonctionnalités

Associez des indicateurs de fonctionnalités illimités à chaque forfait pour contrôler les droits des utilisateurs.

### 💰 Tarification Flexible

Cycles de facturation mensuels, annuels, à vie et gratuits avec contrôle de la devise par forfait.

### 👥 Limites d'Utilisateurs

Définissez un nombre maximal d'abonnés par forfait ou autorisez une croissance illimitée avec la valeur -1.

### ⏳ Essais Gratuits

Configurez des périodes d'essai par forfait — les utilisateurs testent avant de s'engager sur un forfait payant.

### 🔒 Isolé par Locataire

Les forfaits sont totalement isolés par locataire — aucune visibilité inter-locataires.

## Que sont les Plans Locataires ?

| Tier | Who Subscribes | What They Subscribe To | Managed By |
| --- | --- | --- | --- |
| Tier 1 | Tenants | Platform Editions (Free, Pro, Enterprise) | SCRIPE Platform Operator |
| Tier 2 | End Users | Tenant Plans (created by the tenant) | Tenant Administrators |

## Configuration des Forfaits

| Setting | Options |
| --- | --- |
| Billing Cycle | Monthly, Yearly, Lifetime, Free |
| Price | Any decimal amount in the tenant's configured currency |
| Max Users | -1 (unlimited) or a specific number |
| Trial Days | 0 (no trial) or any number of days |
| Feature Flags | Unlimited key/value pairs (e.g. maxProjects=50, apiAccess=true) |

---

## See Also

- [Aperçu des Droits (Entitlements)](../../commercial-docs/29-modules/entitlements)
- [Facturation et Paiements](../../commercial-docs/29-modules/entitlements)
- [Abonnements Utilisateurs](../../commercial-docs/29-modules/entitlements)

