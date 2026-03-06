# Email System

> **Source**: `EmailsController.cs` (175 lines), `EmailQueueWorker.cs` (90 lines), `EmailSendingWorker.cs`, `EmailQueue.cs`, `HangfireEmailQueue.cs`, `NullEmailSender.cs`, `SmtpEmailSender.cs`, `DevEmailSender.cs`, `SentEmailLog` entity, `EmailSettings`, 5 NEXORA commands, 3 NEXORA queries
> **Depth**: Dual queue implementations, email composer endpoint catalog, HTML sanitizer, statistics API, environment-based sender switching.

---

## Email Pipeline Architecture

```mermaid
graph TB
    subgraph "Entry Points"
        MANUAL[SendManualEmailCommand]
        BULK[SendBulkEmailCommand]
        SYSTEM[System events<br/>OTP, Password Reset, Welcome]
    end

    subgraph "Queue Layer"
        IEQ[IEmailQueue interface]
        MQ[EmailQueue<br/>In-memory Channel]
        HQ[HangfireEmailQueue<br/>Persistent jobs]
    end

    subgraph "Processing"
        EQW[EmailQueueWorker<br/>BackgroundService loop]
        ESW[EmailSendingWorker<br/>Hangfire processor]
    end

    subgraph "Sender Layer"
        IES[IEmailSender interface]
        SMTP[SmtpEmailSender<br/>Production SMTP]
        DEV[DevEmailSender<br/>Logs to console]
        NULL[NullEmailSender<br/>No-op fallback]
    end

    subgraph "Audit"
        LOG[SentEmailLog entity<br/>Status, timestamp, error]
    end

    MANUAL --> IEQ
    BULK --> IEQ
    SYSTEM --> IEQ
    IEQ -.-> MQ
    IEQ -.-> HQ
    MQ --> EQW
    HQ --> ESW
    EQW --> IES
    ESW --> IES
    IES -.-> SMTP
    IES -.-> DEV
    IES -.-> NULL
    SMTP --> LOG
    DEV --> LOG
```

## Controller Endpoints (7 Endpoints)

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| POST | `/emails/send` | `emails.create` | Send manual email → queued |
| POST | `/emails/send-bulk` | `emails.create` | Send to multiple recipients |
| GET | `/emails/search-recipients` | `emails.view` | Autocomplete for admin/user selection |
| GET | `/emails/sent` | `emails.view` | Paginated sent history (filter: status, date range, search) |
| GET | `/emails/{id}` | `emails.view` | Single sent email detail |
| GET | `/emails/statistics` | `emails.view` | Totals by status + time-based counts |
| POST | `/emails/{id}/resend` | `emails.create` | Re-queue a failed/sent email |
| DELETE | `/emails/{id}` | `emails.create` | Cancel pending email (soft-delete) |

## Queue Implementations

### In-Memory Queue (`EmailQueue`)

```csharp
// Uses System.Threading.Channels for backpressure
private readonly Channel<EmailMessage> _channel = Channel.CreateUnbounded<EmailMessage>();

// Enqueue: non-blocking write
await _channel.Writer.WriteAsync(message);

// Dequeue: blocking read (in BackgroundService loop)
var message = await _channel.Reader.ReadAsync(stoppingToken);
```

### Hangfire Queue (`HangfireEmailQueue`)

```csharp
// Enqueues as a Hangfire background job — survives app restarts
BackgroundJob.Enqueue<IEmailSender>(sender => sender.SendEmailAsync(to, subject, body, ...));
```

## Sender Implementations

| Sender | Environment | Behavior |
|--------|------------|----------|
| `SmtpEmailSender` | Production | Full SMTP delivery via `EmailSettings` |
| `DevEmailSender` | Development | Logs email content to console (no actual send) |
| `NullEmailSender` | Testing | No-op, always succeeds |

Selection is done via DI registration based on `ASPNETCORE_ENVIRONMENT`.

## Background Worker Pattern

```csharp
// EmailQueueWorker — infinite loop processing
protected override async Task ExecuteAsync(CancellationToken stoppingToken)
{
    while (!stoppingToken.IsCancellationRequested)
    {
        var message = await _emailQueue.DequeueAsync(stoppingToken);
        if (message is null) continue;

        // Scoped service resolution (IEmailSender may be transient)
        using var scope = _serviceProvider.CreateScope();
        var emailSender = scope.ServiceProvider.GetRequiredService<IEmailSender>();

        // Template vs raw email
        if (!string.IsNullOrEmpty(message.TemplateName))
            await emailSender.SendTemplatedEmailAsync(message.To, message.TemplateName, message.TemplateData);
        else
            await emailSender.SendEmailAsync(message.To, message.Subject, message.Body);
    }
}
```

## Error Handling

- On SMTP failure: logged with error, worker continues processing next email
- After failure: 5-second delay before next dequeue (prevents tight error loops)
- `ResendEmail` endpoint allows re-queuing failed emails
- `CancelEmail` soft-deletes pending emails before they're processed

## HTML Sanitizer

`EmailHtmlSanitizer` strips dangerous HTML from email body before sending:
- Removes `<script>` tags
- Removes `javascript:` URLs in `href`
- Strips event handlers (`onclick`, `onerror`, etc.)
