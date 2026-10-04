# Agnosticisme de Base de Données

Déployez SCRIPE de manière transparente sur SQL Server, PostgreSQL, Oracle ou SQLite sans réécrire une seule requête.

SCRIPE utilise Entity Framework Core pour abstraire complètement les interactions avec la base de données. Choisissez le moteur relationnel qui correspond à votre budget de licences, vos exigences de haute disponibilité ou vos mandats d'entreprise. Le paramètre Database.Mode ('Single' ou 'Multi') contrôle si tous les modules partagent une seule base de données ou si chacun dispose de la sienne — configurable sans aucune modification de code.

## Moteurs de Déploiement Agnostiques

SCRIPE traite la base de données comme une couche de persistance interchangeable. Notre modèle de référentiel (Repository) isole proprement la logique spécifique au fournisseur.

| Database | Use Case | License | Switch Effort |
| --- | --- | --- | --- |
| SQL Server 2022 | Enterprise Windows, Azure | Commercial | Config only |
| PostgreSQL 16 | Open-source, Linux, cost-sensitive | Free (MIT) | Config only |
| Oracle 21c | Banking, government, legacy | Commercial | Config only |
| SQLite | Dev/test, edge, embedded | Public domain | Config only |

## Changement de Fournisseur Sans Friction

Changez de fournisseur de base de données via une seule ligne dans appsettings.json. Basculez entre le mode base de données unique (tous les modules partagent une BD) et le mode multi-bases de données (chaque module a sa propre BD) avec le paramètre Database.Mode. Passez d'une seule instance PostgreSQL en développement à des bases de données Oracle RAC isolées par module en production — de manière transparente.

<!-- Switch Database — Single Config Change -->
```json
// appsettings.json — just change these two values
{
  "DatabaseSettings": {
    "DBProvider": "postgresql",        // or "mssql", "oracle", "sqlite"
    "ConnectionString": "Host=localhost;Database=scripe;Username=admin;Password=..."
  }
}

// That's it. No code changes. No migration rewrites. No data layer rebuild.
```

## Capacités Indépendantes du Fournisseur

| Feature | SQL Server | PostgreSQL | Oracle | SQLite |
| --- | --- | --- | --- | --- |
| Global query filters | ✓ | ✓ | ✓ | ✓ |
| Soft delete filtering | ✓ | ✓ | ✓ | ✓ |
| Multi-tenant isolation | ✓ | ✓ | ✓ | ✓ |
| JSON columns | ✓ | ✓ | ✓ | ✗ |
| Full-text search | ✓ | ✓ | ✓ | ✗ |
| Bulk operations | ✓ | ✓ | ✓ | ✓ |
| Migrations | ✓ | ✓ | ✓ | ✓ |
| Connection pooling | ✓ | ✓ | ✓ | N/A |
| Distributed transactions | ✓ | ✓ | ✓ | ✗ |
| Compiled queries | ✓ | ✓ | ✓ | ✓ |

## Évolutions de Schémas Transactionnelles

Le moteur de déploiement évalue l'état actuel de la base de données et applique les opérations en attente automatiquement au démarrage. Chaque migration est transactionnelle : soit l'ensemble du schéma est mis à niveau parfaitement, soit le système est restauré en toute sécurité.

### Step 1: Génération Automatisée Multi-Schémas

Oubliez les scripts SQL manuels. SCRIPE utilise les migrations Code-First d'EF Core, générant automatiquement une syntaxe spécifique pour le fournisseur choisi.

### Step 2: Déploiements Déterministes

Déployez les modifications de schéma en toute confiance dans les environnements de développement, de préproduction (staging) et de production à l'aide de nos packages de migration isolés de manière déterministe.

### Step 3: Mises à Niveau Concurrentes Sécurisées

Suivez les migrations appliquées dans une table d'historique dédiée, garantissant que les clusters distribués ne tentent pas de modifier le schéma simultanément.

### Step 4: Transformations Sans Temps d'Arrêt

Pour les refactorisations de schéma complexes, SCRIPE fournit des crochets (hooks) de pré/post migration permettant des transformations de données sans temps d'arrêt (zero-downtime).

## Compilation de Requêtes Optimisée

| Database | Latency (p50) | Throughput | Best Scenario |
| --- | --- | --- | --- |
| SQL Server | ~30ms | ~1,800 req/s | Windows, Azure SQL |
| PostgreSQL | ~35ms | ~1,500 req/s | Linux, containers |
| Oracle | ~40ms | ~1,200 req/s | Enterprise, high-concurrency |
| SQLite | ~5ms | ~500 req/s | Single-user, testing |

> [!TIP]
> Conseil : Pour les déploiements de microservices, envisagez d'utiliser différents fournisseurs de bases de données pour différents contextes délimités (Bounded Contexts) en fonction de leurs profils de performances uniques.

---

## See Also

- [Benchmarks de Performances](../../commercial-docs/24-technical)
- [Infrastructure de Stockage Abstraite](../../commercial-docs/24-technical)

