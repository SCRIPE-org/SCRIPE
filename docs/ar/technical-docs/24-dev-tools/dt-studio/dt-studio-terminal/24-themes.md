# مختبر السمات (20)

استعراض وتبديل 20 اتجاهاً بصرياً لـ SCRIPE CLI وStudio (/themes).

يعرض مختبر السمات (/themes) 20 هوية بصرية مخصصة مع معاينة شعار ASCII والألوان وحفظ الاختيار عبر `scripe theme set`.

```mermaid
graph LR
    catalog(["20 سمة"])
    preview(["معاينة حية"])
    persist(["scripe.config.json"])
    catalog -->|"اختيار"| preview
    preview -->|"حفظ"| persist
```

## فئات السمات

| الفئة | الوصف والأمثلة |
| --- | --- |
| الرئيسية (Flagship) | تشمل `tri-material` المستندة إلى ألوان هوية SCRIPE الأساسية. |
| المؤسسية (Enterprise) | سمات عالية التباين مثل `titanium-cyber` لبيئات العمل الهندسي. |
| الرقمية (Cyber) | سمات ساطعة مثل `hyper-neon` بلمسات نيون. |
| الرياضية (Sports) | سمات موجهة لمنصة الأكاديميات الرياضية. |
| البسيطة (Minimal) | سمات هادئة قليلة التشتيت لجلسات التصحيح الطويلة. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe theme list
$ scripe theme current
$ scripe theme preview tri-material
$ scripe theme set tri-material
```

> [!NOTE]
> **تزامن CLI وStudio**
> 
> حفظ السمة يحدّث `scripe.config.json` ليبقى مظهر الطرفية وStudio متناسقين.

---

## See Also

- [توثيق Plat Diag](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [توثيق Term Palette](../../technical-docs/24-dev-tools/dt-studio/dt-studio-terminal)
- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

