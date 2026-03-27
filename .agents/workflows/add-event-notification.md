---
description: How to add a webhook, notification, or email trigger for a module event
---

## Adding a Webhook/Notification Trigger

### 1. Define the Event (Backend)

Create a domain event in `{Module}.Domain/Events/`:
```csharp
public record InvoicePaidEvent(Guid InvoiceId, decimal Amount, Guid TenantId) : INotification;
```

### 2. Raise the Event in Command Handler

```csharp
entity.AddDomainEvent(new InvoicePaidEvent(entity.Id, entity.Amount, tenantId));
await _unitOfWork.SaveChangesAsync(cancellationToken);
```

### 3. Create Event Handler (for webhook dispatch)

In `{Module}.Application/EventHandlers/`:
```csharp
public class InvoicePaidEventHandler : INotificationHandler<InvoicePaidEvent>
{
    private readonly IWebhookDispatcher _dispatcher;
    
    public async Task Handle(InvoicePaidEvent e, CancellationToken ct)
    {
        await _dispatcher.DispatchAsync("invoice.paid", new { e.InvoiceId, e.Amount }, e.TenantId);
    }
}
```

### 4. Register Event Type

Add to the webhook event type catalog so tenants can subscribe to it.

### 5. For Email Notifications

1. Create email template in Message Templates (via admin UI or seeder)
2. Use `IEmailService.SendAsync(templateKey, recipientEmail, variables)` in event handler
3. Template variables are matched by `{{variableName}}` (Scriban)

### 6. For In-App Notifications

Use `INotificationService.SendAsync(userId, title, message, type)` in event handler.

### 7. Build and Verify
// turbo
```bash
nexora build backend
```
