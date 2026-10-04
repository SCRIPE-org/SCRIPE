# Data Isolation

Your business data is completely isolated from every other company on SCRIPE. Understand exactly what that means and why it matters for your business.

Your data is yours — completely isolated. When your business subscribes to SCRIPE, your workspace is its own secure environment. No other company can see your data, your team, or your settings — ever. This page explains exactly how that isolation works and what it means for your business.

## What Isolation Means for Your Business

Think of your SCRIPE workspace as a private, locked office. Other businesses on SCRIPE have their own offices. Even though you are all in the same building, no one can walk into your office or see what is on your desk. Your data never mixes with another company's data — by design, not just by policy.

### users Team and User Data

Your team members, their profiles, roles, and permissions exist only within your workspace. No other company can see your staff list.

### folder Files and Documents

Any file your team uploads — documents, images, reports — is stored in your isolated space and never accessible to other businesses.

### settings Workspace Settings

Your configurations, preferences, integrations, and customizations are private to your workspace. No other company shares or sees your settings.

### bell Notifications

Alerts, reminders, and system notifications are generated exclusively for your workspace. You only ever see activity relevant to your business.

### clipboard-list Audit Logs

Every action taken in your workspace is logged in your private audit trail. These records are yours alone and cannot be accessed by other businesses.

### shield Roles and Permissions

Your team's access levels, custom roles, and permission configurations are entirely private to your workspace.

## Two Businesses, Zero Data Overlap

No matter how many businesses subscribe to SCRIPE, each workspace is completely separated. The diagram below illustrates how two different companies on SCRIPE have entirely independent data spaces that never intersect.

```text
┌──────────────────────────────────────────────────────────────────┐
│                        SCRIPE Platform                           │
│                                                                  │
│  ┌───────────────────────────┐   ┌───────────────────────────┐  │
│  │      Company A Workspace  │   │      Company B Workspace  │  │
│  │  ─────────────────────── │   │  ─────────────────────── │  │
│  │  👥  Team: 42 members     │   │  👥  Team: 18 members     │  │
│  │  📁  Files: 1,200 items   │   │  📁  Files: 340 items     │  │
│  │  ⚙️   Settings: Custom    │   │  ⚙️   Settings: Custom    │  │
│  │  📋  Audit Logs: Private  │   │  📋  Audit Logs: Private  │  │
│  │  🔔  Notifications: Own   │   │  🔔  Notifications: Own   │  │
│  │                           │   │                           │  │
│  │  ❌ Cannot see Company B  │   │  ❌ Cannot see Company A  │  │
│  └───────────────────────────┘   └───────────────────────────┘  │
│                                                                  │
│              🔒 Zero Cross-Workspace Data Access 🔒              │
└──────────────────────────────────────────────────────────────────┘
```

## Zero-Trust by Design

SCRIPE was built from the ground up with the principle that no workspace should be able to access another — under any circumstances. This is not just a policy decision; it is an architectural guarantee enforced at every layer of the platform.

- Every request your team makes is automatically scoped to your workspace only — the platform physically cannot return data from another business
- User identity tokens are cryptographically tied to your workspace, preventing any lateral movement between businesses
- Even SCRIPE's own support staff access your workspace only with your explicit approval and full audit logging
- All data is encrypted at rest and in transit — even within SCRIPE's own infrastructure
- Isolation is enforced at the database query level, not just at the application layer — making it mathematically impossible to mix workspaces

> [!TIP]
> Many businesses ask us: what if a bug in SCRIPE causes my data to appear in another workspace? The answer is: it cannot happen. Isolation is enforced at the database layer, not just in code, so a bug in the application cannot bypass it.

## Compliance and Audit Readiness

SCRIPE's isolation model supports your compliance obligations. Whether you need to demonstrate GDPR readiness, pass a security audit, or provide data residency guarantees to your customers, SCRIPE provides the evidence and controls you need.

### file-check GDPR and Privacy Compliance

Your customer data is isolated and can be deleted or exported on request, supporting your GDPR obligations as a data controller.

### activity Immutable Audit Trail

Every action in your workspace is permanently logged with timestamps, user details, and what changed. Ideal for regulatory audits and internal governance.

### lock Encryption at Rest and in Transit

All data stored in your workspace is encrypted at rest. All data moving between your team and SCRIPE is encrypted in transit using modern TLS protocols.

### map-pin Data Residency Options

Enterprise plans offer data residency selection so your data stays within your required geographic region — supporting local data sovereignty laws.

| Compliance Area | What SCRIPE Provides | Who It Helps |
| --- | --- | --- |
| Data isolation | Workspace-level data separation enforced at the database layer | All businesses |
| Audit logging | Immutable logs of every action, exportable for auditors | Regulated industries — finance, healthcare, government |
| Data encryption | AES-256 at rest, TLS 1.3 in transit | All businesses handling sensitive data |
| Data residency | Geographic region selection for data storage | Businesses with local data sovereignty requirements |

## Frequently Asked Questions

- Can SCRIPE employees access my data? Only when you explicitly grant permission, and every access is permanently logged in your audit trail.
- What happens to my data if I cancel my subscription? Your data is retained for 30 days after cancellation so you can export it, then permanently deleted.
- Can I get a copy of all my data? Yes. Enterprise plans include a full data export feature. Contact our team to request a complete data export at any time.
- Is my data stored separately from other companies or in the same database? Your data is logically isolated and cryptographically separated. Enterprise plans offer dedicated database options for complete physical separation.

> [!NOTE]
> We understand that data trust is non-negotiable. If you have specific compliance requirements, security questionnaires, or need to discuss our isolation architecture with your IT or legal team, contact us — we are happy to provide detailed documentation and respond to security assessments.

---

## See Also

- [Enterprise Multi-Tenancy](../../commercial-docs/22-enterprise)
- [SLA and Guarantees](../../commercial-docs/22-enterprise)
- [Data Protection & Privacy](../../commercial-docs/23-security)

