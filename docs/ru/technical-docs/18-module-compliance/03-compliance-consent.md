# Управление согласием

Описание

Управление согласием предоставляет неизменяемую запись состояний согласия пользователя. Для обеспечения высокопроизводительного поиска и юридически защищенного аудита SCRIPE использует архитектуру с двумя таблицами, разделенную на реестр транзакций только для добавления и кэшированное материализованное представление.

> [!NOTE]
> **Управление Согласиями Пользователей**
> 
> Выдача и отзыв согласий протоколируются в режиме append-only с отпечатком устройства, идентификатором цели и версией правил.

## Схема регистрации и проверки согласия

Координирует предварительное согласие, отслеживание правок политик и каскадный отзыв разрешений в смежных системах.

```mermaid
graph TD
    submit(["Отправка согласия"])
    %% submit: Пользователь обновляет свои предпочтения или отправляет форму согласия.
    validate{{"Проверка FluentValidation"}}
    %% validate: Проверяет нормативные ограничения и синтаксис ключа цели.
    ledger(["Добавить в реестр"])
    %% ledger: Записывает неизменяемую транзакцию ConsentRecord, содержащую IP-адрес, пользовательский агент, версию и действие.
    upsert(["Обновить моментальный снимок"])
    %% upsert: Материализует текущее состояние в кэше ConsentSnapshot для высокопроизводительной проверки прав.
    events["События домена"]
    %% events: Публикует события ConsentGrantedEvent или ConsentWithdrawnEvent через MediatR.
    expiry["Задача истечения согласия"]
    %% expiry: Еженедельная фоновая задача анализирует расхождения версий и помечает устаревшие записи для повторного получения согласия.
    submit -->|"отправляет сведения в"| validate
    validate -->|"добавляет транзакцию, если она важна"| ledger
    ledger -->|"обновляет текущее состояние кэша из"| upsert
    upsert -->|"распространяет события в случае успеха"| events
    expiry -->|"помечает RequiresReConsent = true в"| upsert
```

## Цели согласия и настройки

Отслеживание согласия регулируется глобальными профилями и структурными целями согласия, инициализированными при запуске приложения:

| Ключ цели | Правовое основание | Обязательно | Порядок сортировки | Активно |
| --- | --- | --- | --- | --- |
| essential | Договор | True | 1 | True |
| marketing | Согласие | False | 2 | True |
| analytics | Согласие | False | 3 | True |

<!-- AddConsentPurposeCommandValidator.cs -->
```csharp
RuleFor(x => x.RegulationProfileId).NotEmpty().WithMessage("Regulation profile ID is required.");
RuleFor(x => x.Key)
    .NotEmpty().WithMessage("Purpose key is required.")
    .MaximumLength(100).WithMessage("Purpose key must not exceed 100 characters.")
    .Matches(@"^[a-z0-9_\.\-]+$").WithMessage("Purpose key must use lowercase letters, digits, underscores, dots or hyphens.");
RuleFor(x => x.Name)
    .NotEmpty().WithMessage("Purpose name is required.")
    .MaximumLength(200).WithMessage("Purpose name must not exceed 200 characters.");
RuleFor(x => x.LegalBasis)
    .NotEmpty().WithMessage("Legal basis is required.")
    .MaximumLength(100).WithMessage("Legal basis must not exceed 100 characters.");
RuleFor(x => x.SortOrder)
    .GreaterThanOrEqualTo(0).WithMessage("Sort order cannot be negative.");
```

## Двухтабличная архитектура базы данных

Для обеспечения производительности базы данных и целостности аудита соответствия отслеживание согласия отделяет транзакции с интенсивной записью от проверок прав с интенсивным чтением:

<!-- ConsentSnapshotRepository.cs -->
```csharp
public async Task UpsertAsync(ConsentSnapshot snapshot, CancellationToken ct = default)
{
    var existing = await context.Set<ConsentSnapshot>()
        .FirstOrDefaultAsync(s => s.SubjectId == snapshot.SubjectId
                               && s.PurposeId == snapshot.PurposeId
                               && s.TenantId == snapshot.TenantId, ct);
    if (existing is null)
        await context.Set<ConsentSnapshot>().AddAsync(snapshot, ct);
    else
    {
        existing.CurrentAction = snapshot.CurrentAction;
        existing.ConsentVersion = snapshot.ConsentVersion;
        existing.RequiresReConsent = snapshot.RequiresReConsent;
        existing.LastUpdatedAt = snapshot.LastUpdatedAt;
    }
}
```

## Справочник сущностей

В следующих таблицах определены свойства схемы для реестра только для добавления и кэшированных моментальных снимков текущего состояния:

### ConsentRecord (Журнал только для добавления)

| Поле | Тип | Описание |
| --- | --- | --- |
| Id | Guid | Уникальный идентификатор записи. |
| TenantId | Guid | Внешний ключ, ссылающийся на контекст арендатора. |
| SubjectId | Guid | Внешний ключ, ссылающийся на субъекта данных (пользователя). |
| PurposeId | Guid | Внешний ключ, ссылающийся на конфигурацию ConsentPurpose. |
| Action | Enum (Granted/Withdrawn) | Зарегистрированное действие согласия (Предоставлено или Отозвано). |
| RecordedAt | DateTime | Временной штамп, представляющий время транзакции реестра. |
| ConsentVersion | String | Версия документа политики согласия, активная при подаче. |
| IpAddress | String | IP-адрес клиента, захваченный во время записи. |
| UserAgent | String | Пользовательский агент браузера, захваченный во время записи. |
| RegulationBasis | String | Нормативный контекст (GDPR, CCPA), активный при подаче. |
| CollectionMethod | String | Метод сбора согласия (веб-форма, мобильное приложение, API). |

### ConsentSnapshot (Кэшированный моментальный снимок)

| Поле | Тип | Описание |
| --- | --- | --- |
| Id | Guid | Уникальный идентификатор записи. |
| TenantId | Guid | Внешний ключ, ссылающийся на контекст арендатора. |
| SubjectId | Guid | Внешний ключ, ссылающийся на субъекта данных (пользователя). |
| PurposeId | Guid | Внешний ключ, ссылающийся на конфигурацию ConsentPurpose. |
| CurrentAction | Enum (Granted/Withdrawn) | Последний кэшированный статус согласия для субъекта и цели. |
| LastUpdatedAt | DateTime | Временной штамп, представляющий последнее изменение моментального снимка. |
| RequiresReConsent | Boolean | Флаг, указывающий на необходимость повторного согласия из-за обновления версии политики. |
| ConsentVersion | String | Версия документа политики согласия, активная при подаче. |

## Рекомендуемые методы

| Рекомендуемые действия | Нежелательные действия |
| --- | --- |
| ✅ Проверить, что ключ цели соответствует регулярному выражению для строчных букв и цифр. | ❌ Никогда не изменять строки ConsentRecord напрямую во избежание нарушения неизменяемости истории. |
| ✅ Всегда запускать еженедельную задачу ConsentExpiryJob для принудительного повторного согласия при обновлении версий. | ❌ Никогда не выполнять прямые SQL-запросы к ConsentRecord для проверки прав на фронтенде; всегда считывать ConsentSnapshot. |
| ✅ Использовать события MediatR ConsentWithdrawnEvents для ограничения последующей обработки данных. | ❌ Никогда не открывать необработанные конечные точки регистрации согласия без аутентификации. |

## Конечные точки API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | Регистрация явного согласия или отказа пользователя с фиксацией времени и IP. | AdminOrUser | `compliance_consent.manage` |
| `POST` | `/api/v1/compliance/consent/withdraw` | Отозвать ранее предоставленное согласие | AdminOrUser | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/me` | Получение активных параметров согласия аутентифицированного пользователя. | UserOnly | `compliance_consent.view_self` |
| `GET` | `/api/v1/compliance/consent` | Список транзакций согласий арендатора с возможностью фильтрации по целям. | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | Аналитика динамики согласий, коэффициенты участия и распределение по целям. | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [Модуль комплаенса](../../technical-docs/18-module-compliance)
- [Фоновые задачи (Background Jobs)](../../technical-docs/23-infrastructure)

