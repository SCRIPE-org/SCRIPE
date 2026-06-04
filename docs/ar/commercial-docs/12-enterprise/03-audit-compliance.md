# محرك التدقيق والامتثال

مسار تدقيق بمستوى الأدلة الجنائية يلتقط طلبات HTTP، ولقطات الكيانات، والعمليات الأمنية دون فقدان أي بيانات.

حوكمة البيانات أمر غير قابل للتفاوض. تتميز SCRIPE بنظام سجل تدقيق عسكري المستوى يعمل في الخلفية، يلتقط كل عملية تعديل، ومحاولة مصادقة، وقراءة حساسة عبر النظام المعماري بأكمله دون التأثير على أداء واجهة برمجة التطبيقات.

## مسار الالتقاط غير المتزامن

مبني على نموذج اعتراض (Interceptors) في Entity Framework Core، يأخذ مسار التدقيق لقطة زمنية لكياناتك قبل وبعد التعديل. يتم تسلسل التغييرات إلى JSON وتخزينها بشكل غير قابل للتغيير.

**4-Source Audit Pipeline**

```mermaid
graph TD
    s1(["Source 1: API Request Logging"])
    s2(["Source 2: Entity Change Tracking"])
    s3{{"Source 3: Security Event Capture"}}
    s4(["Source 4: Business Operation Audit"])
    agg["Audit Aggregation Service"]
    store["Persistent Storage"]
    rt(["Real-Time SignalR Stream"])
    s1 --> agg
    s2 --> agg
    s3 --> agg
    s4 --> agg
    agg --> store
    agg --> rt
```

## الركائز الأربع للالتقاط

| Source | What's Captured | Example |
| --- | --- | --- |
| API Requests | Method, URL, status code, IP, user agent, duration | POST /api/users → 201 (45ms) |
| Entity Changes | Before/after values for every field change | Employee.Salary: 5000 → 6000 |
| Security Events | Login, logout, failed auth, password changes, 2FA | Login success from 192.168.1.1 |
| Business Ops | Custom audit entries from domain operations | Invoice #1234 approved by Manager |

## مبني للامتثال

توفر SCRIPE مساراً جاهزاً للامتثال لمعايير ISO 27001، و SOC 2، و HIPAA، و GDPR. بفضل التقاط الأحداث غير القابلة للتغيير، وضمان العزو، والعزل الصارم، يمكن للمدققين التحقق فوراً من سلامة بيانات مستأجريك.

| Framework | Requirement | SCRIPE Coverage |
| --- | --- | --- |
| SOX | Financial audit trail | Complete entity change tracking with before/after values |
| GDPR | Data access logging | All data access logged with user context |
| SOC 2 | Security monitoring | Security events captured and streamed in real-time |
| ISO 27001 | Access control audit | Full RBAC audit with permission changes tracked |
| HIPAA | PHI access tracking | Field-level audit with role-based restrictions |
| PCI-DSS | Transaction logging | All financial operations logged with timestamps |

## المراقبة في الوقت الفعلي

راقب تشغيل نظامك بملاحظة شفافة. توفر تكاملات Webhook وبث SignalR رؤى جنائية فورية، مما يمكّن فرق DevSecOps الخاصة بك من الاستجابة بشكل استباقي بدلاً من رد الفعل.

### zap بث حي عبر SignalR

راقب الأحداث الإدارية والأمنية وهي تتدفق في الوقت الفعلي عبر المنصة من خلال WebSockets محمية.

### bar-chart لوحة معلومات مرئية

تعمق فوراً في جيجابايت من بيانات التدقيق باستخدام لوحات معلومات التقارير عالية الأداء المبنية بـ Vue/Next.js.

### shield تنبيهات في الوقت الفعلي

أتمتة التنبيهات الأمنية عبر Webhooks أو Slack عند تجاوز حدود تدقيق محددة وعالية الصلاحيات.

### database الاحتفاظ التكيفي

تكوين سياسات التخزين البارد التي تقوم تلقائياً بأرشفة أو مسح سجلات التدقيق بناءً على حدود زمنية محددة للامتثال.

## تصدير جنائي وتكامل SIEM

تصدير مجموعات بيانات التدقيق الضخمة مباشرة إلى تنسيقات CSV أو Excel مشفرة، أو بثها بشكل آمن إلى حلول SIEM الحالية لديك مثل Splunk أو Datadog.

---

## See Also

- [وضع أمان بانعدام الثقة (Zero-Trust Posture)](../../commercial-docs/13-security)
- [تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)](../../commercial-docs/12-enterprise)

