# Студия Кастомизации Логина

Визуальная настройка страницы входа с 22 макетами, дизайн-токенами, управлением наложением/размытием, светлой/тёмной темами, комплектом доступности WCAG AA и изолированным предпросмотром в реальном времени — без единой строки кода.

Студия Кастомизации Логина SCRIPE — это мощный визуальный редактор, позволяющий администраторам тенантов полностью настраивать страницу входа без написания кода. Студия предоставляет разделённый интерфейс с панелями конфигурации слева и изолированным iframe-предпросмотром справа для визуальной обратной связи в реальном времени. Студия включает 8 вкладок конфигурации: Внешний вид, Цвета, Типографика, Фон, Наложение, Панель бренда, Доступность и Расширенные. Все изменения основаны на черновиках, требующих явной публикации перед выходом в продакшен.

## Обзор Студии

Студия использует архитектуру с разделёнными панелями: левая панель содержит 8 вкладок конфигурации (Внешний вид, Цвета, Типографика, Фон, Наложение, Панель бренда, Доступность, Расширенные), а правая панель предоставляет изолированный iframe, отображающий страницу входа с живой инъекцией CSS-переменных через postMessage. Переключатели устройств позволяют предпросмотр на брейкпоинтах десктопа, планшета и мобильного.

| Component | Description | Technology |
| --- | --- | --- |
| Configuration Panels | Tabbed sidebar with Appearance, Colors, Typography, Overlay controls | React + Zustand |
| Live Preview | Sandboxed iframe with real-time CSS variable injection | iframe + postMessage |
| Device Toggles | Desktop / Tablet / Mobile responsive preview | CSS resize |
| Draft System | All changes are draft until explicit publish | API + optimistic concurrency |

> [!TIP]
> Все изменения в студии работают в режиме черновика. Рабочая страница входа никогда не затрагивается, пока вы явно не нажмёте Опубликовать. Вы можете безопасно экспериментировать с любой комбинацией настроек.

## 22 Макета Входа

SCRIPE поставляется с 22 готовыми к продакшену макетами входа в четырёх уровнях: T1 разделённые макеты (6) имеют выделенную панель бренда рядом с формой входа, T2 полностраничные макеты (8) используют весь viewport для иммерсивного входа, T3 центрированные макеты (4) предлагают компактные дизайны на основе карточек, T4 специальные макеты (4) предоставляют кинематографические и художественные обработки. Каждый макет поддерживает независимые настройки фона, наложения и доступности.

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
> Разделённые макеты отображают компонент LoginBranding с независимым управлением наложением/размытием на панели бренда. Полностраничные макеты применяют фон и наложение ко всему контейнеру. Центрированные и специальные макеты имеют собственные стратегии рендеринга. Переключение макетов сохраняет всю конфигурацию — меняется только структура рендеринга.

## Пайплайн Дизайн-Токенов

Система кастомизации построена на комплексном пайплайне дизайн-токенов. Настройки тенанта, хранящиеся в JSON, преобразуются в семантические дизайн-токены, которые затем выпускаются как CSS-переменные и инъецируются в живой DOM. Эта архитектура обеспечивает консистентное, типобезопасное стилевое оформление по всем 22 макетам, включая 23+ CSS-правил, специфичных для доступности.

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

## Управление Фоном и Наложением

Элементы управления фоном и наложением адаптируются в зависимости от выбранного типа макета. Полностраничные макеты применяют фоны и наложения к контейнеру-обёртке, а разделённые макеты ограничивают фоны панелью бренда с независимыми наложениями секции формы. Управление наложением включает цвет, прозрачность (0–100%) и размытие (0–20px).

| Layout Type | Background Image | Overlay Support | Branding Panel |
| --- | --- | --- | --- |
| Full-page (centered, branded-full, overlay, etc.) | On wrapper div | ✅ Where applicable | ❌ |
| Split (split-right, magazine, etc.) | On branding panel only | ✅ On form + branding sections | ✅ Independent controls |

> [!WARNING]
> Для разделённых макетов наложение ограничено секцией формы и панелью бренда независимо. CSS-переменные со значением 0 (напр. прозрачность) корректно выпускаются — система использует проверки != null вместо проверок на истинность для предотвращения удаления валидных нулевых значений.

## Архитектура Светлой/Тёмной Темы

Кастомизатор Логина поддерживает независимые конфигурации для светлого и тёмного режимов. При включении тёмного режима выпускается отдельный набор CSS-переменных для тёмной панели (--login-dark-*), управляющий фоном формы, цветом текста, стилем полей и наложением. Переключатель тёмного режима во вкладке Внешний вид обеспечивает полный контроль над тёмной темой без влияния на светлую конфигурацию.

| Feature | Light Mode | Dark Mode |
| --- | --- | --- |
| Color scheme | Default palette | Dark panel overrides |
| Form background | Light surface | Dark surface (--login-dark-form-bg) |
| Text color | Dark text | Light text (--login-dark-text) |
| Input styling | Standard borders | Dark input backgrounds |
| Overlay vars | Standard panel overlay | Separate dark panel overlay vars |

## Панель Бренда

Панель Бренда (видна в разделённых макетах) предоставляет выделенные элементы управления для брендовой стороны страницы входа. Поддерживает пользовательский логотип, название компании, текст заголовка, подзаголовок и независимые элементы управления фоном/наложением. Наложение панели бренда использует собственный набор CSS-переменных (--login-panel-overlay-*) для гранулярного управления отдельно от секции формы.

| Setting | CSS Variable | Description |
| --- | --- | --- |
| Logo URL | --login-branding-logo | Tenant logo displayed in branding panel |
| Company Name | --login-branding-name | Company name text |
| Headline | --login-branding-headline | Login page headline text |
| Subtitle | --login-branding-subtitle | Login page subtitle text |
| Background | Inherited from bg tokens | Background image/gradient/color |
| Overlay | --login-panel-overlay-* | Independent overlay on branding panel |

## Черновик / Публикация / Откат

Студия реализует безопасный рабочий процесс Черновик → Предпросмотр → Публикация с оптимистичным контролем конкурентности. Все изменения сохраняются как черновики (DraftBrandingJson) до явной публикации администратором. Публикация инкрементирует счётчик SettingsVersion — конкурентные публикации от других администраторов отклоняются с конфликтом 409. Любая ранее опубликованная версия может быть откачена из снимков журнала аудита.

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
> Оптимистичный контроль конкурентности предотвращает потерю данных при одновременном редактировании. Если другой администратор опубликует во время вашего редактирования, ваша публикация будет отклонена (409), и вам нужно будет обновить и объединить ваши изменения.

## Безопасный Режим

Безопасный Режим — это аварийный механизм отката, который обходит все настройки бренда тенанта и восстанавливает значения по умолчанию платформы для страницы входа. Когда IsSafeMode установлен в true в TenantSettings, страница входа отображается с темой SCRIPE по умолчанию независимо от любой кастомизации. Это гарантирует рабочий вход даже при повреждении конфигурации бренда.

## Контроль Доступа

Кастомизация логина следует модели контроля доступа на основе ролей SCRIPE. Открытие Студии Кастомизации требует разрешения branding.manage. Системные администраторы и администраторы тенантов с соответствующим разрешением могут редактировать и публиковать. Обычные администраторы могут только переключать личные предпочтения (светлый/тёмный режим). Активация безопасного режима ограничена только системными администраторами.

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
| --- | --- | --- | --- |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Edit login branding | ✅ | ✅ | ❌ |
| Publish changes | ✅ | ✅ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |
| Toggle dark/light | ✅ | ✅ | ✅ |

## Архитектура Модуля

Кастомизатор Логина следует стандартной модульной чистой архитектуре SCRIPE с уровнями домена, данных и представления. Уровень представления содержит компонент StylePanel (UI конфигурации), LoginPreviewShell (управление iframe), AccessibilityPanel (настройки и профили WCAG) и хук useLoginBrandingTokens (пайплайн токен-в-CSS). Компоненты извлечены на уровень модуля для предотвращения проблем потери фокуса при ре-рендерах React.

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
> Компоненты BgControls и PresetDots намеренно определены на уровне модуля (не inline), чтобы предотвратить размонтирование/ремонтирование полей ввода React при ре-рендерах, что вызвало бы потерю фокуса при каждом нажатии клавиши.

## Пути и Разрешение Логотипа

Логотипы арендаторов хранятся в специальном локальном или облачном каталоге (по умолчанию: 'FileHost/TenantLogos/'), структурированном по схеме хранения файлов 'tenant-logo'. Сохраненные файлы именуются как '{TenantCode}_logo.{extension}' для предотвращения конфликтов имен и обеспечения изоляции арендаторов. Пути запросов к логотипам направляются через '/api/files/tenant-logos/{filename}', что валидирует расширения файлов (JPG, PNG, WEBP, GIF, SVG) и ограничивает максимальный размер файла 10 МБ.

## Конвейер Интерактивного Просмотра CSS

Фрейм интерактивного просмотра в Customizer Studio взаимодействует через безопасный канал postMessage с валидацией источника с помощью хука useStudioBridge. Когда администратор изменяет любой токен дизайна в боковой панели, родительское окно отправляет событие postMessage в реальном времени, содержащее полный сериализованный объект StudioDraft. Ифрейм предварительного просмотра (например, LoginPreviewShell) перехватывает сообщение и вызывает useLoginBrandingTokens для мгновенного обновления пользовательских переменных CSS (--login-*) в элементе document :root, обеспечивая отрисовку DOM с нулевой задержкой без перезагрузки всей страницы.

---

## See Also

- [Мультитенантность (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Аутентификация](../../technical-docs/03-module-identity)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Multi-Page Branding](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)

