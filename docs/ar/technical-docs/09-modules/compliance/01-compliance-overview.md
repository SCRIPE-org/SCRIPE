# وحدة الامتثال

أتمتة الامتثال لـ GDPR وCCPA وPDPA — بروفايلات اللوائح، إدارة طلبات الموضوعات، الموافقة، الاحتفاظ بالبيانات، الجرد، وإنشاء التقارير.

وحدة الامتثال هي محرك الامتثال التنظيمي المدمج في NEXORA. تساعد مشغلي المنصة ومستأجريهم على الالتزام بأبرز قوانين حماية البيانات (GDPR وCCPA وPDPA) من خلال أدوات مؤتمتة لإدارة طلبات الموضوعات وسجلات الموافقة وسياسات الاحتفاظ وإنشاء تقارير جاهزة للتدقيق.

## ما هي وحدة الامتثال؟

توفر وحدة الامتثال ستة أنظمة فرعية مترابطة تغطي دورة حياة الامتثال الكاملة. بدلاً من بناء أدوات الامتثال من الصفر، يحصل مستأجرو NEXORA على نظام جاهز للإنتاج يتتبع ويؤتمت ويُعلم عن التزاماتهم بحماية البيانات.

## ستة أنظمة فرعية

يتعامل كل نظام فرعي مع مجال امتثال محدد:

**ستة أنظمة فرعية**

```mermaid
graph TD
    dsr(["DSR Engine"])
    %% dsr: Handles Subject Requests (Export, Erasure, Rectification)
    consent(["Consent Ledger"])
    %% consent: Immutable tracking of consent states & snapshots
    retention(["Retention Jobs"])
    %% retention: Enforces data destruction policies based on age
    inventory{{"Data Inventory"}}
    %% inventory: Maps sensitive PII locations across modules
    reports(["Reporting"])
    %% reports: Generates RoPA and DPIA compliance reports
    identity["Identity Module"]
    %% identity: Provides User/Admin context & Auth
    entitlements["Entitlements Module"]
    %% entitlements: Feature-gates compliance capabilities
    identity -->|"initiates requests"| dsr
    identity -->|"grants/revokes"| consent
    entitlements -->|"gates policies"| retention
    inventory -->|"guides erasure"| dsr
    inventory -->|"targets data"| retention
    dsr -->|"audit trails"| reports
    consent -->|"audit trails"| reports
```

## معمارية الخلفية

تتبع خلفية الامتثال تخطيط وحدة NEXORA القياسي ذي 3 مشاريع (النطاق / التطبيق / البنية التحتية) مع ComplianceDbContext وComplianceController مخصصين.

## معمارية الواجهة الأمامية

تُنظَّم الواجهة الأمامية كستة وحدات فرعية مستقلة ضمن src/modules/compliance/، كل منها مع طبقاتها الخاصة للنطاق والبيانات والعرض.

## نظرة عامة على نقاط نهاية API

جميع نقاط النهاية تحت /api/v1/compliances/ وتتطلب المصادقة بصلاحية compliance.view.

---

## See Also

- [طلبات موضوع البيانات (DSR)](../../technical-docs/09-modules/compliance)
- [إدارة الموافقة](../../technical-docs/09-modules/compliance)
- [سياسات الاحتفاظ بالبيانات](../../technical-docs/09-modules/compliance)

