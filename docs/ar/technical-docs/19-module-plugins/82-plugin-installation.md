# تثبيت المكون والأمان

PluginInstallation وPluginApiKey وPluginPermissionGrant — الكيانات الثلاثة التي تُدير نشر المكون لكل مستأجر ومصادقة API ومنح الأذونات.

عند تثبيت مستأجر لمكون إضافي، تُنشأ ثلاثة كيانات أساسية: سجل PluginInstallation لتتبع حالة النشر، وPluginApiKey لاستدعاءات API المكون-للمنصة الآمنة، وسجلات PluginPermissionGrant لكل قدرة منصة مسموح للمكون بالوصول إليها.

## كيان PluginInstallation

يمثل تثبيت مستأجر لـ PluginDefinition محدد في PluginVersion محدد. يمكن للمستأجر تثبيت نفس المكون مرة واحدة فقط — مُطبَّق بقيد فريد على (TenantId + PluginDefinitionId).

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| PluginDefinitionId | Guid | FK to the installed PluginDefinition |
| TenantId | Guid | Tenant that installed this plugin (unique per TenantId + PluginDefinitionId) |
| PluginVersionId | Guid | FK to the specific PluginVersion pinned at install time |
| Status | InstallationStatus | Installation lifecycle status (Installing, Active, Inactive, Error, default: Installing) |
| SettingsJson | string? | Tenant-specific configuration overrides as a JSON blob |
| InstalledAt | DateTime | UTC timestamp when the install was initiated |
| InstalledByUserId | Guid | Admin user who triggered the installation |
| LastHealthCheckAt | DateTime? | UTC timestamp of the most recent health check (null = never checked) |
| HealthCheckPassing | bool | Whether the latest health check succeeded (default: true) |
| ConsecutiveHealthCheckFails | int | Count of consecutive health-check failures; reset to 0 on recovery |

> [!NOTE]
> يتم زيادة ConsecutiveHealthCheckFails بواسطة مهمة plugins-health-check الخلفية عند كل فحص فاشل وإعادته إلى 0 عند نجاح الفحص. تنتقل الحالة تلقائياً إلى Error بعد عتبة فشل قابلة للتهيئة.

## دورة حياة التثبيت

يبدأ PluginInstallation في حالة Installing بينما تُهيئ المنصة الموارد، ثم ينتقل إلى Active. يمكن للمسؤولين إلغاء تنشيطه/إعادة تنشيطه. أعطال فحص الصحة المستمرة تنقله إلى Error.

```mermaid
graph LR
    installing{{"Installing"}}
    active(["Active"])
    inactive["Inactive"]
    error["Error"]
    uninstalled["Uninstalled (soft-deleted)"]
    installing -->|"provisioning succeeds"| active
    installing -->|"provisioning fails"| error
    active -->|"admin deactivates"| inactive
    inactive -->|"admin activates"| active
    active -->|"health checks fail"| error
    error -->|"health recovers"| active
    active -->|"admin uninstalls"| uninstalled
    inactive -->|"admin uninstalls"| uninstalled
```

## كيان PluginApiKey

يمثل مفتاح API مُصدَراً لتثبيت مكون لمصادقة استدعاءات API المكون-للمنصة. يخزن قيمة المفتاح المجزأة وبادئة مقروءة للمعرّف وحالة التنشيط وانتهاء الصلاحية الاختياري.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| PluginInstallationId | Guid | FK to the plugin installation this key authenticates |
| TenantId | Guid | Tenant scope for this API key |
| KeyHash | string | Bcrypt / SHA-256 hash of the actual key value (never stored plain) |
| KeyPrefix | string | Human-readable prefix shown in the UI for identification (e.g. "sk_plug_abc") |
| IsActive | bool | Whether this key is currently active and can be used for authentication (default: true) |
| ExpiresAt | DateTime? | Optional expiration timestamp (null = never expires) |
| LastUsedAt | DateTime? | UTC timestamp of the most recent successful API call using this key |

> [!WARNING]
> تظهر قيمة مفتاح API الخام مرة واحدة فقط عند الإنشاء ولا تُخزَّن مطلقاً — يُخزَّن فقط الـ hash. يجب على المكونات تخزين المفتاح بأمان في نظام إدارة أسرارها الخاص.

## كيان PluginPermissionGrant

يسجل منح إذن صريح لتثبيت مكون ضمن مستأجر. كل منح يُخوّل المكون الوصول إلى قدرة منصة محددة. يجب على مسؤولي المنصة الموافقة صراحةً على كل إذن خلال معالج إعداد التثبيت.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| PluginInstallationId | Guid | FK to the installation receiving this permission grant |
| TenantId | Guid | Tenant scope for this grant |
| Permission | string | Platform capability being granted (e.g. "users.read", "invoices.create") |
| GrantedByUserId | Guid | Admin user who explicitly approved this permission grant |

---

## See Also

- [نظرة عامة على نظام المكونات الإضافية](../../technical-docs/19-module-plugins)
- [تعريف المكون والإصدارات](../../technical-docs/19-module-plugins)
- [وقت تشغيل المكون والبيانات](../../technical-docs/19-module-plugins)

