---
title: "Email System"
description: "Pluggable email delivery pipeline with queue strategies, background processing, and HTML sanitization."
category: "features"
order: 6
last_updated: "2026-02-20"
---

# Email System

Pluggable email delivery pipeline with queue strategies, background processing, and HTML sanitization.

## features.emailSystem.pipelineTitle

features.emailSystem.pipelineIntro

**Flow Description:**

- SendManualEmailCommand ➔ IEmailQueue interface
- SendBulkEmailCommand ➔ IEmailQueue interface
- System Events (OTP, Reset) ➔ IEmailQueue interface
- IEmailQueue interface ➔ EmailQueue (In-memory Channel)
- IEmailQueue interface ➔ HangfireEmailQueue (Persistent)
- EmailQueue (In-memory Channel) ➔ EmailQueueWorker (BackgroundService)
- HangfireEmailQueue (Persistent) ➔ EmailSendingWorker (Hangfire)
- EmailQueueWorker (BackgroundService) ➔ SmtpEmailSender (Production)
- EmailSendingWorker (Hangfire) ➔ SmtpEmailSender (Production)
- SmtpEmailSender (Production) ➔ SentEmailLog (Audit)
- DevEmailSender (Console log) ➔ SentEmailLog (Audit)

```mermaid
graph TD
    manual["SendManualEmailCommand"]
    bulk["SendBulkEmailCommand"]
    system["System Events (OTP, Reset)"]
    ieq["IEmailQueue interface"]
    mq["EmailQueue (In-memory Channel)"]
    hq["HangfireEmailQueue (Persistent)"]
    eqw["EmailQueueWorker (BackgroundService)"]
    esw["EmailSendingWorker (Hangfire)"]
    smtp["SmtpEmailSender (Production)"]
    dev["DevEmailSender (Console log)"]
    log["SentEmailLog (Audit)"]
    manual --> ieq
    bulk --> ieq
    system --> ieq
    ieq --> mq
    ieq --> hq
    mq --> eqw
    hq --> esw
    eqw --> smtp
    esw --> smtp
    smtp --> log
    dev --> log
```

## Email Controller Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `POST` | `/emails/send` | Send manual email †’ queued | Public | `emails.create` |
| `POST` | `/emails/send-bulk` | Send to multiple recipients | Public | `emails.create` |
| `GET` | `/emails/search-recipients` | Autocomplete for admin/user selection | Public | `emails.view` |
| `GET` | `/emails/sent` | Paginated sent history (filter: status, date range, search) | Public | `emails.view` |
| `GET` | `/emails/{id}` | Single sent email detail | Public | `emails.view` |
| `GET` | `/emails/statistics` | Totals by status + time-based counts | Public | `emails.view` |
| `POST` | `/emails/{id}/resend` | Re-queue a failed/sent email | Public | `emails.create` |
| `DELETE` | `/emails/{id}` | Cancel pending email (soft-delete) | Public | `emails.create` |

## Queue Implementations

### features.emailSystem.inMemoryTitle

<!-- EmailQueue.cs -->
```csharp
// Uses System.Threading.Channels for backpressure
private readonly Channel<EmailMessage> _channel = Channel.CreateUnbounded<EmailMessage>();

// Enqueue: non-blocking write
await _channel.Writer.WriteAsync(message);

// Dequeue: blocking read (in BackgroundService loop)
var message = await _channel.Reader.ReadAsync(stoppingToken);
```

### features.emailSystem.hangfireTitle

<!-- HangfireEmailQueue.cs -->
```csharp
// Enqueues as a Hangfire background job  survives app restarts
BackgroundJob.Enqueue<IEmailSender>(sender => sender.SendEmailAsync(to, subject, body, ...));
```

## features.emailSystem.sendersTitle

| Sender | Environment | Behavior |
| --- | --- | --- |
| SmtpEmailSender | Production | Full SMTP delivery via EmailSettings |
| DevEmailSender | Development | Logs email content to console (no actual send) |
| NullEmailSender | Testing | No-op, always succeeds |

> [!NOTE]
> features.emailSystem.senderNote

## features.emailSystem.workerTitle

<!-- EmailQueueWorker.cs -->
```csharp
// EmailQueueWorker  infinite loop processing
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

## Error Handling & Sanitization

- On SMTP failure: logged with error, worker continues processing next email
- After failure: 5-second delay before next dequeue (prevents tight error loops)
- ResendEmail endpoint allows re-queuing failed emails
- CancelEmail soft-deletes pending emails before they're processed

## features.emailSystem.sanitizerTitle

features.emailSystem.sanitizerIntro

- Removes <script> tags
- Removes javascript: URLs in href attributes
- Strips event handlers (onclick, onerror, etc.)

