# حماية البيانات والخصوصية

ضمانات التشفير، واستراتيجيات التشفير في حالة السكون (At-rest)، وضوابط الخصوصية الشاملة.

حماية بيانات المستخدم أمر بالغ الأهمية. تستخدم SCRIPE استراتيجيات الدفاع المتعمق، باستخدام تشفير بمستوى عسكري وحواجز منطقية لضمان أن الوصول غير المصرح به للبيانات مستحيل رياضياً.

## بنية التشفير من البداية إلى النهاية

| Layer | Type | Implementation |
| --- | --- | --- |
| Transport | TLS 1.3 | All API requests encrypted in transit |
| At Rest | AES-256 | Database TDE (transparent data encryption) |
| Field Level | AES-256-CBC | Sensitive fields encrypted individually |
| ID Parameters | AES encryption | All entity IDs encrypted in URLs |
| Tokens | RS256 | JWT tokens with asymmetric signing |
| Passwords | Bcrypt | One-way hashing with configurable work factor |

## إسقاط البيانات الصارم

أوقف الاسترجاع المفرط للبيانات. يضمن تعيين الإسقاط (Projection) الديناميكي الخاص بنا أن واجهات برمجة التطبيقات تستعلم وتسلسل فقط الأعمدة الدقيقة التي تطلبها الواجهة الأمامية، مما يمنع التعرض غير المقصود لحقول الواجهة الخلفية الحساسة مثل تجزئات كلمات المرور أو بيانات الرواتب.

<!-- Field Projection Configuration -->
```json
{
  "role": "HR_Viewer",
  "projections": {
    "Employee": {
      "hidden": ["salary", "ssn", "bankAccount", "medicalInfo"],
      "masked": ["phone", "email"],
      "readOnly": ["department", "position"]
    }
  }
}

// API Response for HR_Viewer role:
{
  "name": "John Doe",
  "department": "Engineering",
  "phone": "***-***-4567",     // Masked
  "email": "j***@example.com"  // Masked
  // salary, ssn, bankAccount, medicalInfo → not present
}
```

## دفاع لا يمكن اختراقه ضد CSRF

إيقاف الاختراق عبر المواقع (Cross-Origin) فوراً. تتطلب جميع نقاط نهاية واجهة برمجة التطبيقات القابلة للتعديل رموزاً تشفيرية مضادة للتزوير. من خلال ربط تأكيدات CSRF تلقائياً بـ JWT الخاصة بالمستخدم وملفات تعريف الارتباط (Cookies) الآمنة من نوع SameSite، تقضي SCRIPE تماماً على متجهات تزوير الطلبات عبر المواقع.

## منع هجمات إعادة التشغيل (Replay Attacks)

من خلال فرض التحقق الصارم من قيمة Nonce في JWT، وانتهاء صلاحية الرمز المميز، والطوابع الزمنية الموقعة تشفيرياً، ترفض بوابة واجهة برمجة التطبيقات الخاصة بنا حمولات الطلبات المعترضة أو المكررة تلقائياً.

<!-- Anti-Replay Protection Flow -->
```text
Client                         Server
  │                               │
  │  Generate Nonce + Timestamp   │
  │  ──────────────────────────>  │
  │                               │  1. Check timestamp within window
  │                               │  2. Check nonce not seen before
  │                               │  3. Store nonce in sliding window
  │                               │  4. Process request
  │  <──────────────────────────  │
  │         Response              │
  │                               │
  │  Replay same request          │
  │  ──────────────────────────>  │
  │                               │  ✗ Nonce already used → 409 Conflict
  │  <──────────────────────────  │
  │     409 Conflict              │
```

## إنشاء معرّفات مبهمة (Opaque IDs)

نستخدم معرّفات (UUIDs v7) قوية ومتسلسلة بالإضافة إلى Hashids لمنع الأعداد الصحيحة المتسلسلة سهلة التخمين من كشف سرعة نمو الأعمال. معرّفات الكائنات مبهمة بطبيعتها ومنفصلة عن الهوية المادية في قاعدة البيانات.

| Aspect | Without ID Encryption | With ID Encryption |
| --- | --- | --- |
| URL example | /api/users/42 | /api/users/aGVsbG8gd29ybGQ= |
| Parameter tampering | Easy: change 42 to 43 | Impossible: encrypted |
| Data enumeration | Trivial: iterate 1, 2, 3... | Prevented: non-sequential |
| Information leakage | Reveals total record count | No count information |

---

## See Also

- [وضع أمان بانعدام الثقة (Zero-Trust Posture)](../../commercial-docs/23-security)
- [أمان المحيط والبنية التحتية](../../commercial-docs/23-security)

