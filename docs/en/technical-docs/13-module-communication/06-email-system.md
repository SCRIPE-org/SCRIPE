# Email System

Pluggable email delivery pipeline with queue strategies, background processing, and HTML sanitization.

## Email Pipeline Architecture

The Email System follows a pipeline architecture: Controller → EmailService → Queue → Sender → SMTP. The queue strategy is pluggable — InMemoryQueue for development and a background queue (e.g., Hangfire) for production.

**Email Dispatch & Execution Flow**

```mermaid
graph TD
    trigger["Email Event Trigger"]
    queue_facade(["IEmailQueue Interface"])
    in_memory_channel(["EmailQueue (Channels)"])
    hangfire_queue(["HangfireEmailQueue (Db)"])
    worker_in_memory(["EmailQueueWorker (BgService)"])
    worker_hangfire(["Hangfire Job Processor"])
    sender_resolve{{"IEmailSender.ForRole(role)"}}
    smtp_sender["SmtpEmailSender (SMTP Client)"]
    console_sender{{"DevEmailSender (Console)"}}
    null_sender["NullEmailSender (Test stub)"]
    db_log(["SentEmailLog (Audit Log)"])
    trigger -->|"Invoke QueueEmailAsync"| queue_facade
    queue_facade -->|"InMemory provider active"| in_memory_channel
    queue_facade -->|"Hangfire provider active"| hangfire_queue
    in_memory_channel -->|"Read from channel"| worker_in_memory
    hangfire_queue -->|"Execute BackgroundJob"| worker_hangfire
    worker_in_memory -->|"Resolve sender"| sender_resolve
    worker_hangfire -->|"Resolve sender"| sender_resolve
    sender_resolve -->|"Production context"| smtp_sender
    sender_resolve -->|"Development context"| console_sender
    sender_resolve -->|"Testing context"| null_sender
    smtp_sender -->|"Save delivery status"| db_log
    console_sender -->|"Log mock send"| db_log
```

## Email Controller Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/emails/send` | [Send manual transactional email (queues message)] | JWT | `emails.create` |
| `POST` | `/api/v1/emails/send-bulk` | [Send transactional email to multiple recipients] | JWT | `emails.create` |
| `GET` | `/api/v1/emails/search-recipients` | [Search matching recipients for administration panel selection] | JWT | `emails.view` |
| `GET` | `/api/v1/emails/sent` | [Paginated log history of sent emails (filters by status, date range)] | JWT | `emails.view` |
| `GET` | `/api/v1/emails/{id}` | [Retrieve single sent email audit log details] | JWT | `emails.view` |
| `GET` | `/api/v1/emails/statistics` | [Retrieve overall totals and status counts of sent emails] | JWT | `emails.view` |
| `POST` | `/api/v1/emails/{id}/resend` | [Re-enqueue a failed or completed email for redelivery] | JWT | `emails.create` |
| `DELETE` | `/api/v1/emails/{id}` | [Cancel/remove a pending email from the queue (soft-delete)] | JWT | `emails.create` |

## Queue Implementations

### In-Memory Channel Queue

<!-- EmailQueue.cs -->
```csharp
// Bounded System.Threading.Channels for backpressure control (max 1000 items)
public sealed class EmailQueue : IEmailQueue
{
    private readonly Channel<EmailMessage> _queue;

    public EmailQueue()
    {
        var options = new BoundedChannelOptions(1000) 
        { 
            FullMode = BoundedChannelFullMode.Wait 
        };
        _queue = Channel.CreateBounded<EmailMessage>(options);
    }

    public async ValueTask QueueEmailAsync(EmailMessage message, CancellationToken ct = default)
    {
        await _queue.Writer.WriteAsync(message, ct);
    }

    public async ValueTask<EmailMessage?> DequeueAsync(CancellationToken ct)
    {
        try
        {
            return await _queue.Reader.ReadAsync(ct);
        }
        catch (OperationCanceledException)
        {
            return null;
        }
    }
}
```

### Hangfire Distributed Background Queue

<!-- HangfireEmailQueue.cs -->
```csharp
// Hangfire-backed email queue: Jobs are serialized and persisted to DB
public sealed class HangfireEmailQueue : IEmailQueue
{
    public ValueTask QueueEmailAsync(EmailMessage message, CancellationToken ct = default)
    {
        if (!string.IsNullOrEmpty(message.TemplateName) && message.TemplateData is not null)
        {
            var placeholders = new Dictionary<string, string>(message.TemplateData);
            BackgroundJob.Enqueue<EmailJobProcessor>(
                processor => processor.SendTemplatedEmailAsync(
                    message.To, message.TemplateName, placeholders, message.SenderRole
                )
            );
        }
        else
        {
            BackgroundJob.Enqueue<EmailJobProcessor>(
                processor => processor.SendEmailAsync(
                    message.To, message.Subject, message.Body, message.SenderRole
                )
            );
        }
        return ValueTask.CompletedTask;
    }

    public ValueTask<EmailMessage?> DequeueAsync(CancellationToken ct)
    {
        throw new NotSupportedException("Hangfire processes jobs automatically via its own workers");
    }
}
```

## Pluggable Senders & Delivery Strategies

| Sender Strategy | Active Environment | Execution Mode | Behavior |
| --- | --- | --- | --- |
| SmtpEmailSender | Production / Staging | Active SMTP Client | Sends fully styled HTML emails via System.Net.Mail using verified credentials and brand layout rules |
| DevEmailSender | Development | Logger Console Stub | Intercepts dispatch requests and logs styled HTML to the console log, creating mock SentEmailLog entries |
| NullEmailSender | Testing | No-Op Stub | Accepts all emails and returns task completion instantly, skipping any logging or output operations |

> [!NOTE]
> Sender strategies are resolved per role or environment. Production environments route through SMTP or enterprise email services with TLS authentication and SPF/DKIM validation.

## Background Queue Worker Loop

<!-- EmailQueueWorker.cs -->
```csharp
// Hosted background worker loop processing System.Threading.Channels messages
public sealed class EmailQueueWorker : BackgroundService
{
    private readonly IEmailQueue _emailQueue;
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<EmailQueueWorker> _logger;

    public EmailQueueWorker(
        IEmailQueue emailQueue,
        IServiceProvider serviceProvider,
        ILogger<EmailQueueWorker> logger)
    {
        _emailQueue = emailQueue;
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Email queue worker started");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                var message = await _emailQueue.DequeueAsync(stoppingToken);
                if (message is null) continue;

                await ProcessEmailAsync(message, stoppingToken);
            }
            catch (OperationCanceledException)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing email from queue");
                // 5-second backoff prevents tight loop CPU lockups on connection failures
                await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
            }
        }
    }
}
```

## Error Handling & Sanitization

- SMTP Connection Failures: Exceptions are caught, logged, and worker thread sleeps for 5 seconds before processing subsequent queue elements.
- Hangfire Retry Policies: Automatic retry filters retry failed background deliveries (3 attempts) with a custom exponential delay (10s, 60s, 300s).
- Deferred Email Processing: Scheduled emails are kept pending in the database (SentEmailLog) and processed in batches of 50 by EmailProcessingJob.
- Gmail/Yahoo Bulk Compliances: Every SMTP email header contains List-Unsubscribe, List-Unsubscribe-Post='List-Unsubscribe=One-Click', Return-Path, and X-Mailer values to avoid spam classification.
- Email Sender Roles: Specific roles (Auth, Billing, Sales, Support) resolve automatically to Gmail/Google Workspace group aliases to delegating sends dynamically.

## HTML Sanitization & Anti-XSS

All HTML email templates and user-submitted message content pass through an HTML sanitizer to eliminate malicious script execution and security vulnerabilities:

- Strips script elements (<script>) and nested code structures entirely from the body.
- Blocks all javascript: scheme references in link anchors (href) and image src attributes.
- Removes inline Javascript event handler attributes (such as onload, onclick, onerror, and onmouseover) from HTML nodes.

---

## See Also

- [Notification System](../../technical-docs/13-module-communication)
- [Message Templates](../../technical-docs/13-module-communication)

