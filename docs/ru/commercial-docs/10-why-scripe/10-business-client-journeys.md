# ÐŸÑƒÑ‚Ð¸ Ð±Ð¸Ð·Ð½ÐµÑ-ÐºÐ»Ð¸ÐµÐ½Ñ‚Ð¾Ð²

Ð£Ð·Ð½Ð°Ð¹Ñ‚Ðµ, ÐºÐ°Ðº ÐºÐ¾Ð¼Ð¿Ð°Ð½Ð¸Ð¸ Ð¼Ð°ÑÑˆÑ‚Ð°Ð±Ð¸Ñ€ÑƒÑŽÑ‚ ÑÐ²Ð¾Ð¸ Ñ€Ð°Ð±Ð¾Ñ‡Ð¸Ðµ Ð¿Ñ€Ð¾ÑÑ‚Ñ€Ð°Ð½ÑÑ‚Ð²Ð° Ñ Ð¿Ð¾Ð¼Ð¾Ñ‰ÑŒÑŽ SCRIPE.

SCRIPE Ð¿Ñ€ÐµÐ´Ð»Ð°Ð³Ð°ÐµÑ‚ Ð¸Ð½Ð´Ð¸Ð²Ð¸Ð´ÑƒÐ°Ð»ÑŒÐ½Ñ‹Ðµ Ñ€ÐµÑˆÐµÐ½Ð¸Ñ Ð´Ð»Ñ Ð±Ð¸Ð·Ð½ÐµÑÐ° Ð»ÑŽÐ±Ð¾Ð³Ð¾ Ð¼Ð°ÑÑˆÑ‚Ð°Ð±Ð°.

## [commercial.businessClientJourneys.j1Title]

[commercial.businessClientJourneys.j1Intro]

### zap [commercial.businessClientJourneys.j1SelfService]

[commercial.businessClientJourneys.j1SelfServiceDesc]

### users [commercial.businessClientJourneys.j1TeamSetup]

[commercial.businessClientJourneys.j1TeamSetupDesc]

### shield [commercial.businessClientJourneys.j1Roles]

[commercial.businessClientJourneys.j1RolesDesc]

### settings [commercial.businessClientJourneys.j1Modules]

[commercial.businessClientJourneys.j1ModulesDesc]

### bar-chart-2 [commercial.businessClientJourneys.j1Analytics]

[commercial.businessClientJourneys.j1AnalyticsDesc]

### message-square [commercial.businessClientJourneys.j1Support]

[commercial.businessClientJourneys.j1SupportDesc]

## [commercial.businessClientJourneys.j2Title]

[commercial.businessClientJourneys.j2Intro]

### building [commercial.businessClientJourneys.j2Hierarchy]

[commercial.businessClientJourneys.j2HierarchyDesc]

### palette [commercial.businessClientJourneys.j2Branding]

[commercial.businessClientJourneys.j2BrandingDesc]

### key [commercial.businessClientJourneys.j2SSO]

[commercial.businessClientJourneys.j2SSODesc]

### lock [commercial.businessClientJourneys.j2RBAC]

[commercial.businessClientJourneys.j2RBACDesc]

### globe [commercial.businessClientJourneys.j2MultiRegion]

[commercial.businessClientJourneys.j2MultiRegionDesc]

### file-text [commercial.businessClientJourneys.j2Audit]

[commercial.businessClientJourneys.j2AuditDesc]

## [commercial.businessClientJourneys.j3Title]

[commercial.businessClientJourneys.j3Intro]

### users [commercial.businessClientJourneys.j3CustomerMgmt]

[commercial.businessClientJourneys.j3CustomerMgmtDesc]

### layout [commercial.businessClientJourneys.j3WhiteLabel]

[commercial.businessClientJourneys.j3WhiteLabelDesc]

### credit-card [commercial.businessClientJourneys.j3Billing]

[commercial.businessClientJourneys.j3BillingDesc]

### bell [commercial.businessClientJourneys.j3Notifications]

[commercial.businessClientJourneys.j3NotificationsDesc]

### trending-up [commercial.businessClientJourneys.j3Telemetry]

[commercial.businessClientJourneys.j3TelemetryDesc]

### plug [commercial.businessClientJourneys.j3API]

[commercial.businessClientJourneys.j3APIDesc]

## [commercial.businessClientJourneys.comparisonTitle]

[commercial.businessClientJourneys.comparisonIntro]

| Capability | Small Business (50-200 users) | Enterprise (500+ users) | B2B2C Operator |
| --- | --- | --- | --- |
| Tenant Hierarchy | Flat workspace | Multi-department hierarchy | Multi-tier (operator + end customers) |
| User Limit | Up to 200 | Unlimited | Unlimited + customer accounts |
| Branding | Shared platform branding | Per-department custom branding | Full white-label + custom domain |
| SSO / Identity | Email + 2FA | SSO (SAML, OIDC, Azure AD) | SSO + customer identity federation |
| RBAC Complexity | Role-based (5–10 roles) | Advanced RBAC + field-level security | Operator roles + end-user permission matrix |
| Modules Available | Up to 10 modules | All modules | All modules + customer-facing portals |
| API Access | Standard REST API | Full API + webhooks + audit | Full API + embedded SDKs + reseller APIs |
| Support Level | Standard (email) | Dedicated SLA + 4h response | White-glove + on-site incubation |
| Compliance | Basic audit trail | GDPR, SOX, HIPAA-ready | Full compliance suite + DPA agreements |
| Custom Domain | Optional add-on | Included | Mandatory (own branding) |

## [commercial.businessClientJourneys.flowTitle]

[commercial.businessClientJourneys.flowIntro]

**Business Client Onboarding Journey**

```mermaid
graph TD
    signup(["Subscribe to SCRIPE Plan"])
    workspace(["Workspace Provisioned (auto)"])
    admin["Admin Account & First Login"]
    modules(["Select & Configure Modules"])
    users["Invite Team / Import Users"]
    roles{{"Assign Roles & Permissions"}}
    branding(["Configure Branding & Domain"])
    golive(["Go Live — Production Ready!"])
    signup --> workspace
    workspace --> admin
    admin --> modules
    modules --> users
    users --> roles
    roles --> branding
    branding --> golive
```

> [!TIP]
> [commercial.businessClientJourneys.closingTip]

---

## See Also

- [Почему стоит выбрать SCRIPE?](../../commercial-docs/10-why-scripe)
- [Enterprise Мультитенантность](../../commercial-docs/12-enterprise)
- [ÐžÐ±Ð·Ð¾Ñ€Ñ‹ Ñ€Ð°Ð±Ð¾Ñ‡Ð¸Ñ… Ð¿Ñ€Ð¾ÑÑ‚Ñ€Ð°Ð½ÑÑ‚Ð²](../../commercial-docs/10-why-scripe)

