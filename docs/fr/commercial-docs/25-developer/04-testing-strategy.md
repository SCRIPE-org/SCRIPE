# Résilience & Tests Automatisés

Une analyse profonde de la pyramide de tests SCRIPE : assertions unitaires CQRS ultra-rapides, intégrations de bases de données Docker éphémères et automatisation impitoyable de l'interface utilisateur avec Playwright.

Un bug d'entreprise en cascade coûte des centaines de milliers de dollars en temps d'arrêt systémique. SCRIPE impose une stratégie de test impitoyable et mathématiquement étanche. Des tests logiques isolés de Clean Architecture à l'automatisation destructrice de navigateurs headless, chaque octet de code est agressivement examiné et certifié avant d'être fusionné (mergé).

## La Pyramide Stratifiée de Certification de Code

### Step 1: Simulation de Bout en Bout (E2E)

Validation du Parcours Complet (UI à BDD)

### Step 2: Intégration Éphémère

Points de terminaison API & SQL Physique

### Step 3: Logique Métier Pure

Couches Domaine + Application

### Step 4: Analyse de Code Statique

Syntaxe, Règles & Types

## Exécution Unitaire Isolée Ultra-Rapide

En adhérant rigoureusement aux principes de la Clean Architecture, la logique métier de SCRIPE reste physiquement isolée des contextes HTTP et des schémas SQL. Votre équipe d'ingénierie peut exécuter instantanément des milliers de suites de tests xUnit contre les Gestionnaires (Handlers) de base et les Entités de Domaine en quelques millisecondes, maximisant ainsi la vélocité des développeurs et la confiance dans le déploiement.

<!-- Example Unit Test -->
```csharp
[Fact]
public async Task Authenticate_WithValidCredentials_ReturnsCryptographicTokenAndTriggersAudit()
{
    // Arrange
    var command = new AuthenticateTenantCommand("admin@enterprise.com", "S3cureP@ssword!");
    var handler = new AuthenticateTenantCommandHandler(
        _mockTenantRepository.Object, 
        _mockTokenGenerator.Object,
        _mockAuditLogger.Object
    );

    // Act
    var result = await handler.Handle(command, CancellationToken.None);

    // Assert
    result.IsSuccess.Should().BeTrue();
    result.Value.AccessToken.Should().NotBeNullOrWhiteSpace();
    
    // Mathematically certify that the Audit Trail was instantly invoked
    _mockAuditLogger.Verify(a => a.LogSecurityEventAsync(
        It.Is<SecurityEvent>(e => e.Type == SecurityEventType.TenantLoginSuccess)
    ), Times.Once);
}
```

## Tests d'Infrastructure Éphémère

Simuler (Mocker) massivement la base de données conduit à de faux positifs dangereux. SCRIPE déploie Testcontainers pour provisionner, exécuter et détruire dynamiquement des instances physiques réelles de PostgreSQL et Redis spécifiquement pour chaque suite de tests. Cela garantit que vos schémas EF Core sont testés sur une véritable infrastructure plutôt que sur des simulations (mocks) en mémoire fragiles.

- WebApplicationFactory pour des tests de pipeline HTTP réalistes
- TestContainers pour des instances de bases de données jetables
- Ensemencement (seeding) de données de test et nettoyage automatiques
- Exécution parallèle des tests avec bases de données isolées
- Simulation d'authentification avec des jetons JWT de test

## Automatisation de Navigateur (E2E) Implacable

Les tests d'acceptation par les utilisateurs (UAT) ne doivent pas reposer sur l'erreur humaine. Nous intégrons Playwright pour lancer des clusters d'exécution Chromium headless. Ces clusters simulent des interactions utilisateurs massives et très complexes—exécutant des flux complets d'intégration multi-tenant, validant l'état des composants React, et s'assurant que l'interface utilisateur reste parfaitement résiliente dans des conditions chaotiques agressives avant que l'assurance qualité (QA) manuelle n'y touche.

## Certitude de Test Mathématique

| Type de Test | Framework | Cible de Couverture | Fréquence d'Exécution |
| --- | --- | --- | --- |
| Unitaire (Backend) | xUnit + AwesomeAssertions | Couches Domaine + Application | À chaque commit |
| Unitaire (Frontend) | Vitest + Testing Library | ViewModels + utilitaires | À chaque commit |
| Intégration | WebApplicationFactory | Points de terminaison API + base de données | À la fusion des PR |
| E2E (Bout en bout) | Playwright | Flux utilisateurs critiques | Chaque nuit / pré-version |
| Analyse Statique | ESLint + TypeScript + Roslyn | 100% de la base de code | À chaque sauvegarde |
| Performance | k6 / Artillery | Tests de charge des endpoints | Pré-version |

## Pipelines de Sécurité & d'Intégrité Continus

Tester sans automatisation absolue est une responsabilité (liability). Le dépôt inclus est livré nativement avec un pipeline GitHub Actions / GitLab CI massivement parallélisé. Il barricade activement la branche `main`, rejetant physiquement tout code qui viole les limites du domaine, échoue aux assertions mathématiques ou déclenche une régression.

### Step 1: 1. Initialisation d'Environnement Stérile

Isolation absolue de l'environnement d'exécution. À chaque Pull Request, le pipeline d'intégration continue (CI) restaure de manière déterministe les chaînes d'outils du compilateur à l'intérieur d'un conteneur Linux stérile et hermétiquement fermé, s'assurant que l'excuse 'ça marche sur ma machine' est mathématiquement éradiquée.

### Step 2: 2. Validation de la Logique Pure

Exécutez la suite xUnit à une vitesse fulgurante en utilisant des référentiels intelligemment simulés (mocked). Cela garantit que la logique métier CQRS pure de la couche Application est examinée et certifiée en quelques millisecondes sans établir de connexion physique à la base de données.

### Step 3: 3. Télémétrie d'Intégration Éphémère

Injectez des bases de données Docker éphémères à l'aide de Testcontainers. Cela garantit que les projections LINQ d'EF Core, les filtres de requête globaux et les migrations physiques de base de données s'exécutent de manière irréprochable sur de véritables moteurs SQL avant de s'autodétruire.

### Step 4: 4. Automatisation Cross-Browser Automatisée

Déclenchez des clusters massifs de navigateurs Playwright. Des travailleurs Chromium (sans interface / headless) s'attaquent sans relche à l'interface utilisateur Vite + TanStack Router compilée, interagissant agressivement avec chaque composant React pour certifier définitivement le parcours utilisateur (user journey) de bout en bout.

> [!TIP]
> Directive Architecturale : Ne visez pas les métriques de vanité. Appliquez une ligne de base absolue de 100 % de couverture pour les Entités de Domaine de base et les Gestionnaires CQRS, en utilisant des clusters d'UI Playwright pour couvrir la surface de Présentation.

---

## See Also

- [Architecture Propre (Clean Architecture)](../../commercial-docs/25-developer)
- [Automatisation CI/CD & DevOps](../../commercial-docs/26-integration)

