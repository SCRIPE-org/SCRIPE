# Лаборатория тем (20)

Интерактивный просмотр и выбор 20 визуальных тем для SCRIPE CLI и Studio (/themes).

Theme Lab (/themes) демонстрирует 20 тем SCRIPE с ASCII-баннерами и палитрами, сохраняя выбор через `scripe theme set`.

```mermaid
graph LR
    catalog(["20 тем"])
    preview(["Предпросмотр"])
    persist(["scripe.config.json"])
    catalog -->|"Выбрать"| preview
    preview -->|"Сохранить"| persist
```

## Категории тем

| Категория | Описание |
| --- | --- |
| Flagship | Включает `tri-material` на базе Signal Lime (#C6FF00) и Graphite Slate. |
| Enterprise | Контрастные корпоративные палитры, включая `titanium-cyber`. |
| Cyber | Неоновые темы, например `hyper-neon`. |
| Sports | Темы для платформы Football Academy OS. |
| Minimal | Спокойные палитры с низким контрастом бликов. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe theme list
$ scripe theme current
$ scripe theme preview tri-material
$ scripe theme set tri-material
```

> [!NOTE]
> **Общие настройки**
> 
> Выбор темы обновляет `scripe.config.json` для CLI и Studio.

---

## See Also

- [Документация Plat Diag](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Документация Term Palette](../../technical-docs/24-dev-tools/dt-studio/dt-studio-terminal)
- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

