# مزامنة الكتالوج

مقارنة ومزامنة كتالوجات الصلاحيات والأدوار والميزات والباقات ومساحات العمل والقوائم من Studio (/catalog).

توفر صفحة مزامنة الكتالوج (/catalog) واجهة بصرية لأوامر `scripe catalog discover` و`diff` و`sync` لاكتشاف الفروقات بين الكود وقاعدة البيانات.

```mermaid
graph LR
    discover(["اكتشاف الكود"])
    diff(["مقارنة القاعدة"])
    review{{"تصفية النطاق"}}
    sync(["مزامنة الكتالوج"])
    discover -->|"فحص"| diff
    diff -->|"تصنيف"| review
    review -->|"تطبيق"| sync
```

## عناصر التحكم

| العنصر | السلوك |
| --- | --- |
| محدد البيئة | التبديل بين بيئات development وlocal وproduction. |
| تبويبات النطاقات | فحص الصلاحيات والأدوار والميزات والباقات ومساحات العمل والقوائم وصحة المستأجر الداخلي. |
| مرشح الفروقات | تصفية السجلات حسب الكل أو المفقود أو المعدل أو المعاد تسميته أو اليتيم. |
| حماية حذف اليتامى | خيار محمي بنافذة تأكيد حرجة عند استهداف الإنتاج. |
| المعاينة والتنفيذ | معاينة التغييرات قبل كتابتها في قاعدة البيانات. |

## واجهة المحرك

| الطريقة | المسار | السلوك |
| --- | --- | --- |
| GET | /api/catalog/discover | اكتشاف تعريفات الكتالوج في الكود. |
| GET | /api/catalog/diff?env=development | حساب الفروقات بين الكود وحالة قاعدة البيانات. |
| POST | /api/catalog/sync | تنفيذ `scripe catalog sync` مع خيارات المعاينة وحذف اليتامى. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe catalog discover
$ scripe catalog diff -e development --fail-on-drift
$ scripe catalog sync -e development --dry-run
$ scripe catalog sync -e development --confirm
```

> [!WARNING]
> **أمان الإنتاج**
> 
> يتطلب حذف السجلات اليتيمة في بيئة الإنتاج تأكيداً صريحاً وعلامة `--confirm`.

---

## See Also

- [توثيق Database](../../technical-docs/24-dev-tools/dt-studio/dt-studio-persistence)
- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)

