# Licences Commerciales & ROI

Des structures de licences transparentes, prévisibles et évolutives, conçues aussi bien pour les fondateurs techniques que pour les grandes entités corporatives.

Contrairement aux modèles SaaS qui pénalisent votre croissance avec une facturation par poste (per-seat), SCRIPE offre une prévisibilité fiscale absolue. Vous achetez des droits perpétuels sur la propriété intellectuelle de l'architecture de base, vous permettant de construire et d'évoluer à l'infini.

## Propriété du runtime et indépendance de licence

Le dispatch des requêtes backend et la projection des DTO sont implémentés par du code détenu par SCRIPE. Les builds de production ne dépendent ni de clés Lucky Penny ni d'une validation de licence au runtime pour les chemins médiateur ou mapping.

| Zone | Remplacement détenu par SCRIPE | Effet en production |
| --- | --- | --- |
| Dispatch des requêtes | ScripeMediator avec délégués mis en cache et comportements ordonnés | Aucun risque de clé de licence médiateur tierce ni de politique de package |
| Mapping DTO | Règles de mapping explicites plus EncryptedIdMapper | Formes de réponse auditables et IDs chiffrés préservés |
| Scaffolding CLI | Les templates émettent les namespaces du médiateur SCRIPE et les règles de mapping | Les nouveaux modules ne réintroduisent pas les packages supprimés |
| Opérations | Aucune vérification phone-home sur ces chemins centraux | Déploiements hors ligne, isolés et enterprise plus sûrs |

## Niveaux de Déploiement Stratégiques

Choisissez le niveau exact qui s'aligne sur votre piste de lancement actuelle et l'échelle d'entreprise projetée.

| Licence | Description | Inclus |
| --- | --- | --- |
| Développeur (Developer) | Un seul développeur, projets illimités | Code source, mises à jour pendant 1 an, support communautaire |
| Équipe (Team) | Jusqu'à 10 développeurs, organisation unique | Tout de la licence Développeur + support prioritaire par e-mail |
| Entreprise (Enterprise) | Développeurs illimités, organisations illimitées | Tout de l'Équipe + SLA personnalisé, formation sur site |
| OEM | Redistribuez en tant que partie de votre produit | Tout de l'Entreprise + droits de marque blanche (white-label) |

## Comparaison des Niveaux de Licence

| Fonctionnalité | Développeur | Équipe | Entreprise | OEM |
| --- | --- | --- | --- | --- |
| Accès au code source | ✓ | ✓ | ✓ | ✓ |
| Utilisation commerciale | ✓ | ✓ | ✓ | ✓ |
| Mises à jour & correctifs | 1 an | 1 an | Perpétuel | Perpétuel |
| Canaux de support | Communauté | E-mail (24h) | Dédié (4h) | SLA Personnalisé |
| Développement sur mesure | ✗ | ✗ | Disponible | Inclus |
| Droits en marque blanche | ✗ | ✗ | ✗ | ✓ |
| Aide au déploiement | Docs uniquement | 1 session | Illimité | Illimité |
| Formation | Docs uniquement | 2 sessions | Sur site | Programme personnalisé |
| Garantie SLA | ✗ | 99.5% | 99.9% | 99.99% |
| Limite de locataires | 3 | Illimité | Illimité | Illimité |

## Propriété Absolue du Code

Vous ne louez pas SCRIPE ; vous le possédez. Vous recevez l'intégralité du code source TypeScript et C# non obfusqué. Vous êtes légalement libre d'auditer, de modifier, de bifurquer (fork) et d'intégrer le framework directement dans vos offres SaaS commerciales propriétaires.

- Code source complet pour le backend (.NET 10) et le frontend (Next.js 16)
- Aucune obfuscation, aucune bibliothèque uniquement compilée
- Historique Git complet pour comprendre les décisions de conception
- Liberté de modifier, d'étendre et de tout personnaliser
- Aucune vérification de licence à l'exécution ni mécanisme 'phone-home'
- Déployez n'importe où sans dépendance vis-à-vis d'un serveur de licences

## Livraison Architecturale Continue

Chaque licence comprend 12 mois complets d'accès direct à notre référentiel GitHub privé. Vous recevez des améliorations architecturales continues, des corrections de bugs hebdomadaires et des mises à niveau de versions majeures (par exemple, la migration vers .NET 10) absolument gratuitement pendant cette période.

| Action | Processus | Calendrier |
| --- | --- | --- |
| Renouvellement annuel | Automatique ou manuel via le portail | 30 jours avant expiration |
| Mise à niveau (Upgrade) | Crédit au prorata appliqué | Activation immédiate |
| Ajout de développeurs | Ajustement par poste (per-seat) | Même jour ouvrable |
| Remise sur volume | 25+ postes | Contacter les ventes pour un devis |

## Conditions Commerciales Claires

- Licence de secours perpétuelle pour la version à l'expiration du renouvellement
- Garantie satisfait ou remboursé de 30 jours au premier achat
- Aucun verrouillage propriétaire (vendor lock-in) : vous possédez vos données et vos personnalisations
- Droits de transfert disponibles pour les acquisitions d'entreprises
- Remises disponibles pour l'éducation et les organismes à but non lucratif

## Différenciation des Plans Propulsée par les Droits

Le module de Droits intégré de SCRIPE gère la véritable différenciation des plans derrière chaque niveau de licence. Les éditions définissent les fonctionnalités incluses dans chaque plan, les abonnements lient les locataires aux plans, et les surcharges permettent des accords sur mesure — le tout appliqué automatiquement au niveau de l'API.

### layers Regroupement de Fonctionnalités Basé sur les Éditions

Définissez des plans nommés (Basic, Pro, Enterprise) qui regroupent des valeurs de fonctionnalités booléennes, numériques et textuelles. L'édition souscrite par chaque locataire détermine automatiquement son accès aux fonctionnalités.

### refresh-cw Cycle de Vie Complet de l'Abonnement

Attribuez, mettez à niveau, rétrogradez, suspendez et renouvelez les abonnements des locataires avec un suivi d'audit complet. Prend en charge les essais, les modules complémentaires et le comportement d'expiration automatique.

### sliders Surcharges par Locataire

Personnalisez les valeurs des fonctionnalités pour des locataires individuels, indépendamment de leur plan. Parfait pour les accords d'entreprise, les promotions ou les tests bêta — avec des pistes d'audit complètes.

### git-branch Contrôle des Versions et Déploiements

Créez des versions d'édition avec des instantanés de fonctionnalités et déployez-les via des stratégies de déploiement immédiat, canary ou planifié sans interrompre les locataires existants.

> [!TIP]
> Le module des Droits s'intègre directement dans le pipeline AstraFlow mediator — les commandes implémentant IRequireFeature sont automatiquement contrôlées par les valeurs de fonctionnalités résolues du locataire. Aucun middleware personnalisé n'est nécessaire.

> [!TIP]
> Action Exécutive : Si vous n'êtes pas sûr du niveau qui correspond à votre feuille de route à 3 ans, contactez notre équipe d'ingénierie avant-vente pour une évaluation personnalisée des risques architecturaux.

---

## See Also

- [Analyse Exécutive du ROI & TCO](../../commercial-docs/17-pricing)
- [SLA d'Entreprise & Support](../../commercial-docs/17-pricing)

