# Отказоустойчивая инфраструктура Email

Асинхронная доставка транзакционных писем на основе очередей с богатыми настраиваемыми шаблонами Scriban.

Транзакционные коммуникации никогда не должны блокировать API-запрос. SCRIPE включает систему отправки на основе паттерна outbox и очередей, использующую фоновые воркеры (background workers), чтобы гарантировать сверхбыструю, надежную доставку email через стандартный SMTP или прямые REST API (SendGrid, Mailgun).

## Транзакционный пайплайн

**Email Delivery Pipeline**

```mermaid
graph LR
    trigger["Business Event"]
    resolve(["Resolve Template"])
    render(["Scriban Render"])
    queue{{"Channel Queue"}}
    send(["SMTP / SendGrid"])
    retry["Retry on Failure"]
    trigger --> resolve
    resolve --> render
    render --> queue
    queue --> send
    send -->|"Failed"| retry
```

## Агностичные провайдеры транспорта

| Provider | Configuration | Use Case |
| --- | --- | --- |
| SMTP | Host, port, credentials | Self-hosted, on-premise |
| SendGrid | API key | Cloud, high-volume delivery |
| Mailgun | API key + domain | Developer-friendly API |
| Amazon SES | Access key + region | AWS infrastructure |
| Custom | Implement IEmailSender | Any provider via adapter |

## Интеллектуальные шаблоны Scriban

Пишите логику прямо внутри ваших email-макетов. Используя молниеносный язык шаблонов Scriban, вы можете выполнять условные блоки if/else, итерироваться по элементам и идеально форматировать даты, не допуская утечки бизнес-логики в слой приложения.

| Feature | Description |
| --- | --- |
| Scriban engine | Full Liquid-compatible templating with loops, conditions, filters |
| Bilingual | Arabic and English templates with automatic language detection |
| Placeholder validation | Schema-validated variables prevent runtime template errors |
| Live preview | WYSIWYG editor with real-time rendering in the admin panel |
| Version history | Track template changes with rollback capability |

## Фичи Enterprise-доставки

### zap Фоновые отправки

API отвечают строго менее чем за 50 мс, в то время как тяжелые манипуляции со строками и внешние сетевые вызовы делегируются постоянным фоновым сервисам.

### globe Двуязычный роутинг шаблонов

Автоматически определяйте локаль тенанта и отправляйте глубоко персонализированные HTML-письма на арабском (RTL) или английском (LTR) из строго категоризированных шаблонов.

### shield Экспоненциальная задержка (Exponential Backoff)

Изящно обрабатывайте временные сетевые сбои или лимиты запросов от внешних провайдеров с помощью встроенных, настраиваемых и отказоустойчивых политик повторных попыток.

### bar-chart Аудит и трекинг доставки

Записывайте ID отправки, точный timestamp и ответ провайдера для каждого отправленного письма, создавая неопровержимый audit trail.

## Динамические конфигурации SMTP

<!-- Email Configuration -->
```json
{
  "EmailSettings": {
    "Provider": "smtp",
    "FromEmail": "no-reply@scripe.com",
    "FromName": "SCRIPE Platform",
    "Smtp": {
      "Host": "smtp.office365.com",
      "Port": 587,
      "EnableSsl": true
    },
    "RetryPolicy": {
      "MaxRetries": 3,
      "BackoffSeconds": [30, 120, 600]
    }
  }
}
```

---

## See Also

- [Высоконагруженная диспетчеризация Webhook'ов](../../commercial-docs/16-integration)
- [Динамическая шаблонизация сообщений](../../commercial-docs/12-enterprise)

