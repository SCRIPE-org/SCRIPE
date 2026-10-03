# ملفات تعريف اللوائح

تكوين لوائح حماية البيانات (GDPR، CCPA، LGPD، PDPA) التي تطبقها المنصة — يحدد كل ملف تعريف مواعيد نهاية DSR وفترات الاحتفاظ الافتراضية وإصدار الموافقة.

ملفات تعريف اللوائح هي أساس وحدة الامتثال في SCRIPE. يمثل كل ملف تعريف قانون حماية بيانات محدداً تطبقه المنصة، مع تخزين الموعد النهائي القانوني لـ DSR وفترات الاحتفاظ الافتراضية وإصدار وثيقة الموافقة النشطة.

## ما هي ملفات تعريف اللوائح؟

RegulationProfile هو السجل الموثوق لمعاملات تطبيق الإطار التنظيمي. عند تقديم طلب موضوع البيانات، يقرأ النظام RegulationProfile النشط لحساب الموعد النهائي لـ SLA.

## كيان RegulationProfile

يمثل كل صف لائحة تنظيمية ويخزن كافة المعلمات اللازمة لإنفاذها عبر أنظمة DSR والموافقة والاحتفاظ الفرعية.

| Field | Type | Description |
| --- | --- | --- |
| Code | string (max 20) | Short code identifier, e.g. "GDPR", "CCPA", "LGPD", "PDPA". |
| Name | string (max 200) | Full regulation name, e.g. "General Data Protection Regulation". |
| Jurisdiction | string? (max 50) | Region/country code, e.g. "EU", "US-CA", "BR", "TH". Null if global. |
| DsrDeadlineDays | int | Legal deadline for DSR response in days. Default 30 (GDPR). CCPA = 45. |
| DefaultRetentionJson | string? | JSON map of default retention periods per category (days). -1 = indefinite. e.g. {"UserProfile": 1095}. |
| ReferenceUrl | string? (max 500) | URL to the official regulation text or summary page shown in the compliance dashboard. |
| CurrentConsentVersion | string? (max 50) | Semantic version of the active consent text (e.g. "1.0", "2.1"). Changing this triggers re-consent for all active consents (GDPR Art. 7). |
| IsActive | bool | Whether this profile is available for tenants to select. Inactive profiles are hidden from the compliance UI. |

## اللوائح المبذرة مسبقاً

تثبت SCRIPE اللوائح التالية عند بدء التشغيل؛ يمكن للمسؤولين توسيع القائمة أو تجاوز المعلمات دون تعديل الكود عبر لوحة الامتثال.

| Code | Name | Jurisdiction | DSR SLA |
| --- | --- | --- | --- |
| GDPR | General Data Protection Regulation | EU/EEA | 30 days |
| CCPA | California Consumer Privacy Act | US-CA | 45 days |
| LGPD | Lei Geral de Proteção de Dados | BR | 15 days |
| POPIA | Protection of Personal Information Act | ZA | 30 days |
| PDPA | Personal Data Protection Act | SG/TH | 30 days |

## إصدار الموافقة ومشغل إعادة الموافقة

يخزن حقل CurrentConsentVersion الإصدار الدلالي لوثيقة السياسة النشطة؛ عند تحديثه يتم إلغاء الموافقة الحالية ومطالبة المستخدم بإعادة الموافقة.

> [!WARNING]
> تعديل CurrentConsentVersion عملية عالية التأثير، حيث تبطل كافة الموافقات السابقة وتلزم المستخدمين بإعادة الموافقة فور زيارتهم التالية.

## تنسيق DefaultRetentionJson

يخزن DefaultRetentionJson كائن JSON يربط فئات الاحتفاظ بفتراتها الافتراضية بالأيام؛ وتمثل القيمة -1 احتفاظًا غير محدد المدة.

<!-- DefaultRetentionJson example -->
```json
{
  "UserProfile": 1095,
  "AuditLogs": 1825,
  "LoginHistory": 365,
  "ConsentRecords": 2190,
  "DsrRequests": 2190,
  "TransactionLogs": 2555
}
```

حقل DefaultRetentionJson هو حقل إرشادي؛ والإنفاذ الفعلي يتم بواسطة سجلات سياسة الاحتفاظ القابلة للتخصيص لكل مستأجر.

## نقاط نهاية API

تتيح نقاط نهاية ملفات اللوائح للمسؤولين تكوين اللوائح التي تفرضها المنصة؛ ويمكن تحديث الملفات الأولية ولكن لا يمكن حذفها.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliances/regulations` | عرض كافة ملفات اللوائح التنظيمية النشطة المطبقة على المستأجر. | JWT | `compliance.view` |
| `GET` | `/api/v1/compliances/regulations/{id}` | استرجاع تفاصيل الحدود النظامية لملف لائحة تنظيمية محدد. | JWT | `compliance.view` |
| `POST` | `/api/v1/compliances/regulations` | إنشاء ملف لائحة امتثال مخصص لولاية قضائية معينة. | JWT | `compliance.manage` |
| `PUT` | `/api/v1/compliances/regulations/{id}` | تحديث الحدود الزمنية وإعدادات الإشعارات لملف اللائحة. | JWT | `compliance.manage` |
| `DELETE` | `/api/v1/compliances/regulations/{id}` | حذف أو إيقاف ملف لائحة تنظيمية مخصص. | JWT | `compliance.manage` |

## أفضل الممارسات

> [!TIP]
> قم دائمًا بزيادة رقم إصدار الموافقة عندما تتغير سياسة الخصوصية جوهريًا؛ يؤدي ذلك لتشغيل مسار إعادة الموافقة الآلي وتوفير سجل تدقيق قانوني.

---

## See Also

- [وحدة الامتثال](../../technical-docs/18-module-compliance)
- [طلبات موضوع البيانات (DSR)](../../technical-docs/18-module-compliance)
- [إدارة الموافقة](../../technical-docs/18-module-compliance)
- [سياسات الاحتفاظ بالبيانات](../../technical-docs/18-module-compliance)

