# Studio de Personnalisation du Login

Personnalisation visuelle de la page de connexion avec 22 mises en page, jetons de design, contrôles de superposition/flou, thèmes clair/sombre, suite d'accessibilité WCAG AA et aperçu en direct isolé — sans aucun code.

Le Studio de Personnalisation du Login de SCRIPE est un puissant éditeur visuel qui permet aux administrateurs de locataires de personnaliser entièrement l'expérience de la page de connexion sans écrire de code. Le studio fournit une interface à panneaux divisés avec des panneaux de configuration à gauche et un aperçu iframe isolé à droite, offrant un retour visuel en temps réel. Le studio comprend 8 onglets de configuration : Apparence, Couleurs, Typographie, Arrière-plan, Superposition, Panneau de Marque, Accessibilité et Avancé. Toutes les modifications sont basées sur des brouillons, nécessitant une publication explicite avant mise en production.

## Vue d'Ensemble du Studio

Le Studio utilise une architecture à panneaux divisés : le panneau gauche contient 8 sections de configuration par onglets (Apparence, Couleurs, Typographie, Arrière-plan, Superposition, Panneau de Marque, Accessibilité, Avancé) tandis que le panneau droit fournit un iframe isolé qui rend la page de connexion avec injection de variables CSS en temps réel via postMessage. Les bascules d'appareils permettent de prévisualiser sur les breakpoints bureau, tablette et mobile.

| Component | Description | Technology |
| --- | --- | --- |
| Configuration Panels | Tabbed sidebar with Appearance, Colors, Typography, Overlay controls | React + Zustand |
| Live Preview | Sandboxed iframe with real-time CSS variable injection | iframe + postMessage |
| Device Toggles | Desktop / Tablet / Mobile responsive preview | CSS resize |
| Draft System | All changes are draft until explicit publish | API + optimistic concurrency |

> [!TIP]
> Toutes les modifications du studio fonctionnent en mode brouillon. La page de connexion en production n'est jamais affectée jusqu'à ce que vous cliquiez explicitement sur Publier. Vous pouvez expérimenter en toute sécurité avec n'importe quelle combinaison de paramètres.

## 22 Mises en Page de Connexion

SCRIPE est livré avec 22 mises en page de connexion prêtes pour la production, organisées en quatre niveaux : les mises en page T1 divisées (6) comportent un panneau de marque dédié à côté du formulaire, les mises en page T2 pleine page (8) utilisent tout le viewport pour des expériences immersives, les mises en page T3 centrées (4) offrent des designs compacts en cartes, et les mises en page T4 spéciales (4) proposent des traitements cinématographiques et artistiques. Chaque mise en page prend en charge des contrôles indépendants d'arrière-plan, de superposition et d'accessibilité.

| # | Layout | Type | Overlay | Branding Panel |
| --- | --- | --- | --- | --- |
| 1 | split-right | Split | ❌ | ✅ |
| 2 | split-left | Split | ❌ | ✅ |
| 3 | centered | Full-page | ❌ | ❌ |
| 4 | branded-full | Full-page | ✅ | ❌ |
| 5 | overlay | Full-page | ✅ | ❌ |
| 6 | simple | Full-page | ❌ | ❌ |
| 7 | magazine | Split | ❌ | ✅ |
| 8 | compact-sidebar | Split | ❌ | ✅ |
| 9 | floating-card | Full-page | ❌ | ❌ |
| 10 | immersive | Full-page | ✅ | ❌ |
| 11 | glass-morphism | Full-page | ✅ | ❌ |
| 12 | corner-card | Full-page | ✅ | ❌ |
| 13 | vertical-split | Split | ❌ | ✅ |
| 14 | diagonal-split | Split | ❌ | ✅ |

> [!NOTE]
> Les mises en page divisées affichent le composant LoginBranding avec des contrôles indépendants de superposition/flou sur le panneau de marque. Les mises en page pleine page appliquent l'arrière-plan et la superposition à l'ensemble du conteneur. Les mises en page centrées et spéciales ont chacune leurs propres stratégies de rendu. Le changement de mise en page préserve toute la configuration — seule la structure de rendu change.

## Pipeline de Jetons de Design

Le système de personnalisation repose sur un pipeline complet de jetons de design. Les paramètres du locataire stockés en JSON sont transformés en jetons de design sémantiques, puis émis comme propriétés CSS personnalisées et injectés dans le DOM en direct. Cette architecture assure un style cohérent et typé sur les 22 mises en page, incluant 23+ règles CSS spécifiques à l'accessibilité.

**Token Pipeline**

```mermaid
graph LR
    store["Tenant Settings (JSON)"]
    tokens(["Design Tokens (24)"])
    css{{"CSS Variables"}}
    dom(["Live DOM"])
    store --> tokens
    tokens --> css
    css --> dom
```

| Token | CSS Variable | Default | Controlled By |
| --- | --- | --- | --- |
| color.primary | --login-primary | hsl(var(--primary)) | Color picker |
| color.background | --login-bg | hsl(var(--background)) | Background tab |
| color.surface | --login-surface | hsl(var(--card)) | Appearance tab |
| overlay.opacity | --login-overlay-opacity | 0.5 | Overlay slider |
| overlay.color | --login-overlay-color | #000000 | Overlay color picker |
| overlay.blur | --login-overlay-blur | 0px | Overlay blur slider |
| spacing.formWidth | --login-form-width | 420px | Spacing controls |
| spacing.cardPadding | --login-card-padding | 32px | Spacing controls |
| radius.card | --login-radius-card | 16px | Radius slider |
| bg.gradient | --login-bg-gradient | none | Background tab |
| bg.image | --login-bg-image | none | Background upload |

## Contrôles d'Arrière-plan & Superposition

Les contrôles d'arrière-plan et de superposition s'adaptent au type de mise en page sélectionné. Les mises en page pleine page appliquent les arrière-plans et superpositions au conteneur wrapper, tandis que les mises en page divisées limitent les arrière-plans au panneau de marque avec des superpositions de section formulaire indépendantes. Les contrôles de superposition incluent couleur, opacité (0–100%) et flou (0–20px).

| Layout Type | Background Image | Overlay Support | Branding Panel |
| --- | --- | --- | --- |
| Full-page (centered, branded-full, overlay, etc.) | On wrapper div | ✅ Where applicable | ❌ |
| Split (split-right, magazine, etc.) | On branding panel only | ✅ On form + branding sections | ✅ Independent controls |

> [!WARNING]
> Pour les mises en page divisées, la superposition est limitée à la section du formulaire et au panneau de marque indépendamment. Les variables CSS avec une valeur de 0 (ex. opacité) sont correctement émises — le système utilise des vérifications != null plutôt que des vérifications de véracité pour éviter de supprimer les valeurs zéro valides.

## Architecture Thème Clair/Sombre

Le Personnalisateur de Login prend en charge des configurations indépendantes pour les modes clair et sombre. Lorsque le mode sombre est activé, un ensemble séparé de variables CSS est émis pour le panneau sombre (--login-dark-*), contrôlant le fond du formulaire, la couleur du texte, le style des champs et la superposition. La bascule mode sombre dans le panneau Apparence permet un contrôle complet du thème sombre sans affecter la configuration claire.

| Feature | Light Mode | Dark Mode |
| --- | --- | --- |
| Color scheme | Default palette | Dark panel overrides |
| Form background | Light surface | Dark surface (--login-dark-form-bg) |
| Text color | Dark text | Light text (--login-dark-text) |
| Input styling | Standard borders | Dark input backgrounds |
| Overlay vars | Standard panel overlay | Separate dark panel overlay vars |

## Panneau de Marque

Le Panneau de Marque (visible dans les mises en page divisées) fournit des contrôles dédiés pour le côté marque de la page de connexion. Il prend en charge un logo personnalisé, le nom de l'entreprise, le texte d'en-tête, le sous-titre et des contrôles indépendants d'arrière-plan/superposition. La superposition du panneau de marque utilise son propre ensemble de variables CSS (--login-panel-overlay-*) pour un contrôle granulaire séparé de la section formulaire.

| Setting | CSS Variable | Description |
| --- | --- | --- |
| Logo URL | --login-branding-logo | Tenant logo displayed in branding panel |
| Company Name | --login-branding-name | Company name text |
| Headline | --login-branding-headline | Login page headline text |
| Subtitle | --login-branding-subtitle | Login page subtitle text |
| Background | Inherited from bg tokens | Background image/gradient/color |
| Overlay | --login-panel-overlay-* | Independent overlay on branding panel |

## Brouillon / Publier / Revenir

Le studio implémente un flux de travail sécurisé Brouillon → Aperçu → Publication utilisant le contrôle de concurrence optimiste. Toutes les modifications sont enregistrées comme brouillons (DraftBrandingJson) jusqu'à ce que l'administrateur les publie explicitement. La publication incrémente le compteur SettingsVersion — les publications concurrentes d'autres administrateurs sont rejetées avec un conflit 409. Toute version publiée peut être restaurée depuis les snapshots du journal d'audit.

**Publish Workflow**

```mermaid
graph TD
    edit["Edit in Studio (Draft)"]
    preview(["Live Preview (iframe)"])
    save{{"Save Draft (API)"}}
    publish(["Publish (version++)"])
    rollback["Rollback (any snapshot)"]
    edit --> preview
    preview --> save
    save --> publish
    publish -->|"If needed"| rollback
```

> [!NOTE]
> La concurrence optimiste empêche la perte de données lors de l'édition simultanée. Si un autre administrateur publie pendant votre édition, votre publication sera rejetée (409), et vous devrez rafraîchir et fusionner vos modifications.

## Mode Sécurisé

Le Mode Sécurisé est un mécanisme de secours d'urgence qui contourne toute la personnalisation de marque du locataire et restaure les paramètres par défaut de la plateforme pour la page de connexion. Lorsque IsSafeMode est défini sur true dans TenantSettings, la page de connexion s'affiche avec le thème SCRIPE par défaut quelle que soit la personnalisation. Cela garantit une expérience de connexion fonctionnelle même si la configuration de marque est corrompue.

## Contrôle d'Accès

La personnalisation du login suit le modèle de contrôle d'accès basé sur les rôles de SCRIPE. L'ouverture du Studio de Personnalisation nécessite la permission branding.manage. Les Administrateurs Système et les Administrateurs de Locataires avec la permission appropriée peuvent éditer et publier. Les administrateurs réguliers ne peuvent basculer que les préférences personnelles comme le mode clair/sombre. L'activation du mode sécurisé est réservée aux Administrateurs Système uniquement.

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
| --- | --- | --- | --- |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Edit login branding | ✅ | ✅ | ❌ |
| Publish changes | ✅ | ✅ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |
| Toggle dark/light | ✅ | ✅ | ✅ |

## Architecture du Module

Le Personnalisateur de Login suit l'architecture modulaire propre standard de SCRIPE avec les couches domaine, données et présentation. La couche présentation contient le composant StylePanel (UI de configuration), LoginPreviewShell (gestion de l'iframe), le AccessibilityPanel (paramètres et profils WCAG) et le hook useLoginBrandingTokens (pipeline token-vers-CSS). Les composants sont extraits au niveau du module pour prévenir les problèmes de perte de focus lors des re-rendus React.

<!-- Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── data/              # API services, repositories
│   ├── domain/            # Entities, types, interfaces
│   └── presentation/
│       ├── components/
│       │   ├── StylePanel.tsx        # Main config panels
│       │   ├── LoginPreviewShell.tsx  # Live preview iframe
│       │   └── ...
│       ├── hooks/
│       │   ├── useLoginBrandingTokens.ts  # Token → CSS pipeline
│       │   └── ...
│       └── views/
│           └── CustomizerView.tsx    # Studio layout
```

> [!TIP]
> Les composants BgControls et PresetDots sont intentionnellement définis au niveau du module (pas en ligne) pour empêcher React de démonter/remonter les champs de saisie lors des re-rendus, ce qui causerait une perte de focus à chaque frappe.

## Chemins et Résolution du Logo

Les éléments de logo du locataire sont stockés dans un répertoire dédié local ou cloud (par défaut: 'FileHost/TenantLogos/') structuré via le schéma de stockage 'tenant-logo'. Les fichiers stockés sont nommés '{TenantCode}_logo.{extension}' pour éviter les conflits de noms et appliquer l'isolation des locataires. Les chemins de requête de logo servis sont routés via '/api/files/tenant-logos/{filename}', qui valide les extensions multimédias (JPG, PNG, WEBP, GIF, SVG) et applique une limite de taille de fichier de 10 Mo.

## Pipeline de Prévisualisation CSS en Direct

Le cadre de prévisualisation en direct de Customizer Studio communique via un canal postMessage sécurisé et validé par origine à l'aide du hook useStudioBridge. Lorsqu'un administrateur modifie un jeton de conception dans le panneau latéral, la fenêtre parente pousse un événement postMessage en temps réel contenant l'objet StudioDraft sérialisé complet. L'iframe de prévisualisation (par exemple LoginPreviewShell) intercepte le message et appelle useLoginBrandingTokens pour mettre à jour instantanément les variables personnalisées CSS (--login-*) sur l'élément document :root, offrant des redessins DOM sans latence sans rechargement complet de la page.

---

## See Also

- [Multi-locataire (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Authentification](../../technical-docs/03-module-identity)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Multi-Page Branding](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)

