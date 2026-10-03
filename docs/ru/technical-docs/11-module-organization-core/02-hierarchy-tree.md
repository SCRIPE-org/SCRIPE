# Многоуровневая структура организации

Юридические лица, стратегические бизнес-единицы, региональные филиалы и спортивные комплексы.

Organization Core формирует генеральную структуру предприятия на 5 взаимосвязанных уровнях управления.

> [!NOTE]
> **Строгая изоляция областей видимости**
> 
> Любая операционная запись строго наследует границы полномочий своего родительского узла.

## 5-уровневая организационная иерархия

Холдинг -> Юридическое лицо -> Бизнес-единица -> Региональный филиал -> Физический комплекс.

<!-- 5-Tier Organizational Hierarchy Structure -->
```text
Level 1: Legal Entity [Acme Holding Corp, Delaware LLC]
└── Level 2: Branch [Europe Regional Hub - London]
    └── Level 3: Department [Sports & Athletics Facilities]
        └── Level 4: Business Unit [Olympic Stadium Complex]
            └── Level 5: Operational Team [Groundskeeping & Court Prep]
```

## Налоговая и территориальная юрисдикция

Привязка юрлиц к ИНН/КПП, плательщикам НДС и коммерческим регистрационным округам.

## API организационной структуры

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/organization-core/branches` | Получить список действующих филиалов юрлица | Bearer JWT | `org.branches.view` |
| `POST` | `/api/v1/organization-core/legal-entities` | Запросить конфигурации зарегистрированных юридических лиц | Bearer JWT | `org.entities.manage` |

---

## See Also

- [Модуль Organization Core](../../technical-docs/11-module-organization-core)
- [Кросс-филиальное управление и делегирование](../../technical-docs/11-module-organization-core)

