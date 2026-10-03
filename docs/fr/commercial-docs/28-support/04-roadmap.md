# Feuille de Route d'Ingénierie

Un aperçu transparent de nos initiatives architecturales stratégiques, des modules de fonctionnalités à venir et des étapes clés d'ingénierie.

SCRIPE évolue continuellement. Notre feuille de route d'ingénierie est publique, prévisible et agressivement axée sur l'élimination du code passe-partout (boilerplate) pour les équipes de développement d'entreprise massives.

## L'Époque Actuelle

| Module / Fonctionnalité | Périmètre et Patron d'Architecture | Statut de Disponibilité |
| --- | --- | --- |
| Monolithe Modulaire Clean Architecture | Domain-Driven Design avec frontières transactionnelles in-process strictes | Prêt pour la Production (v1.0) |
| Multi-Tenance & Isolation des Données | Colonne discriminante et base de données dédiée par locataire | Prêt pour la Production (v1.0) |
| Prise en Charge Multi-Bases de Données | Fournisseurs EF Core PostgreSQL, SQL Server et SQLite | Prêt pour la Production (v1.0) |
| Contrôle d'Accès Basé sur les Rôles (RBAC) | Permissions granulaires, rôles personnalisés et héritage hiérarchique | Prêt pour la Production (v1.0) |
| Internationalisation Intégrale (i18n) | 7 langues (EN, AR, DE, ES, FR, RU, ZH) avec support RTL natif | Prêt pour la Production (v1.0) |
| Journalisation d'Audit & Flux de Sécurité | Journal d'événements infalsifiable en ajout seul avec capacités d'export | Prêt pour la Production (v1.0) |
| Moteur de Conformité Réglementaire | RGPD, CCPA, registre RoPA, gestion DSR automatisée et suivi des consentements | Prêt pour la Production (v1.0) |
| Moteur de Facturation & Abonnements | Éditions, offres locataires, abonnements utilisateurs et facturation | Prêt pour la Production (v1.0) |
| Système Dynamique de Plugins | Architecture iframe isolée extensible avec passerelle de jetons restreints | Prêt pour la Production (v1.0) |
| Tâches d'Arrière-Plan Automatisées | Découverte automatique agnostique du fournisseur (Native, Hangfire, Quartz) | Prêt pour la Production (v1.0) |

## Ingénierie Active

| Initiative | Périmètre Technique | Jalon Cible |
| --- | --- | --- |
| Courtier de Messages Distribué | Intégrations RabbitMQ et Kafka remplaçant le bus interne pour les microservices | T3 2026 |
| SSO Entreprise & Synchronisation SCIM | Provisionnement automatique d'utilisateurs via Okta, Azure AD et Google | T3 2026 |
| Passerelle de Schéma Unifié GraphQL | Couche GraphQL fédérée englobant tous les contextes délimités | T4 2026 |

## Le Prochain Horizon

| Initiative Futuriste | Orientation Architecturale | Livraison Estimée |
| --- | --- | --- |
| Réplication Multi-Région Actif-Actif | Topologies distribuées sans maître avec routage géographique des locataires | Horizon 2027 |
| Automatisation IA des Processus Métier | Agents LLM pour l'instruction des demandes DSR et le routage du support | Horizon 2027 |
| SDK Mobiles Natifs | Composants React Native et Flutter pour applications mobiles en marque blanche | Horizon 2027 |
| Service Mesh Zero-Trust | mTLS et vérification automatisée de l'identité des services via SPIFFE/SPIRE | Horizon 2027 |
| Intégration Stockage Event Sourcing | Registre immuable haute cadence garantissant le rejeu complet de l'état | Horizon 2027 |
| Vérification Décentralisée des Titres | Normes W3C Verifiable Credentials pour la certification du personnel | Horizon 2027 |

## Rythme de Publication Prévisible

| Catégorie de Cycle | Nature des Évolutions | Fréquence |
| --- | --- | --- |
| Correctifs (x.y.Z) | Résolution de bugs, patchs de sécurité, ajustements mineurs d'UI et de doc | Hebdomadaire / Au besoin |
| Versions Mineures (x.Y.0) | Nouveaux modules, fonctionnalités sans rupture et capacités de plateforme | Mensuelle |
| Versions Majeures (X.0.0) | Refontes architecturales, montées de versions de framework et schémas | Annuelle |

## La Vision Architecturale à Long Terme

Nous ne courons pas après les tendances. Notre feuille de route se concentre exclusivement sur la maximisation du ROI de nos partenaires d'entreprise en automatisant la complexité architecturale et en élargissant le catalogue de domaines commerciaux pré-construits.

### zap Génération de Modules par Gen-AI

Générez des contextes délimités complets (full-stack) simplement en décrivant le domaine en langage naturel.

### globe Multi-Région Actif-Actif

Architectures prises en charge nativement pour des topologies de bases de données distribuées mondialement et sans nœud maître (masterless).

### layers Architecture de Plugins Dynamique

Chargez des DLL C# précompilées et des composants React à l'exécution sans redémarrer le processus hôte.

> [!TIP]
> Vous avez une exigence critique ? Les titulaires de licence Enterprise déterminent nos priorités de backlog. Contactez l'équipe d'architecture.

---

## See Also

- [FAQ](../../commercial-docs/28-support)
- [Pourquoi Choisir SCRIPE ?](../../commercial-docs/20-why-scripe)

