# مرجع SDK للمكونات الإضافية

مرجع كامل لـ SDK للاتصال بين المضيف والمكون الإضافي — PluginBridge، أنواع الرسائل، فئات الجسر، وأدلة تطوير الفئة 1 و2.

يوفر SDK للمكونات الإضافية جميع البنية التحتية للاتصال ثنائي الاتجاه بين تطبيق مضيف SCRIPE والواجهات الأمامية للمكون الإضافي. تتصل مكونات الفئة 2 عبر postMessage للإطار؛ وتستخدم مكونات الفئة 1 اتحاد الوحدات (Module Federation) مع React مشترك.

> [!NOTE]
> **يعيش SDK في src/core/plugins/**
> 
> يعتبر SDK محايدًا لإطار العمل على مستوى بروتول الرسائل. يمكن بناء إطارات المكونات الإضافية للفئة 2 باستخدام أي إطار عمل (React, Vue, Svelte, vanilla JS) طالما أنها تطبق عقد postMessage.

## بروتوكول الرسائل

يستخدم كل الاتصال بين المضيف والمكون الإضافي اتحادًا محددًا من الرسائل. يرسل المضيف HostToPluginMessage؛ ويرسل المكون الإضافي PluginToHostMessage.

<!-- types.ts -->
<!-- highlight lines: 2, 9 -->
```typescript
// Messages the HOST sends TO the plugin iframe
type HostToPluginMessage =
  | { type: "THEME_UPDATE";     payload: { mode: "dark"|"light"; accent: string; direction: "ltr"|"rtl" } }
  | { type: "AUTH_TOKEN";       payload: { accessToken: string; expiresAt: number } }
  | { type: "LANGUAGE_CHANGE";  payload: { language: "en"|"ar"; direction: "ltr"|"rtl" } }
  | { type: "TENANT_CONTEXT";   payload: { tenantId: string; tenantName: string; features: string[] } }
  | { type: "NAVIGATE_CONFIRMED"; payload: { path: string } }
  | { type: "PLUGIN_EVENT";     payload: { eventType: string; data: unknown } };

// Messages the PLUGIN sends TO the host
type PluginToHostMessage =
  | { type: "READY" }
  | { type: "NAVIGATE_REQUEST"; payload: { path: string } }
  | { type: "TOAST";            payload: { variant: "success"|"error"|"warning"|"info"; title: string; message?: string } }
  | { type: "RESIZE";           payload: { height: number } }
  | { type: "AUTH_TOKEN_REQUEST" }
  | { type: "OPEN_DIALOG";      payload: { title: string; content: string } }
  | { type: "CLOSE";            payload?: { reason?: string } };
```

## PluginBridge

يعتبر PluginBridge هو قناة الاتصال منخفضة المستوى. يتحقق من event.origin في كل رسالة واردة لمنع الانتحال، ويوجه الرسائل إلى نافذة iframe الصحيحة.

<!-- PluginBridge usage -->
```typescript
const iframeRef = useRef<HTMLIFrameElement>(null);
const bridge = new PluginBridge("https://plugin.example.com", iframeRef);

bridge.mount(); // starts listening to window messages

const unsub = bridge.onMessage((msg) => {
  if (msg.type === "READY") console.log("Plugin loaded!");
  if (msg.type === "TOAST") showToast(msg.payload);
});

bridge.send({ type: "THEME_UPDATE", payload: { mode: "dark", accent: "#6366f1", direction: "ltr" } });

// Cleanup
bridge.unmount();
unsub();
```

## PluginFrame

يعتبر PluginFrame هو مكون React الذي يعرض مكونًا إضافيًا من الفئة 2 في إطار iframe معزول. ينشئ تلقائيًا PluginBridge، ويتعامل مع رسائل READY/RESIZE/NAVIGATE_REQUEST/TOAST، ويعرض هيكلًا عظميًا أثناء التحميل.

<!-- PluginFrame usage -->
```tsx
import { PluginFrame } from "@core/plugins/plugin-sdk/PluginFrame";

<PluginFrame
  pluginKey="my-tier2-plugin"
  frontendUrl="https://plugin.example.com/ui"
  installationId={installationId}
  className="min-h-[500px]"
/>
```

## دورة حياة التنفيذ المعزول

تعزل دورة حياة التنفيذ المعزول كود الطرف الثالث. وهي تؤسس صندوق حماية إطار آمن، وبروتوكولات تبادل الرسائل، واسترجاع الرموز محددة النطاق، وتوجيه بوابة واجهة برمجة التطبيقات المقاسة، والتسجيل المضاف فقط.

```mermaid
graph TD
    hostFrame["تحميل PluginFrame"]
    %% hostFrame: المضيف يحمل إطار iframe. حذف allow-same-origin يعزل التخزين المحلي، الكوكيز، وسياق المستند.
    postMessageReady(["حدث READY"])
    %% postMessageReady: الإطار يبث READY. يتحقق المضيف من أصل المرسل ويوصل قناة اتصال PluginBridge.
    tokenRequest(["تبادل الرموز"])
    %% tokenRequest: الإطار يطلب رمز مصادقة. يرجع المضيف رمز JWT محدد النطاق وقصير الأجل مع admin=false ومطالبات إذن مخصصة.
    gatewayCall{{"وكيل البوابة"}}
    %% gatewayCall: يطلب الإطار الخلفية عبر وكيل عكسي. يقوم بتصفية الترويسات العابرة ويفك تشفير معرفات التثبيت.
    sandboxCheck["حد معدل صندوق الحماية"]
    %% sandboxCheck: يتحقق محدد معدل الطلبات المدعوم بريديس من القيود مقابل حصة Plugins.MaxApiCallsPerMinute للمستأجر.
    logEvent(["التدقيق والويب هوكس"])
    %% logEvent: يسجل سياق التنفيذ (الحالة، المدة) في قاعدة البيانات ويوزع الأحداث مثل plugin.rate_limit_exceeded.
    hostFrame -->|"تحميل"| postMessageReady
    postMessageReady -->|"مصافحة"| tokenRequest
    tokenRequest -->|"استدعاء REST"| gatewayCall
    gatewayCall -->|"مقياس الحصة"| sandboxCheck
    sandboxCheck -->|"تسجيل النتيجة"| logEvent
```

## فئات الجسر

تتعامل كل فئة جسر مع اهتمام محدد. قم بتحميلها بعد إنشاء PluginBridge وإلغاء تحميلها عند التطهير.

| الفئة | المسؤولية | الرسالة التي يتم التعامل معها |
| --- | --- | --- |
| PluginThemeSync | دفع سمة المضيف (الوضع، اللكنة، الاتجاه) إلى إطار iframe | THEME_UPDATE |
| PluginAuthRelay | تقديم رموز محددة النطاق عندما يطلبها الإطار | AUTH_TOKEN_REQUEST → AUTH_TOKEN |
| PluginNavigationBridge | السماح للإطار ببدء التنقل من جانب المضيف | NAVIGATE_REQUEST → NAVIGATE_CONFIRMED |
| PluginToastBridge | توجيه طلبات التنبيه من الإطار إلى نظام إشعارات المضيف | TOAST |

<!-- Mounting all relays -->
```typescript
const navBridge   = new PluginNavigationBridge(bridge, (path) => router.push(path));
const toastBridge = new PluginToastBridge(bridge, { success, error, info, warning });
const authRelay   = new PluginAuthRelay(bridge, () => fetchScopedToken(installationId));

navBridge.mount();
toastBridge.mount();
authRelay.mount();

// On unmount:
return () => { navBridge.unmount(); toastBridge.unmount(); authRelay.unmount(); };
```

## PluginHostProvider

يعتبر PluginHostProvider سياق React يربط جميع الجسور والمرحلات معًا. غلف صفحات المكون الإضافي به لتوفير createBridgeFor وsyncTheme وmountRelays للمكونات التابعة.

<!-- PluginHostProvider setup -->
```tsx
import { PluginHostProvider } from "@core/plugins/plugin-host/PluginHostProvider";

// In your root layout or plugin page:
<PluginHostProvider getPluginToken={(installationId) => fetchPluginToken(installationId)}>
  <PluginFrame ... />
</PluginHostProvider>

// Inside a child component:
const { createBridgeFor, syncTheme, mountRelays } = usePluginHostContext();
```

## PluginEventBus

يسمح PluginEventBus داخل العمليات لأي جزء من التطبيق المضيف بالتفاعل مع أحداث دورة حياة المكون الإضافي دون اقتران مباشر. يتم تصدير مفرِّق فردي pluginEventBus للراحة.

<!-- PluginEventBus -->
```typescript
import { pluginEventBus } from "@core/plugins/plugin-sdk/PluginEventBus";

// Subscribe anywhere
const unsub = pluginEventBus.on<{ installationId: string }>("plugin.activated", (data) => {
  console.log("Plugin activated:", data.installationId);
});

// Emit from lifecycle handlers
pluginEventBus.emit("plugin.activated", { installationId: "abc-123" });

// Cleanup
unsub();
```

## تتطوير المكونات الإضافية للفئة 1

تتكامل مكونات الفئة 1 على مستوى .NET عبر IPluginStartup وعلى مستوى الواجهة الأمامية عبر اتحاد الوحدات (Module Federation). وتشارك المكونات نسخة React الخاصة بالمضيف.

#### modules.plugins.sdk.tab1Backend

```csharp
// Implement IPluginStartup in your plugin project
public class MyPluginStartup : IPluginStartup
{
    public void ConfigureServices(IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<IMyService, MyService>();
    }

    public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
    {
        // optional middleware
    }
}
```

#### modules.plugins.sdk.tab1Frontend

```tsx
// Expose your component via Module Federation
/**
 * Exported function defining parameters and fields for my plugin configurations.
 */
export default function MyPlugin({ installationId }: { installationId: string }) {
  return <div>Tier 1 Plugin — {installationId}</div>;
}

// webpack.config.js
new ModuleFederationPlugin({
  name: "my_plugin",           // workspaceKey with underscores
  filename: "remoteEntry.js",
  exposes: { "./Plugin": "./src/Plugin" },
  shared: { react: { singleton: true, requiredVersion: "^19.0.0" } },
})
```

#### modules.plugins.sdk.tab1Host

```tsx
import { ModuleFederationLoader } from "@core/plugins/tier1/ModuleFederationLoader";

<ModuleFederationLoader
  pluginKey="my-plugin"
  baseUrl="https://my-plugin.internal"
  installationId={installationId}
/>
```

## تطوير المكونات الإضافية للفئة 2

مكونات الفئة 2 هي تطبيقات ويب مستقلة تستضاف على عناوين URL الخاصة بها. يقوم المضيف بتضمينها في إطار iframe معزول. يجب أن يطبق المكون بروتوكول postMessage.

<!-- Tier 2 iframe contract -->
<!-- highlight lines: 1, 4, 7, 20, 23, 26 -->
```typescript
// 1. Announce readiness (required — host shows skeleton until received)
window.parent.postMessage({ type: "READY" }, "*");

// 2. Request a scoped auth token
window.parent.postMessage({ type: "AUTH_TOKEN_REQUEST" }, "*");

// 3. Listen for host messages (ALWAYS validate origin)
window.addEventListener("message", (event) => {
  if (event.origin !== "https://your-scripe-host.com") return;

  const msg = event.data;
  if (msg.type === "AUTH_TOKEN") {
    myApiClient.setToken(msg.payload.accessToken);
  }
  if (msg.type === "THEME_UPDATE") {
    document.documentElement.dataset.theme = msg.payload.mode;
    document.dir = msg.payload.direction;
  }
});

// 4. Trigger host notifications
window.parent.postMessage({ type: "TOAST", payload: { variant: "success", title: "Saved!" } }, "*");

// 5. Request internal navigation (only "/" prefix allowed)
window.parent.postMessage({ type: "NAVIGATE_REQUEST", payload: { path: "/plugins/installed" } }, "*");

// 6. Resize the container
window.parent.postMessage({ type: "RESIZE", payload: { height: 800 } }, "*");
```

## واجهة برمجة تطبيقات مخزن البيانات

تحصل مكونات الفئة 2 على مخزن مفتاح-قيمة معزول. تكون جميع المفاتيح محددة النطاق لمعرف التثبيت + نطاق التسمية. الحد الأقصى لحجم القيمة هو 64 كيلوبايت.

> [!WARNING]
> **ينطبق تحديد معدل الطلبات على استدعاءات مخزن البيانات**
> 
> تمر عمليات القراءة والكتابة في مخزن البيانات عبر بوابة الفئة 2 وتحتسب ضمن حصة الـ 60 طلبًا/دقيقة لكل تثبيت.

<!-- Data Store API -->
```http
# Upsert a key (max 64KB value)
PUT /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
X-Plugin-Api-Key: {your-api-key}
Content-Type: application/json
Body: { "value": "{\"language\":\"en\"}" }

# Read all keys in namespace
GET /api/v1/plugin-api/v1/data/{installationId}/{namespace}

# Delete a key
DELETE /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
```

---

## See Also

- [نظرة عامة على نظام المكونات الإضافية](../../technical-docs/09-modules/plugins)
- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)

