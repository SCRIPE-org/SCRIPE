# Mondialisation (i18n) d'Entreprise Globale

Une portée mondiale sans compromis avec une prise en charge profondément intégrée de 7 langues et un rendu matriciel parfait de droite à gauche (RTL).

Un logiciel d'entreprise mondial doit parler la langue de ses utilisateurs. SCRIPE fournit une infrastructure d'internationalisation (i18n) inégalée qui ne se contente pas d'échanger des chaînes de texte—elle remodèle fondamentalement toute l'architecture de l'application pour prendre en charge une véritable localisation sémantique.

## Portée Mondiale Immédiate

| Language | Code | Direction | Font | Status |
| --- | --- | --- | --- | --- |
| English | en | LTR | Inter / System | Production |
| Arabic | ar | RTL | Noto Sans Arabic | Production |
| French | fr | LTR | Inter / System | Supported |
| German | de | LTR | Inter / System | Supported |
| Spanish | es | LTR | Inter / System | Supported |
| Chinese | zh | LTR | Noto Sans SC | Supported |
| Japanese | ja | LTR | Noto Sans JP | Supported |

## Matrice Architecturale RTL Impeccable

Nous ne nous sommes pas contentés d'inverser le CSS. Les interfaces en arabe et en hébreu sont structurellement repensées. Notre système de conception atomique inverse intelligemment les marges, les remplissages (paddings), les icônes vectorielles et les hiérarchies de mise en page pour offrir une expérience RTL véritablement native qui ravit les utilisateurs.

| Le Standard SCRIPE | Les Solutions Bricolées de la Concurrence |
| --- | --- |
| ✅ Full RTL layout system built from day 1 | ❌ RTL added as CSS overrides after launch |
| ✅ CSS logical properties (margin-inline-start) | ❌ Physical properties (margin-left) cause bugs |
| ✅ Auto-flipping icons and navigation | ❌ Icons and navigation break in RTL |
| ✅ RTL-aware form layouts and validation | ❌ Form layouts misaligned in RTL mode |
| ✅ Bilingual data tables with proper alignment | ❌ Tables render incorrectly for Arabic text |
| ✅ Dynamic font loading per language | ❌ Single font for all languages |

## Rendu Bilingue Dynamique

Ne créez pas deux applications distinctes. Le moteur de rendu bilingue de SCRIPE échange instantanément les mises en page complexes de l'interface utilisateur, les systèmes de typographie et le formatage des données entièrement en fonction de l'état régional (locale) actif de l'utilisateur authentifié.

<!-- Bilingual Entity Pattern -->
```csharp
public class Department : AuditableEntity
{
    public string NameEn { get; set; }   // "Human Resources"
    public string NameAr { get; set; }   // "الموارد البشرية"
    
    // Auto-resolve based on current language context
    public string GetLocalizedName(string lang) =>
        lang == "ar" ? NameAr : NameEn;
}
```

## Localisation Profonde du Backend

Le moteur de localisation pénètre profondément dans le backend. Les messages d'exception, les erreurs de validation et les journaux d'audit sont traduits dynamiquement via des localisateurs de chaînes .NET spécialisés avant même d'atteindre la surface de l'API.

### globe Modèles Sensibles au Contexte

Les e-mails et les exports PDF s'affichent automatiquement dans la langue spécifique et la disposition directionnelle du destinataire cible.

### zap Aperçus de Traduction en Direct

Les développeurs peuvent visualiser instantanément les dispositions LTR et RTL côte à côte pendant le développement local grce au remplacement de module à chaud (HMR).

## Traductions d'UI à Latence Zéro

Le frontend Vite + TanStack Router exploite un fournisseur de traduction hautement optimisé et axé sur le contexte. Il charge dynamiquement des dictionnaires JSON hautement compartimentés, assurant un changement de langue à latence zéro sans encourir de pénalités massives sur la taille du bundle.

<!-- Frontend Language Context Usage -->
```typescript
// Any component can access localization
const { t, language, direction, setLanguage } = Language();

return (
  <div dir={direction}>
    <h1>{t('dashboard.title')}</h1>
    <p>{t('dashboard.welcome', { name: user.name })}</p>
    <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}>
      {language === 'ar' ? 'English' : 'العربية'}
    </button>
  </div>
);
```

---

## See Also

- [Réactivité en Temps Réel](../../commercial-docs/22-enterprise)
- [Modèles de Messages Dynamiques](../../commercial-docs/22-enterprise)

