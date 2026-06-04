# واجهة إدارة المستأجرين

عمليات إنشاء وتهيئة المستأجرين مع هرمية متقدمة.

تُمكن المستأجر الأب من إدارة أبنائه وتحديد ميزاتهم الفردية.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/tenants |
| Auth Required | Yes — Bearer Token |
| Permission Prefix | tenants.* |
| Tenant-Scoped | Parent tenant sees children |

## إدارة المستأجر

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | سرد المستأجرين التابعين. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | الحصول على كل التفاصيل. | tenants.view | -- |
| `POST` | `/api/v1/tenants` | إنشاء كيان فرعي تحت الكيان الحالي. | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | تحديث المسمى و الـ Slug. | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}` | إلغاء تنشيط وحذف المستأجر بشكل ناعم. | tenants.delete | -- |

#### Get Tenant

<!-- GET /tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid",
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "settings": {
    "allowUserRegistration": true,
    "defaultLanguage": "en",
    "maxAdmins": 50,
    "maxUsers": 1000,
    "maxStorageMB": 5120,
    "passwordPolicy": {
      "minLength": 8,
      "requireUppercase": true,
      "requireDigit": true,
      "requireSpecialChar": true,
      "historyCount": 5
    }
  },
  "statistics": {
    "adminCount": 12,
    "userCount": 342,
    "roleCount": 8,
    "storageUsedMB": 1240
  },
  "createdAt": "2025-06-15T00:00:00Z"
}
```

#### Create Tenant

<!-- POST /tenants — Request -->
```json
{
  "name": "New Branch Office",
  "slug": "branch-office",
  "parentTenantId": "parent-tenant-uuid",
  "settings": {
    "allowUserRegistration": false,
    "defaultLanguage": "ar",
    "maxAdmins": 10,
    "maxUsers": 100
  }
}
```

## الاحصائيات والترتيب الهرمي

توضح بناء وتفرعات المستأجر في شجرة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | رؤية الفروع بالكامل. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/children` | المستأجرين المباشرين. | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | المستأجرين المباشرين للمستأجر الحالي. | Bearer Token | -- |
| `GET` | `/api/v1/tenants/{id}/statistics` | احصائيات الاستهلاك. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/admins` | جرد المشرفين للمستأجر. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | الأدوار המتاحة للمستأجر. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | الصلاحيات المتاحة למستأجر. | tenants.view | -- |

<!-- GET /tenants/hierarchy — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "slug": "hq",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "slug": "east-branch",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "level": 2,
            "children": []
          }
        ]
      },
      {
        "id": "branch-2-uuid",
        "name": "West Branch",
        "slug": "west-branch",
        "level": 1,
        "children": []
      }
    ]
  }
]
```

## إعدادات المستأجر

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/settings` | جلب الإعدادات. | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | تحديث الإعدادات (التسجيل، الحد الأقصى للمشرفين، كلمة المرور). | tenants.update | -- |
| `PUT` | `/api/v1/tenants/my-settings` | طريق مختصر لإعدادات المستأجر الخاص بالمشرف الحالي. | Bearer Token | -- |
| `POST` | `/api/v1/tenants/{id}/logo` | رفع الشعار للعرض للعملاء النهائيين. | tenants.update | -- |

> [!NOTE]
> يرث المستأجر الابن إعدادات الأب افتراضياً ما لم يقم بتغييرها.

---

## See Also

- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)
- [واجهة الأدوار والصلاحيات](../../technical-docs/05-api-reference)
- [حماية البيانات](../../technical-docs/04-security)

