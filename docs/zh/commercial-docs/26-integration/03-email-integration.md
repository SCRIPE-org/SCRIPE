# 弹性的电子邮件基础设施

基于队列的异步事务性电子邮件分发，配备丰富且可定制的 Scriban 模板引擎。

事务性通信绝不应该阻塞 API 请求。SCRIPE 包含一个基于发件箱模式 (Outbox-pattern) 和队列的调度系统，利用后台工作进程，通过标准 SMTP 或 SendGrid、Mailgun 等直接 REST API，保证超高速、可靠的电子邮件交付。

## 事务性管道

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

## 与传输提供商无关

| Provider | Configuration | Use Case |
| --- | --- | --- |
| SMTP | Host, port, credentials | Self-hosted, on-premise |
| SendGrid | API key | Cloud, high-volume delivery |
| Mailgun | API key + domain | Developer-friendly API |
| Amazon SES | Access key + region | AWS infrastructure |
| Custom | Implement IEmailSender | Any provider via adapter |

## 智能 Scriban 模板

直接在电子邮件布局中编写逻辑。使用极其快速的 Scriban 模板语言，您可以在内容中安全地执行 if/else 条件块、遍历项目并完美地格式化日期，而不会将业务逻辑泄漏到应用层中。

| Feature | Description |
| --- | --- |
| Scriban engine | Full Liquid-compatible templating with loops, conditions, filters |
| Bilingual | Arabic and English templates with automatic language detection |
| Placeholder validation | Schema-validated variables prevent runtime template errors |
| Live preview | WYSIWYG editor with real-time rendering in the admin panel |
| Version history | Track template changes with rollback capability |

## 企业级交付功能

### zap 后台调度

API 严格在 50 毫秒内响应，繁重的字符串操作和外部网络调用则委托给持久性的后台服务。

### globe 双语模板路由

自动检测租户语言环境，并从严格分类的模板中分发高度个性化的阿拉伯语 (RTL) 或英语 (LTR) HTML 电子邮件。

### shield 指数退避 (Exponential Backoff)

利用内置的、可配置的弹性重试策略，优雅地处理临时网络分区或外部提供商的速率限制。

### bar-chart 审计与交付跟踪

记录发送的每封电子邮件的调度 ID、精确时间戳和提供商响应，创建不可否认的审计跟踪。

## 动态 SMTP 配置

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

- [高容量 Webhook 调度](../../commercial-docs/26-integration)
- [动态消息模板](../../commercial-docs/22-enterprise)

