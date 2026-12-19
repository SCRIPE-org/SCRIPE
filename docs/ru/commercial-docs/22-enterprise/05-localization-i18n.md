# Глобальная Enterprise интернационализация (i18n)

Бескомпромиссный глобальный охват с глубоко интегрированной поддержкой 7 языков и безупречным матричным рендерингом Right-to-Left (RTL).

Глобальное enterprise-ПО должно говорить на языке своих пользователей. SCRIPE предоставляет непревзойденную инфраструктуру интернационализации, которая не просто заменяет текстовые строки — она фундаментально перестраивает всю архитектуру приложения для поддержки истинной семантической локализации.

## Мгновенный глобальный охват

| Language | Code | Direction | Font | Status |
| --- | --- | --- | --- | --- |
| English | en | LTR | Inter / System | Production |
| Arabic | ar | RTL | Noto Sans Arabic | Production |
| French | fr | LTR | Inter / System | Supported |
| German | de | LTR | Inter / System | Supported |
| Spanish | es | LTR | Inter / System | Supported |
| Chinese | zh | LTR | Noto Sans SC | Supported |
| Japanese | ja | LTR | Noto Sans JP | Supported |

## Безупречная RTL архитектурная матрица

Мы не просто отзеркалили CSS. Арабский и ивритские интерфейсы архитектурно переработаны. Наша атомарная дизайн-система интеллектуально реверсирует марджины, паддинги, векторные иконки и иерархию лейаутов, чтобы обеспечить по-настоящему нативный RTL-опыт, который радует пользователей.

| Стандарт SCRIPE | Костыльные решения конкурентов |
| --- | --- |
| ✅ Full RTL layout system built from day 1 | ❌ RTL added as CSS overrides after launch |
| ✅ CSS logical properties (margin-inline-start) | ❌ Physical properties (margin-left) cause bugs |
| ✅ Auto-flipping icons and navigation | ❌ Icons and navigation break in RTL |
| ✅ RTL-aware form layouts and validation | ❌ Form layouts misaligned in RTL mode |
| ✅ Bilingual data tables with proper alignment | ❌ Tables render incorrectly for Arabic text |
| ✅ Dynamic font loading per language | ❌ Single font for all languages |

## Динамический двуязычный рендеринг

Не создавайте два разных приложения. Двуязычный движок рендеринга SCRIPE мгновенно переключает сложные UI-лейауты, типографику и форматирование данных, основываясь исключительно на активной локали (locale) аутентифицированного пользователя.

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

## Глубокая локализация бэкенда

Движок локализации глубоко проникает в бэкенд. Сообщения об исключениях (exceptions), ошибки валидации и логи аудита динамически переводятся через специализированные .NET string localizers еще до того, как достигнут уровня API.

### globe Контекстно-осведомленные шаблоны

Emails и PDF-экспорты автоматически рендерятся на специфическом языке и в правильном направлении текста для целевого получателя.

### zap Live-превью переводов

Разработчики могут мгновенно визуализировать как LTR, так и RTL макеты бок о бок во время локальной разработки с помощью hot-module replacement (HMR).

## Переводы UI с нулевой задержкой (Zero-Latency)

Фронтенд на Vite + TanStack Router использует высокооптимизированный, контекстно-зависимый провайдер переводов. Он динамически подгружает строго изолированные (compartmentalized) JSON-словари, обеспечивая переключение языков с нулевой задержкой без огромных штрафов к размеру бандла (bundle size).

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

- [Реактивность в реальном времени (Real-Time)](../../commercial-docs/22-enterprise)
- [Динамическая шаблонизация сообщений](../../commercial-docs/22-enterprise)

