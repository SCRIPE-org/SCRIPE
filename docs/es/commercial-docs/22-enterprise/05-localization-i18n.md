# Internacionalización (i18n) Empresarial Global

Alcance global incondicional con soporte profundamente integrado para 7 idiomas y renderizado de matriz impecable de derecha a izquierda (RTL).

El software empresarial global debe hablar el idioma de sus usuarios. SCRIPE ofrece una infraestructura de internacionalización incomparable que no se limita a intercambiar cadenas de texto: remodela fundamentalmente toda la arquitectura de la aplicación para soportar una verdadera localización semántica.

## Alcance Global Inmediato

| Language | Code | Direction | Font | Status |
| --- | --- | --- | --- | --- |
| English | en | LTR | Inter / System | Production |
| Arabic | ar | RTL | Noto Sans Arabic | Production |
| French | fr | LTR | Inter / System | Supported |
| German | de | LTR | Inter / System | Supported |
| Spanish | es | LTR | Inter / System | Supported |
| Chinese | zh | LTR | Noto Sans SC | Supported |
| Japanese | ja | LTR | Noto Sans JP | Supported |

## Matriz Arquitectónica RTL Impecable

No nos limitamos a reflejar el CSS. Las interfaces en árabe y hebreo se han rediseñado estructuralmente. Nuestro sistema de diseño atómico invierte de forma inteligente los márgenes, los rellenos (paddings), los íconos vectoriales y las jerarquías de diseño para proporcionar una experiencia RTL verdaderamente nativa que encanta a los usuarios.

| El Estándar SCRIPE | Las Soluciones Chapuceras de la Competencia |
| --- | --- |
| ✅ Full RTL layout system built from day 1 | ❌ RTL added as CSS overrides after launch |
| ✅ CSS logical properties (margin-inline-start) | ❌ Physical properties (margin-left) cause bugs |
| ✅ Auto-flipping icons and navigation | ❌ Icons and navigation break in RTL |
| ✅ RTL-aware form layouts and validation | ❌ Form layouts misaligned in RTL mode |
| ✅ Bilingual data tables with proper alignment | ❌ Tables render incorrectly for Arabic text |
| ✅ Dynamic font loading per language | ❌ Single font for all languages |

## Renderizado Bilingüe Dinámico

No construya dos aplicaciones separadas. El motor de renderizado bilingüe de SCRIPE intercambia instantáneamente los complejos diseños de la interfaz de usuario, los sistemas de tipografía y el formato de datos basándose por completo en el estado regional activo del usuario autenticado.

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

## Localización Profunda del Backend

El motor de localización penetra profundamente en el backend. Los mensajes de excepción, los errores de validación y los registros de auditoría se traducen dinámicamente a través de localizadores de cadenas de .NET especializados antes de llegar a la superficie de la API.

### globe Plantillas Conscientes del Contexto

Los correos electrónicos y las exportaciones a PDF se renderizan automáticamente en el idioma específico y el diseño direccional del destinatario de destino.

### zap Vistas Previas de Traducción en Vivo

Los desarrolladores pueden visualizar instantáneamente los diseños LTR y RTL uno al lado del otro durante el desarrollo local mediante el reemplazo de módulos en caliente (HMR).

## Traducciones de UI de Latencia Cero

El frontend de Vite + TanStack Router aprovecha un proveedor de traducción altamente optimizado y guiado por el contexto. Carga dinámicamente diccionarios JSON altamente compartimentados, asegurando el cambio de idioma con latencia cero sin incurrir en penalizaciones masivas en el tamaño del paquete.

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

- [Reactividad en Tiempo Real](../../commercial-docs/22-enterprise)
- [Plantillas de Mensajes Dinámicas](../../commercial-docs/22-enterprise)

