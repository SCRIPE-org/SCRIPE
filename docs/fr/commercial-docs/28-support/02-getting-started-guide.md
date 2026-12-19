# Guide de Déploiement d'Entreprise

Du clone à la production. La Masterclass définitive et étape par étape pour déployer la fondation architecturale SCRIPE.

Le délai de rentabilité (Time to value) est la seule mesure qui compte. Ce guide complet accélère votre équipe d'ingénierie, de l'extraction du référentiel à l'exécution réussie de leur première invocation d'API authentifiée contre une base de données entièrement initialisée en moins de 15 minutes.

## Prérequis Système

| Outil | Version | Objectif |
| --- | --- | --- |
| SDK .NET | 10.0+ | Développement Backend |
| Node.js | 20 LTS+ | Développement Frontend |
| Git | 2.40+ | Contrôle de version + sous-modules |
| IDE | VS Code / Rider / VS 2022 | Édition de code & débogage |
| Docker (facultatif) | 24+ | Développement & déploiement conteneurisés |
| Base de Données | SQL Server / PostgreSQL / Oracle | Persistance des données (SQLite pour dev) |

## Le Démarrage Rapide en 15 Minutes

### Step 1: 1. Vérification de la Chaîne d'Outils (Toolchain)

Assurez-vous que le SDK .NET 10, Node.js 20+, et votre moteur Docker préféré sont installés et globalement accessibles sur votre machine de développement.

### Step 2: 2. Amorçage Automatisé (Bootstrapping)

Exécutez le script d'initialisation propriétaire de SCRIPE. Cela provisionne automatiquement les certificats de développement locaux, exécute les migrations EF Core initiales, et initialise le locataire racine SuperAdmin.

### Step 3: 3. Lancement Simultané des Services

Lancez l'API backend et le frontend Vite + TanStack Router simultanément à l'aide de la topologie Docker Compose fournie ou des profils de lancement de l'IDE natif.

### Step 4: 4. Authentification Cryptographique

Authentifiez-vous via l'interface Swagger ou la collection Postman en utilisant les informations d'identification SuperAdmin générées pour acquérir votre premier JWT.

### Step 5: 5. Génération de Modules

Utilisez la CLI SCRIPE pour générer immédiatement votre premier module métier personnalisé, étendant ainsi de manière transparente l'architecture de base.

## Génération de Votre Premier Contexte Délimité

<!-- Create Your First Module -->
```bash
# 1. Use SCRIPE CLI to scaffold
scripe new-module --name "MyFirstModule"

# 2. Run both backend and frontend
scripe dev

# 3. Navigate to http://localhost:3000/my-first-module
# Your new module is ready with full CRUD!
```

## Topologie de la Solution

<!-- Repository Structure -->
```text
SCRIPE/
├── SCRIPE-Backend/          # .NET 10 backend
│   ├── src/
│   │   ├── Core/            # Domain + Application layers
│   │   ├── Infrastructure/  # EF Core, external services
│   │   └── Presentation/    # Controllers, middleware
│   └── appsettings.json     # Configuration
│
├── SCRIPE-Frontend/         # Vite + TanStack Router frontend
│   ├── src/
│   │   ├── core/            # Shared UI, providers, stores
│   │   ├── modules/         # Feature modules
│   │   └── routes/          # TanStack Router
│   └── package.json
│
└── tools/scripe-cli/        # CLI scaffolding tool
```

## Initialisation de l'Environnement

| Champ | Valeur |
| --- | --- |
| E-mail Admin | admin@scripe.com |
| Mot de passe | Admin@123 |
| Locataire par Défaut | Locataire Racine (Root Tenant) |
| URL API | http://localhost:5000 |
| URL Frontend | http://localhost:3000 |
| Swagger | http://localhost:5000/swagger |

> [!WARNING]
> Important : Ne validez (commit) jamais de chaînes de connexion sensibles ou de secrets JWT dans le contrôle de version. Utilisez toujours Azure Key Vault, AWS Secrets Manager ou HashiCorp Vault pour les déploiements de production.

## Prochaines Étapes Architecturales

1. Configurez votre fournisseur de base de données dans appsettings.json
2. Configurez les paramètres de messagerie pour la livraison des notifications
3. Créez votre premier locataire (tenant) via le panneau d'administration
4. Ajoutez des rôles et des autorisations personnalisés
5. Construisez votre premier module métier avec la CLI
6. Explorez la documentation technique complète pour approfondir

---

## See Also

- [Documentation & Formation Technique](../../commercial-docs/28-support)
- [FAQ](../../commercial-docs/28-support)

