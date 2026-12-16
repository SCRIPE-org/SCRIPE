# مركز التوثيق

تصفح وبحث وتقييم وتصدير توثيق SCRIPE بجميع اللغات السبع من Studio (/documentation).

يدمج مركز التوثيق (/documentation) قدرات `scripe docs` داخل Studio لعرض الإحصائيات وجودة الصفحات (0–100) والصفحات القديمة وشجرة الملفات والبحث.

```mermaid
graph LR
    portal(["مصدر البوابة"])
    sync(["مزامنة التوثيق"])
    health{{"مقياس الجودة"}}
    export(["تصدير PDF / DOCX"])
    portal -->|"تحويل"| sync
    sync -->|"تدقيق"| health
    health -->|"تصدير"| export
```

## التبويبات والأدوات

| الأداة | السلوك |
| --- | --- |
| تبويب النظرة العامة | يعرض عدد الصفحات والكلمات ومتوسط الصحة وحالة مزامنة اللغات. |
| تبويب الصحة والتقادم | يرتب الصفحات حسب درجة الجودة مع اقتراحات التحسين وكشف الصفحات القديمة. |
| مستعرض الشجرة وMarkdown | شجرة ملفات تفاعلية مع عرض Markdown وتلوين الأكواد. |
| البحث النصي الكامل | بحث عبر ملفات Markdown مع رقم السطر والسياق. |
| إجراءات محرك التوثيق | تشغيل أوامر `docs sync` و`validate` و`export` و`ci` مع بث مباشر. |

## واجهة المحرك

| الطريقة | المسار | السلوك |
| --- | --- | --- |
| GET | /api/docs/tree, /file, /stats, /search | قراءة شجرة التوثيق والملفات والإحصائيات والبحث. |
| GET | /api/docs/coverage, /stale, /health, /health-detail, /languages | فحص التغطية والتقادم ودرجات الصحة وتكافؤ اللغات السبع. |
| POST | /api/docs/reconcile, /ingest | مزامنة وفهرسة بيانات الصفحات داخل SQLite. |
| POST | /api/actions/docs-* (sync, validate, export, new, clean, coverage, diff, list, ci) | تنفيذ إجراءات التوثيق عبر CLI. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe docs sync --category dev-tools --lang all
$ scripe docs validate --strict
$ scripe docs export --format pdf --book --toc --lang en
$ scripe docs ci --fail-on-drift --fail-on-orphans
```

> [!TIP]
> **مصدر الحقيقة الواحد**
> 
> عدّل المحتوى في `SCRIPE-Docs-Portal` ثم نفّذ `scripe docs sync --lang all` لتحديث ملفات Markdown.

---

## See Also

- [توثيق Localization](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [توثيق Arch Intel](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [توثيق Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

