# Parcours Clients Entreprises

Découvrez comment PME, grandes entreprises et opérateurs B2B2C créent et font évoluer leurs espaces de travail sur SCRIPE.

SCRIPE s'adapte à tous les profils d'entreprise : de l'équipe de 50 personnes aux groupes internationaux et aux plateformes en marque blanche.

## Parcours 1 : PME (50 à 200 Employés)

Inscription en libre-service et démarrage opérationnel en quelques heures sans consultants externes.

### zap Souscription Autonome

Inscription en ligne avec assistant pas à pas pour configurer votre premier espace de travail.

### users Espace Collaboratif d'Équipe

Import massif des collaborateurs via CSV ou invitation par e-mail avec attribution immédiate des rôles.

### shield Attribution des Rôles

Rôles prêts à l'emploi (Admin, Manager, Staff, Viewer) ou personnalisation fine des accès.

### settings Configuration des Modules

Activez jusqu'à 3 modules essentiels et ajustez les fonctions d'un simple clic.

### bar-chart-2 Analyses Intégrées

Tableaux de bord d'activité et de productivité en direct sans nécessiter d'outils BI externes.

### message-square Support Standard

Support par e-mail garanti en 48h et documentation complète en libre accès.

## Parcours 2 : Grande Entreprise (+500 Employés)

Architecture adaptée aux hiérarchies complexes, au SSO institutionnel et à l'audit réglementaire.

### building Hiérarchie Multi-Départements

Modélisation de l'organigramme d'entreprise avec héritage des droits et gouvernance centrale.

### palette Identité Propre par Département

Logos, palettes et domaines distincts par entité sous contrôle administratif centralisé.

### key Intégration SSO

Connexion sécurisée via Azure AD, Okta ou Google Workspace en SAML 2.0 / OIDC.

### lock RBAC Avancé au Niveau des Champs

Restriction fine d'accès aux colonnes et données sensibles (financières, RH).

### globe Déploiement Multi-Régions

Hébergement géographiquement distribué respectant la souveraineté des données.

### file-text Piste d'Audit Légale Complète

Journalisation en temps réel de 4 flux : requêtes HTTP, modifications de données et sécurité.

## Parcours 3 : Opérateur B2B2C (Gérez Vos Propres Clients)

Le cas d'usage SCRIPE par excellence : utilisez notre plateforme comme socle opérationnel pour vos propres clients.

### users Gestion des Clients Finaux

Administration complète du cycle de vie client : création, suspension, surclassement et clôture.

### layout Marque Blanche Intégrale

Vos clients ne voient que votre marque : domaine, logo, emails et portail 100% personnalisés.

### credit-card Facturation & Abonnements Clients

Créez vos propres plans tarifaires pour vos clients grâce au moteur d'Entitlements.

### bell Notifications Dédiées

Envoi d'e-mails et de notifications in-app depuis votre nom de domaine.

### trending-up Télémétrie Opérateur

Suivez l'utilisation de la plateforme par vos clients grâce à des tableaux de bord isolés.

### plug APIs & SDKs Embarqués

Développez vos applications mobiles ou interfaces web sur mesure appuyées sur nos APIs REST.

## Comparatif des Capacités

Aperçu des fonctionnalités incluses pour chaque typologie de client.

| Capability | Small Business (50-200 users) | Enterprise (500+ users) | B2B2C Operator |
| --- | --- | --- | --- |
| Tenant Hierarchy | Flat workspace | Multi-department hierarchy | Multi-tier (operator + end customers) |
| User Limit | Up to 200 | Unlimited | Unlimited + customer accounts |
| Branding | Shared platform branding | Per-department custom branding | Full white-label + custom domain |
| SSO / Identity | Email + 2FA | SSO (SAML, OIDC, Azure AD) | SSO + customer identity federation |
| RBAC Complexity | Role-based (5–10 roles) | Advanced RBAC + field-level security | Operator roles + end-user permission matrix |
| Modules Available | Up to 10 modules | All modules | All modules + customer-facing portals |
| API Access | Standard REST API | Full API + webhooks + audit | Full API + embedded SDKs + reseller APIs |
| Support Level | Standard (email) | Dedicated SLA + 4h response | White-glove + on-site incubation |
| Compliance | Basic audit trail | GDPR, SOX, HIPAA-ready | Full compliance suite + DPA agreements |
| Custom Domain | Optional add-on | Included | Mandatory (own branding) |

## Parcours d'Intégration Standard

Les étapes clés pour un lancement opérationnel réussi et rapide.

**Business Client Onboarding Journey**

```mermaid
graph TD
    signup(["Subscribe to SCRIPE Plan"])
    workspace(["Workspace Provisioned (auto)"])
    admin["Admin Account & First Login"]
    modules(["Select & Configure Modules"])
    users["Invite Team / Import Users"]
    roles{{"Assign Roles & Permissions"}}
    branding(["Configure Branding & Domain"])
    golive(["Go Live — Production Ready!"])
    signup --> workspace
    workspace --> admin
    admin --> modules
    modules --> users
    users --> roles
    roles --> branding
    branding --> golive
```

> [!TIP]
> Besoin de conseils ? Réservez un entretien découverte gratuit de 30 minutes.

---

## See Also

- [Pourquoi Choisir SCRIPE ?](../../commercial-docs/20-why-scripe)
- [Architecture Multi-Tenant d'Entreprise](../../commercial-docs/22-enterprise)
- [Visite de l'Espace de Travail](../../commercial-docs/20-why-scripe)

