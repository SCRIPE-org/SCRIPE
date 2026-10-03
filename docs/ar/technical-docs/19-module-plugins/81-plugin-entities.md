# تعريف المكون والإصدارات

PluginDefinition وPluginVersion — الكيانان الجذريان لوحدة المكونات الإضافية اللذان يُحددان هوية المكون وقدراته وتاريخ إصداراته.

كل مكون إضافي في منظومة SCRIPE يبدأ بـ PluginDefinition — سجل الهوية الثابت. الإصدارات هي إصدارات منسوخة من ذلك التعريف. معاً يُشكّلان الأساس الذي تبني عليه التثبيتات ومفاتيح API ومخازن البيانات.

## كيان PluginDefinition

الكيان الجوهري الذي يمثل مكوناً إضافياً مسجلاً في المنصة. يحتوي على البيانات الوصفية (الاسم والوصف والأيقونة) والتهيئة (البيان والمستوى والنطاق) وارتباط المطور. يدعم كلاً من المستوى الأول (تجميع .NET مضمّن) والمستوى الثاني (خدمة HTTP خارجية).

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Key | string | Unique machine-readable identifier for this plugin (e.g. "my-plugin") |
| Name | string | English display name |
| NameAr | string | Arabic display name |
| Description | string | English description of the plugin's purpose and capabilities |
| DescriptionAr | string | Arabic description |
| Tier | PluginTier | Execution tier: Tier1 (embedded .NET assembly) or Tier2 (external HTTP service) |
| Status | PluginStatus | Lifecycle status: Draft, Active, Deprecated (default: Draft) |
| Scope | PluginScope | Deployment scope: Tenant or Platform (default: Tenant) |
| DeveloperTenantId | Guid? | Tenant that authored this plugin (null = built-in platform plugin) |
| ManifestJson | string | JSON manifest declaring capabilities, permissions, and configuration schema (default: "{}") |
| IconUrl | string? | URL to the plugin icon image |
| ScreenshotsJson | string? | JSON array of screenshot URL objects |
| ColorHue | int? | HSL hue value for auto-generated theme color |
| ColorChroma | double? | HSL chroma value for auto-generated theme color |
| WorkspaceKey | string? | Optional workspace scoping key |
| AssemblyName | string? | Tier 1 only — .NET assembly name to load |
| EntryPointType | string? | Tier 1 only — fully qualified type name of the plugin entry point |
| BaseUrl | string? | Tier 2 only — base URL of the external plugin HTTP service |
| FrontendUrl | string? | Tier 2 only — URL serving the plugin's iframe UI |
| WebhookUrl | string? | Tier 2 only — URL for receiving platform webhook deliveries |

> [!NOTE]
> تستخدم مكونات المستوى الأول AssemblyName + EntryPointType لتحديد فئة .NET المحملة في عملية المضيف. تستخدم مكونات المستوى الثاني BaseUrl + FrontendUrl + WebhookUrl للتواصل مع خدمة خارجية. تُترك حقول المستوى الآخر فارغة.

### شفرة الكيان المصدرية

<!-- Plugins.Domain/Entities/PluginDefinition.cs -->
```csharp
public class PluginDefinition : AuditableEntity<Guid>
{
    public string Key { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string DescriptionAr { get; set; } = string.Empty;
    public PluginTier Tier { get; set; }
    public PluginStatus Status { get; set; } = PluginStatus.Draft;
    public PluginScope Scope { get; set; } = PluginScope.Tenant;
    public Guid? DeveloperTenantId { get; set; }
    public string ManifestJson { get; set; } = "{}";
    public string? IconUrl { get; set; }
    public string? ScreenshotsJson { get; set; }
    public int? ColorHue { get; set; }
    public double? ColorChroma { get; set; }
    public string? WorkspaceKey { get; set; }

    // Tier 1 specific
    public string? AssemblyName { get; set; }
    public string? EntryPointType { get; set; }

    // Tier 2 specific
    public string? BaseUrl { get; set; }
    public string? FrontendUrl { get; set; }
    public string? WebhookUrl { get; set; }

    public virtual ICollection<PluginVersion> Versions { get; set; } = [];
    public virtual ICollection<PluginInstallation> Installations { get; set; } = [];
}
```

## كيان PluginVersion

يمثل إصداراً محدداً من PluginDefinition. يتتبع رقم الإصدار وملاحظات الإصدار ثنائية اللغة ولقطة البيان وما إذا كان هذا هو أحدث إصدار نشط. كل تثبيت يُثبَّت على إصدار محدد عند وقت التثبيت.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| PluginDefinitionId | Guid | FK to the parent PluginDefinition |
| Version | string | Semantic version string (e.g. "1.2.0") |
| ReleaseNotes | string? | English release notes for this version |
| ReleaseNotesAr | string? | Arabic release notes for this version |
| ManifestJson | string | Snapshot of the manifest at the time this version was published (default: "{}") |
| IsLatest | bool | Whether this is the latest active version for its definition |
| ReleasedAt | DateTime | UTC timestamp when this version was released |

## دورة حياة الإصدار

عند نشر إصدار جديد، يصبح IsLatest = true ويُخفَّض الإصدار السابق إلى IsLatest = false. تظل التثبيتات الحالية مُثبَّتة على إصدارها المثبّت حتى يُشغّل المسؤول صراحةً أمر الترقية.

```mermaid
graph LR
    draft["Draft Definition"]
    v1(["Version 1.0.0 (IsLatest)"])
    v2(["Version 2.0.0 Published"])
    v1old["Version 1.0.0 (IsLatest=false)"]
    installs(["Existing Installs Pinned to v1"])
    upgrade(["Admin Upgrades Install → v2"])
    draft -->|"first release"| v1
    v1 -->|"new version published"| v2
    v2 -->|"v1 demoted"| v1old
    v1old -->|"still pinned"| installs
    installs -->|"upgrade command"| upgrade
```

---

## See Also

- [نظرة عامة على نظام المكونات الإضافية](../../technical-docs/19-module-plugins)
- [تثبيت المكون والأمان](../../technical-docs/19-module-plugins)
- [وقت تشغيل المكون والبيانات](../../technical-docs/19-module-plugins)

