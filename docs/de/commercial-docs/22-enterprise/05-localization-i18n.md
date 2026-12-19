# Globale Enterprise i18n

Kompromisslose globale Reichweite mit tief integriertem Support für 7 Sprachen und makellosem Right-to-Left (RTL) Matrix-Rendering.

Globale Enterprise-Software muss die Sprache ihrer Benutzer sprechen. SCRIPE liefert eine beispiellose Internationalisierungsinfrastruktur, die nicht nur Text-Strings austauscht – sie formt die gesamte Anwendungsarchitektur grundlegend um, um eine echte semantische Lokalisierung zu unterstützen.

## Sofortige globale Reichweite

| Language | Code | Direction | Font | Status |
| --- | --- | --- | --- | --- |
| English | en | LTR | Inter / System | Production |
| Arabic | ar | RTL | Noto Sans Arabic | Production |
| French | fr | LTR | Inter / System | Supported |
| German | de | LTR | Inter / System | Supported |
| Spanish | es | LTR | Inter / System | Supported |
| Chinese | zh | LTR | Noto Sans SC | Supported |
| Japanese | ja | LTR | Noto Sans JP | Supported |

## Makellose RTL-Architektur-Matrix

Wir spiegeln nicht einfach nur das CSS. Arabische und hebräische Schnittstellen sind strukturell neu aufgebaut. Unser atomares Designsystem kehrt Ränder (Margins), Abstände (Paddings), Vektor-Icons und Layout-Hierarchien intelligent um, um ein wirklich natives RTL-Erlebnis zu bieten, das Benutzer begeistert.

| Der SCRIPE-Standard | Die hackigen Fixes der Konkurrenz |
| --- | --- |
| ✅ Full RTL layout system built from day 1 | ❌ RTL added as CSS overrides after launch |
| ✅ CSS logical properties (margin-inline-start) | ❌ Physical properties (margin-left) cause bugs |
| ✅ Auto-flipping icons and navigation | ❌ Icons and navigation break in RTL |
| ✅ RTL-aware form layouts and validation | ❌ Form layouts misaligned in RTL mode |
| ✅ Bilingual data tables with proper alignment | ❌ Tables render incorrectly for Arabic text |
| ✅ Dynamic font loading per language | ❌ Single font for all languages |

## Dynamisches zweisprachiges Rendering

Bauen Sie keine zwei separaten Anwendungen. Die zweisprachige Rendering-Engine von SCRIPE tauscht komplexe UI-Layouts, Typografiesysteme und Datenformatierungen basierend auf dem aktiven Locale-Status des authentifizierten Benutzers sofort aus.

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

## Tiefgreifende Backend-Lokalisierung

Die Lokalisierungs-Engine dringt tief ins Backend ein. Ausnahme-Meldungen, Validierungsfehler und Audit-Logs werden über spezialisierte .NET String Localizer dynamisch übersetzt, bevor sie jemals die API-Oberfläche erreichen.

### globe Kontextbewusste Vorlagen

E-Mails und PDF-Exporte werden automatisch in der spezifischen Sprache und dem direktionalen Layout des Ziel-Empfängers gerendert.

### zap Live-Übersetzungsvorschauen

Entwickler können sowohl LTR- als auch RTL-Layouts während der lokalen Entwicklung mithilfe von Hot-Module Replacement sofort nebeneinander visualisieren.

## Latenzfreie UI-Übersetzungen

Das Vite + TanStack Router-Frontend nutzt einen hochoptimierten, kontextgesteuerten Übersetzungs-Provider. Er lädt hochgradig partitionierte JSON-Wörterbücher dynamisch und gewährleistet so latenzfreie Sprachwechsel ohne massive Einbußen bei der Bundle-Größe.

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

- [Echtzeit-Reaktivität](../../commercial-docs/22-enterprise)
- [Dynamisches Nachrichten-Templating](../../commercial-docs/22-enterprise)

