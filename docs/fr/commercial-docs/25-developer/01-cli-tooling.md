# Outils Déterministes Survitaminés

Amplifiez le rendement de l'ingénierie par un ordre de grandeur. La CLI propriétaire de SCRIPE éradique les frictions architecturales en générant de manière déterministe des topologies de Clean Architecture impeccables à la demande.

SCRIPE n'est pas seulement un framework d'application ; c'est un multiplicateur de développeurs à l'échelle industrielle. Notre CLI sur mesure et multiplateforme abolit définitivement le code passe-partout (boilerplate). En connectant instantanément des dépendances complexes à plusieurs couches, vos ingénieurs passent immédiatement de la plomberie fastidieuse à la livraison agressive de fonctionnalités métier.

## Lexique Génératif

| Syntaxe d'Exécution | Concept d'Entreprise | Exemple de Commande |
| --- | --- | --- |
| Module | Générez un contexte délimité (Bounded Context) complet de bout en bout instantanément. | pnpm run cli module new HR |
| Entity | Générez des entités DDD et des configurations mathématiquement saines. | pnpm run cli entity new HR Employee |
| Command | Créez des gestionnaires de mutation (Create/Update/Delete) CQRS isolés. | pnpm run cli command new HR CreateEmployee |
| Query | Architectez des gestionnaires de recherche CQRS optimisés pour la lecture en toute transparence. | pnpm run cli query new HR GetEmployees |
| Migration | Compilez de manière autonome des migrations de base de données abstraites inter-fournisseurs. | pnpm run cli db migrations add HR Initial |
| Dev | Exécutez l'ensemble de la micro-infrastructure conteneurisée locale. | pnpm run dev |

## Le Moteur de Scaffolding Déterministe

Éliminez la dégradation architecturale à la source. La CLI SCRIPE exécute de manière déterministe des opérations de scaffolding full-stack complexes—compilant tout, des agrégats Entity Framework isolés aux magasins Vite + TanStack Router Zustand méticuleusement typés—en conformité physique absolue avec les primitives de conception strictes de la Clean Architecture.

### Step 1: 1. Définir la Cible du Domaine

Fournissez à la CLI strictement le nom du contexte délimité (Bounded Context). Elle calculera immédiatement la topologie structurelle multicouche requise pour héberger la nouvelle fonctionnalité.

### Step 2: 2. Phase d'Exécution Handlebars

Le moteur évalue séquentiellement 66 dispositions Handlebars intégrées. Il analyse dynamiquement les espaces de noms, les associations d'entités et les structures d'arbres de composants React sans intervention humaine.

### Step 3: 3. Cblage Absolu des Dépendances

Chaque référentiel C# généré et schéma TypeScript Zod est enregistré de manière autonome dans les conteneurs d'injection de dépendances globaux, éliminant complètement la dérive de configuration et les exceptions `NullReference` à l'exécution.

### Step 4: 4. Préparation Immédiate au Déploiement

En 0,8 seconde, la CLI se termine. L'ensemble du contexte délimité de bout en bout est complet, compilé et activement sécurisé. Vos ingénieurs peuvent immédiatement commencer à écrire la logique métier pure.

<!-- Continuous Deterministic Delivery (CDD) -->
```bash
$ pnpm run cli module new EnterpriseBilling

[SYS] Booting Deterministic Scaffolding Engine...
[SYS] Compiling 111 Handlebars Execution Matrices (@scripe/codegen)...

✓ Created Domain Layer [EnterpriseBilling.Domain]
  → Aggregates/BillingAccount.cs
  → ValueObjects/Currency.cs
  → Events/InvoiceGeneratedDomainEvent.cs
  
✓ Created Application Layer [EnterpriseBilling.Application]
  → Commands/GenerateInvoice/GenerateInvoiceCommand.cs
  → Commands/GenerateInvoice/GenerateInvoiceValidator.cs (FluentValidation)
  → Queries/GetAccountLedger/GetAccountLedgerQuery.cs
  
✓ Created Infrastructure Layer [EnterpriseBilling.Infrastructure]
  → Persistence/BillingAccountConfiguration.cs (EF Core)
  → Persistence/BillingAccountRepository.cs
  → Security/BillingPermissionSeeder.cs (RBAC Injection)

✓ Created Presentation Layer [EnterpriseBilling.Presentation]
  → Controllers/BillingController.cs (JWT Secured)
  
✓ Created Vite + TanStack Router Frontend [EnterpriseBilling.UI]
  → domain/entities/BillingAccount.ts (Zod Schema)
  → presentation/viewmodels/useBillingViewModel.ts (TanStack Query)
  → presentation/views/BillingDashboardView.tsx (Tailwind UI)
  
[VERIFY] Mathematical Clean Architecture Conformance: PASSED
[READY] Successfully generated 18 immutable artifacts in 0.8s.
```

## Perfection Architecturale Prouvable

| Frontière Architecturale | Topologie Générée | Artefacts Fonctionnels Inclus |
| --- | --- | --- |
| Moteur de Domaine | 2 Fichiers Cœur | Classe d'Entité riche, interface de spécification de Dépôt agnostique. |
| Pipeline d'Application | 4 Fichiers de Pipeline | Commande de création + gestionnaire, requête de liste + gestionnaire, Fluent Validation rigoureuse. |
| Couche d'Infrastructure | 4 Fichiers Concrets | Implémentation du dépôt, mappage EF Core, résolution d'injection de dépendances, initialisation des permissions. |
| Surface de Présentation | 5 Fichiers Modulaires | Schéma Zod, intégration TanStack Query, Vue, orchestrateur ViewModel, registre DI. |
| Routage Connectif | 1 Point d'Entrée | Layout TanStack Router et connecteur de données dynamique. |

## Extensibilité Sans Restriction des Modèles

SCRIPE rejette catégoriquement les contraintes de génération rigides. L'intégralité du schéma interne est alimentée par 66 modèles Handlebars profondément configurables, permettant à vos architectes principaux de remplacer le comportement de rendu à un niveau granulaire. Chaque octet généré est entièrement sous votre contrôle.

- 66 fichiers Handlebars indépendants dictent les dispositions syntaxiques exactes.
- Impose mathématiquement la Clean Architecture, éliminant physiquement la dérive des développeurs.
- Abolit entièrement la charge cognitive de la rédaction de code répétitif (boilerplate).
- Les points de terminaison REST sont immédiatement injectés avec une cryptographie stricte propre au locataire.
- Contrôle granulaire via des schémas scripe.config.json rigoureux.

---

## See Also

- [Architecture Propre (Clean Architecture)](../../commercial-docs/25-developer)
- [Conception & Architecture de l'API](../../commercial-docs/25-developer)

