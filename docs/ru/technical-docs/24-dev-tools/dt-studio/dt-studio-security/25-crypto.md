# Студия криптографии

Мониторинг keyring, статус Magic Frame v2, ротация ключей и rewrap без простоя (/crypto).

Страница криптографии (/crypto) отображает состояние keyring (`AES-256-GCM + HKDF-SHA256`), активную версию ключа и управление перешифрованием.

```mermaid
graph LR
    keyring(["Keyring"])
    rotate{{"Ротация"}}
    rewrap(["Пакетный Rewrap"])
    verify(["Проверка"])
    keyring -->|"Ротировать"| rotate
    rotate -->|"Перешифровать"| rewrap
    rewrap -->|"Проверить"| verify
```

## Элементы страницы

| Компонент | Поведение |
| --- | --- |
| Карточки метрик | Показывают активный ID ключа, `Magic Frame v2`, число записей и провайдер БД. |
| KeyringTable | Таблица версий ключей, статусов, алгоритмов и маскированных отпечатков. |
| Ротация ключа платформы | Выполняет `scripe crypto rotate --platform`. |
| RewrapJobMonitor | Выполняет `scripe crypto rewrap --batch 500` без простоя. |

<!-- Equivalent CLI & Engine Endpoints -->
```bash
# Engine status endpoint:
GET /api/crypto/status

# Equivalent CLI lifecycle:
$ scripe crypto status --json
$ scripe crypto rotate --platform
$ scripe crypto rewrap --batch 500
$ scripe crypto verify
```

> [!NOTE]
> **Без открытых ключей**
> 
> Материал ключей всегда маскируется (`materialMasked`) в ответах API.

---

## See Also

- [Документация Enterprise Crypto](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Документация Crypto Envelope](../../technical-docs/24-dev-tools/dt-cli/dt-cli-security)
- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

