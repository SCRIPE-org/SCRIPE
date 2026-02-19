# Email Templates

## Customizable Email Templates

NEXORA includes a built-in template engine for sending customized emails. All templates are editable through the admin panel.

## Template Engine

Templates use the **Scriban** template syntax:
- Variable substitution: `{{ user.name }}`
- Conditional content: `{{ if condition }}...{{ end }}`
- Loops: `{{ for item in items }}...{{ end }}`
- Formatting: `{{ date | date.to_string "%B %d, %Y" }}`

## Built-in Templates

| Template | Purpose | Variables |
|----------|---------|-----------|
| Welcome Email | New admin registration | admin name, email, tenant name |
| Password Reset | Password reset link | admin name, reset URL, expiry time |
| OTP Code | Two-factor authentication | admin name, OTP code, expiry time |
| Admin Blocked | Notification of account block | admin name, reason |

## Custom Templates

Create custom templates via the API or admin panel:
- **Preview** — Test template rendering before sending
- **Variables** — Full access to entity data as template variables
- **Multilingual** — Separate templates per language

## Email Delivery

| Feature | Detail |
|---------|--------|
| Queue | Background processing (no request blocking) |
| Retry | Automatic retry on SMTP failure |
| Logging | All sent/failed emails logged |
| Fallback | Development mode logs instead of sending |
