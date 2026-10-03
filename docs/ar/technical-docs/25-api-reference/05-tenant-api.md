# واجهة إدارة الوحدات

عمليات إنشاء وتهيئة الوحدات مع هرمية متقدمة.

تُمكن الوحدة الأب من إدارة أبنائه وتحديد ميزاتهم الفردية.

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/Tenants | All tenant management endpoints base path |
| Auth Required | Yes — Bearer Token | Requires authentication and relevant permissions |
| Permission Prefix | tenants.* | Standard actions map to tenants.view, tenants.create, tenants.update, tenants.delete |
| Tenant Gating | Enforced | Admins can only see/manage their own tenant and child/descendant tenants |

## إدارة الوحدة

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants` | سرد الوحدات التابعين. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}` | الحصول على كل التفاصيل. | tenants.view_details | -- |
| `POST` | `/api/v1/Tenants` | إنشاء كيان فرعي تحت الكيان الحالي. | tenants.create | -- |
| `PUT` | `/api/v1/Tenants/{id}` | تحديث المسمى و الـ Slug. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}` | إلغاء تنشيط وحذف الوحدة بشكل ناعم. | tenants.delete | -- |

#### Get Tenant (GET)

<!-- GET /api/v1/Tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid-f8e7d6c5",
  "name": "Acme Corporation",
  "code": "ACME",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "description": "Acme Corporation global HQ",
  "address": "123 Main St, New York, NY",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Tenant (POST)

<!-- POST /api/v1/Tenants — Request & Response -->
```json
// Request Body
{
  "name": "Acme East Branch",
  "code": "ACME_EAST",
  "parentTenantId": "parent-tenant-uuid", // Optional
  "description": "Acme East region branch",
  "address": "456 East Ave, Boston, MA",
  "adminEmail": "east-admin@acme.com",
  "adminUsername": "eastadmin",
  "editionId": "edition-uuid-optional",
  "subscriptionType": "Monthly", // "Monthly" or "Annually" (Identity -> Entitlements bridge)
  "currency": "USD",
  "promotionId": null,
  "promoCode": null,
  "skipPayment": true
}

// Response (201 Created)
{
  "tenantId": "new-tenant-uuid",
  "adminId": "new-admin-uuid",
  "adminUsername": "eastadmin",
  "adminEmail": "east-admin@acme.com",
  "accountSetupUrl": "https://scripe.com/setup-account?token=setup-token-uuid",
  "subscriptionId": "subscription-uuid-from-entitlements",
  "editionAssignmentError": null
}
```

## الاحصائيات والترتيب الهرمي

توضح بناء وتفرعات الوحدة في شجرة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/tree` | رؤية الفروع بالكامل. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myChildren` | الوحدات المباشرين للوحدة الحالي. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myTenantAndChildren` | استرجاع المستأجر الحالي وجميع المستأجرين الفرعيين المباشرين مع حالة الهيكل التنظيمي. | admins.transfer | -- |
| `GET` | `/api/v1/Tenants/{id}/children` | الوحدات المباشرين. | tenants.view_subTenants | -- |
| `GET` | `/api/v1/Tenants/{id}/stats` | احصائيات الاستهلاك. | tenants.view_details | -- |
| `GET` | `/api/v1/Tenants/{id}/descendant-count` | الحصول على العدد الإجمالي التراكمي لجميع مساحات عمل المستأجرين التابعة في الشجرة. | tenants.view | -- |

#### Tenant Tree (GET /tree)

<!-- GET /api/v1/Tenants/tree — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "code": "HQ",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "code": "EAST",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "code": "EAST_SUB",
            "level": 2,
            "children": []
          }
        ]
      }
    ]
  }
]
```

#### Tenant Statistics (GET /stats)

<!-- GET /api/v1/Tenants/{id}/stats — Response -->
```json
{
  "adminCount": 12,
  "userCount": 342,
  "roleCount": 8,
  "subTenantCount": 3
}
```

## نقاط نهاية إدارة المستخدمين

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/admins` | جرد المستخدمين للوحدة. | tenants.view_admins | -- |
| `GET` | `/api/v1/Tenants/{id}/roles` | الأدوار המتاحة للوحدة. | tenants.view_roles | -- |

## نقاط نهاية الأدوار والصلاحيات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/creation-permissions` | التحقق من الصلاحيات الإدارية لإنشاء مستأجرين فرعيين وتخصيص الحصص. | tenants.create | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions` | الصلاحيات المتاحة למستأجر. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions/grouped` | استرجاع كافة الأذونات مجمعة حسب الوحدة الوظيفية لتعيين الأدوار. | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/permissions` | تحديث تفويضات الأذونات وسياسات الميزات الممنوحة للمستأجر. | tenants.update | -- |

## إعدادات الوحدة

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/settings` | جلب الإعدادات. | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/settings` | تحديث الإعدادات (التسجيل، الحد الأقصى للمستخدمين، كلمة المرور). | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/logo` | رفع الشعار للعرض للعملاء النهائيين. | tenants.update | -- |

#### GET /settings Response

<!-- GET /api/v1/Tenants/{id}/settings — Response -->
```json
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 8,
  "passwordRequireUppercase": true,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": true,
  "passwordExpiryDays": 90,
  "loginLockoutThreshold": 5,
  "loginLockoutMinutes": 15,
  "require2FA": false,
  "auditRetentionDays": 90,
  "auditEnabled": true,
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "faviconUrl": "/uploads/tenants/favicon.ico",
  "primaryColor": "#1E40AF",
  "secondaryColor": "#1D4ED8",
  "companyName": "Acme Corporation",
  "loginHeadline": "Welcome to Acme Corp",
  "loginSubtitle": "Access the secure admin panel",
  "identityProviderMode": "Single",
  "loginBrandingJson": "{}",
  "dashboardThemeJson": "{}",
  "termsOfServiceUrl": "https://scripe.com/tos",
  "privacyPolicyUrl": "https://scripe.com/privacy"
}
```

#### PUT /settings Request

<!-- PUT /api/v1/Tenants/{id}/settings — Request -->
```json
// Body contains updated fields to override parent defaults or edit values
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 10,
  "passwordRequireUppercase": true,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": true,
  "passwordExpiryDays": 30,
  "loginLockoutThreshold": 3,
  "loginLockoutMinutes": 30,
  "require2FA": true,
  "companyName": "Acme Corp Extended",
  "primaryColor": "#1E3A8A"
}
```

## التكوين الأساسي

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/domains` | سرد جميع أسماء النطاقات المخصصة ورموز التحقق المسجلة للمستأجر. | tenants.view | -- |
| `POST` | `/api/v1/Tenants/{id}/domains` | تسجيل نطاق مخصص جديد للتوجيه مع رمز تحدي إثبات الملكية عبر DNS. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}/domains/{domainId}` | حذف تعيين نطاق مخصص من إعدادات توجيه المستأجر. | tenants.update | -- |
| `PUT` | `/api/v1/Tenants/{id}/domains/{domainId}/primary` | تعيين نطاق تم التحقق منه ليكون النطاق الأساسي لمراسلات المستأجر. | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/domains/{domainId}/verify` | إطلاق فحص آلي غير متزامن لسجلات DNS TXT/CNAME للتحقق من ملكية النطاق. | tenants.update | -- |

#### GET /domains Response

<!-- GET /api/v1/Tenants/{id}/domains — Response -->
```json
{
  "tenantId": "tenant-uuid-f8e7d6c5",
  "domains": [
    {
      "id": "domain-uuid-1",
      "domainName": "acme.myplatform.com",
      "isPrimary": true,
      "isCustom": false,
      "isVerified": true
    },
    {
      "id": "domain-uuid-2",
      "domainName": "custom.acme.com",
      "isPrimary": false,
      "isCustom": true,
      "isVerified": false,
      "verificationToken": "scripe-verification-token-xyz123...",
      "dnsRecordType": "TXT",
      "dnsRecordValue": "scripe-verification-token-xyz123..."
    }
  ]
}
```

#### POST /domains Request

<!-- POST /api/v1/Tenants/{id}/domains — Request -->
```json
{
  "domain": "custom.acme.com"
}
```

> [!NOTE]
> يرث الوحدة الابن إعدادات الأب افتراضياً ما لم يقم بتغييرها.

---

## See Also

- [واجهة إدارة المستخدمين](../../technical-docs/25-api-reference)
- [واجهة الأدوار والصلاحيات](../../technical-docs/25-api-reference)
- [حماية البيانات](../../technical-docs/22-security)

