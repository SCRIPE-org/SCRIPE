# Infrastructure d'E-mail Résiliente

Livraison d'e-mails transactionnels asynchrone, basée sur des files d'attente avec un système de modèles Scriban riche et personnalisable.

Les communications transactionnelles ne doivent jamais bloquer une requête d'API. SCRIPE inclut un système d'expédition basé sur des files d'attente (modèle Outbox) exploitant des processus de travail en arrière-plan pour garantir une livraison d'e-mails hyper-rapide et fiable via SMTP standard ou des API REST directes comme SendGrid et Mailgun.

## Le Pipeline Transactionnel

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

## Fournisseurs de Transport Agnostiques

| Provider | Configuration | Use Case |
| --- | --- | --- |
| SMTP | Host, port, credentials | Self-hosted, on-premise |
| SendGrid | API key | Cloud, high-volume delivery |
| Mailgun | API key + domain | Developer-friendly API |
| Amazon SES | Access key + region | AWS infrastructure |
| Custom | Implement IEmailSender | Any provider via adapter |

## Modèles Scriban Intelligents

Écrivez la logique immédiatement à l'intérieur de vos mises en page d'e-mails. En utilisant le langage de modélisation ultra-rapide Scriban, vous pouvez exécuter des blocs conditionnels, itérer sur des éléments et formater parfaitement les dates sans que la logique métier ne fuie dans votre couche d'application.

| Feature | Description |
| --- | --- |
| Scriban engine | Full Liquid-compatible templating with loops, conditions, filters |
| Bilingual | Arabic and English templates with automatic language detection |
| Placeholder validation | Schema-validated variables prevent runtime template errors |
| Live preview | WYSIWYG editor with real-time rendering in the admin panel |
| Version history | Track template changes with rollback capability |

## Fonctionnalités de Livraison d'Entreprise

### zap Expéditions en Arrière-Plan

Les API répondent strictement en moins de 50 ms, tandis que les lourdes manipulations de chaînes et les appels réseau externes sont délégués à des services d'arrière-plan persistants.

### globe Routage Bilingue des Modèles

Détectez automatiquement les paramètres régionaux (locales) des locataires et envoyez des e-mails HTML profondément personnalisés en arabe (RTL) ou en anglais (LTR) à partir de modèles strictement catégorisés.

### shield Retrait Exponentiel (Exponential Backoff)

Gérez avec élégance les partitions de réseau temporaires ou les limitations de débit des fournisseurs externes avec des politiques de réessai résilientes, intégrées et configurables.

### bar-chart Audit & Suivi de Livraison

Enregistrez l'ID d'expédition, l'horodatage exact et la réponse du fournisseur pour chaque e-mail envoyé, créant ainsi une piste d'audit indéniable.

## Configurations SMTP Dynamiques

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

- [Expédition de Webhooks à Haut Volume](../../commercial-docs/26-integration)
- [Modèles de Messages Dynamiques](../../commercial-docs/22-enterprise)

