# Супермощный детерминированный инструментарий

Увеличьте пропускную способность инженеров на порядок. Проприетарный SCRIPE CLI устраняет архитектурные трения, детерминированно генерируя безупречные топологии Clean Architecture по запросу.

SCRIPE — это не просто фреймворк; это мультипликатор эффективности разработчиков промышленного масштаба. Наш кастомный кроссплатформенный CLI навсегда устраняет необходимость писать бойлерплейт. Мгновенно связывая сложные многослойные зависимости, ваши инженеры сразу переходят от утомительной рутины к агрессивной поставке бизнес-функций.

## Генеративный лексикон

| Синтаксис выполнения | Enterprise концепция | Пример команды |
| --- | --- | --- |
| Module | Мгновенно генерируйте полный Bounded Context (ограниченный контекст) от начала до конца. | pnpm run cli module new HR |
| Entity | Генерируйте математически корректные сущности DDD и их конфигурации. | pnpm run cli entity new HR Employee |
| Command | Создавайте изолированные обработчики мутаций (Create/Update/Delete) в стиле CQRS. | pnpm run cli command new HR CreateEmployee |
| Query | Прозрачно проектируйте оптимизированные для чтения обработчики поиска CQRS. | pnpm run cli query new HR GetEmployees |
| Migration | Автономно компилируйте абстрактные кросс-провайдерные миграции баз данных. | pnpm run cli db migrations add HR Initial |
| Dev | Запускайте всю локальную контейнеризированную микро-инфраструктуру. | pnpm run dev |

## Детерминированный движок скаффолдинга

Устраните архитектурное гниение в зародыше. SCRIPE CLI детерминированно выполняет сложные full-stack операции скаффолдинга — компилируя всё, от изолированных агрегатов Entity Framework до строго типизированных хранилищ Vite + TanStack Router Zustand — в абсолютном физическом соответствии со строгими примитивами Clean Architecture.

### Step 1: 1. Определение целевого домена

Предоставьте CLI только имя Bounded Context. Он немедленно вычислит многослойную структурную топологию, необходимую для размещения новой фичи.

### Step 2: 2. Фаза выполнения Handlebars

Движок последовательно вычисляет 66 встроенных макетов Handlebars. Он динамически парсит пространства имен, ассоциации сущностей и структуру дерева компонентов React без участия человека.

### Step 3: 3. Абсолютное связывание зависимостей

Каждый сгенерированный C#-репозиторий и схема TypeScript Zod автономно регистрируются в глобальных контейнерах внедрения зависимостей (DI), полностью устраняя дрейф конфигурации и исключения `NullReference` во время выполнения.

### Step 4: 4. Немедленная готовность к развертыванию

Через 0.8 секунды CLI завершает работу. Весь сквозной Bounded Context завершен, скомпилирован и активно защищен. Ваши инженеры могут сразу начать писать чистую бизнес-логику.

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

## Доказуемое архитектурное совершенство

| Архитектурная граница | Сгенерированная топология | Включенные функциональные артефакты |
| --- | --- | --- |
| Доменный движок | 2 основных файла | Богатый класс Сущности, агностичный интерфейс спецификации Репозитория. |
| Пайплайн приложения | 4 файла пайплайна | Команда создания + обработчик, запрос списка + обработчик, строгая Fluent Validation. |
| Инфраструктурный слой | 4 конкретных файла | Реализация репозитория, маппинг EF Core, разрешение DI, сидирование разрешений. |
| Слой представления | 5 модульных файлов | Схема Zod, интеграция TanStack Query, View, оркестратор ViewModel, реестр DI. |
| Связующий роутинг | 1 точка входа | Layout TanStack Router и динамический коннектор данных. |

## Неограниченная расширяемость шаблонов

SCRIPE категорически отвергает жесткие ограничения генерации. Вся внутренняя схема управляется 66 глубоко настраиваемыми шаблонами Handlebars, что позволяет вашим ведущим архитекторам переопределять поведение рендеринга на гранулярном уровне. Каждый сгенерированный байт находится под вашим полным контролем.

- 66 независимых файлов Handlebars диктуют точную синтаксическую структуру.
- Математически навязывает Clean Architecture, физически исключая дрейф разработчиков.
- Полностью устраняет когнитивную нагрузку от написания шаблонного кода (бойлерплейта).
- REST-эндпоинты сразу же получают строгую криптографию в рамках тенанта.
- Гранулярный контроль через строгие схемы scripe.config.json.

---

## See Also

- [Чистая Архитектура (Clean Architecture)](../../commercial-docs/25-developer)
- [Дизайн и архитектура API](../../commercial-docs/25-developer)

