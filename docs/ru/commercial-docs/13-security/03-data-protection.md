# Защита данных и конфиденциальность

Криптографические гарантии, стратегии шифрования в состоянии покоя (at-rest) и комплексные средства контроля конфиденциальности.

Защита данных пользователей имеет первостепенное значение. NEXORA применяет стратегии глубокой защиты (defense-in-depth), используя криптографию военного уровня и логические барьеры для гарантии того, что несанкционированный доступ к данным математически невозможен.

## End-to-End архитектура шифрования

| Layer | Type | Implementation |
| --- | --- | --- |
| Transport | TLS 1.3 | All API requests encrypted in transit |
| At Rest | AES-256 | Database TDE (transparent data encryption) |
| Field Level | AES-256-CBC | Sensitive fields encrypted individually |
| ID Parameters | AES encryption | All entity IDs encrypted in URLs |
| Tokens | RS256 | JWT tokens with asymmetric signing |
| Passwords | Bcrypt | One-way hashing with configurable work factor |

## Строгая проекция данных

Остановите over-fetching. Наш динамический маппинг проекций гарантирует, что API запрашивает и сериализует только те точные столбцы, которые запросил фронтенд, предотвращая случайную утечку чувствительных бэкенд-полей (например, хешей паролей или данных о зарплате).

<!-- Field Projection Configuration -->
```json
{
  "role": "HR_Viewer",
  "projections": {
    "Employee": {
      "hidden": ["salary", "ssn", "bankAccount", "medicalInfo"],
      "masked": ["phone", "email"],
      "readOnly": ["department", "position"]
    }
  }
}

// API Response for HR_Viewer role:
{
  "name": "John Doe",
  "department": "Engineering",
  "phone": "***-***-4567",     // Masked
  "email": "j***@company.com"  // Masked
  // salary, ssn, bankAccount, medicalInfo → not present
}
```

## Непробиваемая защита от CSRF

Остановите межсайтовые атаки прямо на корню. Все изменяющие API-эндпоинты требуют криптографических анти-forgery токенов. Автоматически связывая CSRF-утверждения с JWT пользователя и защищенными SameSite cookie, NEXORA полностью устраняет векторы межсайтовой подделки запросов.

## Предотвращение Replay-атак

Благодаря строгой валидации nonce в JWT, срока действия токенов и криптографически подписанных временных меток (timestamps), наш API Gateway автоматически отклоняет перехваченные или продублированные payload'ы запросов.

<!-- Anti-Replay Protection Flow -->
```text
Client                         Server
  │                               │
  │  Generate Nonce + Timestamp   │
  │  ──────────────────────────>  │
  │                               │  1. Check timestamp within window
  │                               │  2. Check nonce not seen before
  │                               │  3. Store nonce in sliding window
  │                               │  4. Process request
  │  <──────────────────────────  │
  │         Response              │
  │                               │
  │  Replay same request          │
  │  ──────────────────────────>  │
  │                               │  ✗ Nonce already used → 409 Conflict
  │  <──────────────────────────  │
  │     409 Conflict              │
```

## Генерация непрозрачных ID

Мы используем надежные последовательные UUID (v7) и Hashids, чтобы легко угадываемые последовательные ID не выдавали скорость роста бизнеса. Идентификаторы объектов изначально обфусцированы и отделены от физической идентификации в БД.

| Aspect | Without ID Encryption | With ID Encryption |
| --- | --- | --- |
| URL example | /api/users/42 | /api/users/aGVsbG8gd29ybGQ= |
| Parameter tampering | Easy: change 42 to 43 | Impossible: encrypted |
| Data enumeration | Trivial: iterate 1, 2, 3... | Prevented: non-sequential |
| Information leakage | Reveals total record count | No count information |

---

## See Also

- [Позиция безопасности (Posture) Zero-Trust](../../commercial-docs/13-security)
- [Безопасность периметра и инфраструктуры](../../commercial-docs/13-security)

