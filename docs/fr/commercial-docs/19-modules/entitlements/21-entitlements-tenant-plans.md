# Plans Locataires

### 🏗️ [Visual Plan Builder]

[Tenant admins build subscription plans through a clean UI — no code required.]

### 🔑 [Feature Bundling]

[Attach unlimited key/value feature flags to each plan to control user capabilities.]

### 💰 [Flexible Pricing]

[Monthly, Yearly, Lifetime, and Free billing cycles with per-plan currency control.]

### 👥 [User Limits]

[Set maximum subscribers per plan or allow unlimited growth with -1 configuration.]

### ⏳ [Free Trials]

[Configure trial periods per plan — users get a trial before committing to a paid plan.]

### 🔒 [Tenant-Scoped]

[Plans are fully isolated per tenant — no visibility across tenants.]

## [What are Tenant Plans?]

| Tier | Who Subscribes | What They Subscribe To | Managed By |
| --- | --- | --- | --- |
| Tier 1 | Tenants | Platform Editions (Free, Pro, Enterprise) | SCRIPE Platform Operator |
| Tier 2 | End Users | Tenant Plans (created by the tenant) | Tenant Administrators |

## [Plan Configuration]

| Setting | Options |
| --- | --- |
| Billing Cycle | Monthly, Yearly, Lifetime, Free |
| Price | Any decimal amount in the tenant's configured currency |
| Max Users | -1 (unlimited) or a specific number |
| Trial Days | 0 (no trial) or any number of days |
| Feature Flags | Unlimited key/value pairs (e.g. maxProjects=50, apiAccess=true) |

---

## See Also

- [Aperçu des Droits (Entitlements)](../../commercial-docs/19-modules/entitlements)
- [Facturation & Paiements](../../commercial-docs/19-modules/entitlements)
- [Abonnements Utilisateurs](../../commercial-docs/19-modules/entitlements)

