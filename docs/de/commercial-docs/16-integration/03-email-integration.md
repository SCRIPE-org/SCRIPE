# Resiliente E-Mail-Infrastruktur

Asynchrone, warteschlangenbasierte Transaktions-E-Mail-Zustellung mit reichem, anpassbarem Scriban-Templating.

Transaktionskommunikation darf niemals eine API-Anfrage blockieren. SCRIPE beinhaltet ein Outbox-Pattern- und Queue-basiertes Versand-System, das Background-Worker-Prozesse nutzt, um eine hyperschnelle, zuverlässige E-Mail-Zustellung über Standard-SMTP oder direkte REST-APIs wie SendGrid und Mailgun zu garantieren.

## Die Transaktions-Pipeline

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

## Agnostische Transport-Anbieter

| Provider | Configuration | Use Case |
| --- | --- | --- |
| SMTP | Host, port, credentials | Self-hosted, on-premise |
| SendGrid | API key | Cloud, high-volume delivery |
| Mailgun | API key + domain | Developer-friendly API |
| Amazon SES | Access key + region | AWS infrastructure |
| Custom | Implement IEmailSender | Any provider via adapter |

## Intelligentes Scriban-Templating

Schreiben Sie Logik direkt in Ihre E-Mail-Layouts. Mit der blitzschnellen Scriban-Templating-Sprache können Sie bedingte Blöcke ausführen, über Elemente iterieren und Daten perfekt formatieren, ohne Geschäftslogik in Ihre Anwendungsschicht auslaufen zu lassen.

| Feature | Description |
| --- | --- |
| Scriban engine | Full Liquid-compatible templating with loops, conditions, filters |
| Bilingual | Arabic and English templates with automatic language detection |
| Placeholder validation | Schema-validated variables prevent runtime template errors |
| Live preview | WYSIWYG editor with real-time rendering in the admin panel |
| Version history | Track template changes with rollback capability |

## Enterprise-Zustellungsfunktionen

### zap Background-Versand

APIs antworten strikt unter 50ms, während schwere String-Manipulationen und externe Netzwerkaufrufe an persistente Hintergrunddienste delegiert werden.

### globe Zweisprachiges Template-Routing

Erkennen Sie automatisch Mandanten-Lokalisierungen und versenden Sie hochgradig personalisierte HTML-E-Mails in Arabisch (RTL) oder Englisch (LTR) aus streng kategorisierten Vorlagen.

### shield Exponential Backoff

Behandeln Sie temporäre Netzwerkpartitionen oder Rate-Limits von externen Anbietern elegant mit integrierten, konfigurierbaren resilienten Retry-Richtlinien.

### bar-chart Audit & Zustellungsverfolgung

Erfassen Sie die Versand-ID, den exakten Zeitstempel und die Provider-Antwort für jede einzelne gesendete E-Mail, wodurch ein unbestreitbarer Audit-Trail entsteht.

## Dynamische SMTP-Konfigurationen

<!-- Email Configuration -->
```json
{
  "EmailSettings": {
    "Provider": "smtp",
    "FromEmail": "no-reply@scripe.org",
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

- [High-Volume Webhook-Dispatch](../../commercial-docs/16-integration)
- [Dynamisches Nachrichten-Templating](../../commercial-docs/12-enterprise)

