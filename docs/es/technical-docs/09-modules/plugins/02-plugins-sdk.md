# [modules.plugins.sdk.title]

[modules.plugins.sdk.intro]

> [!NOTE]
> **[modules.plugins.sdk.infoTitle]**
> 
> [modules.plugins.sdk.infoContent]

## [modules.plugins.sdk.protocolTitle]

[modules.plugins.sdk.protocolIntro]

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

## [modules.plugins.sdk.bridgeTitle]

[modules.plugins.sdk.bridgeIntro]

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

## [modules.plugins.sdk.frameTitle]

[modules.plugins.sdk.frameIntro]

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

## [modules.plugins.sdk.executionTitle]

[modules.plugins.sdk.executionIntro]

```mermaid
graph TD
    hostFrame["[modules.plugins.sdk.nodeExecMount]"]
    %% hostFrame: [modules.plugins.sdk.nodeExecMountDesc]
    postMessageReady(["[modules.plugins.sdk.nodeExecReady]"])
    %% postMessageReady: [modules.plugins.sdk.nodeExecReadyDesc]
    tokenRequest(["[modules.plugins.sdk.nodeExecToken]"])
    %% tokenRequest: [modules.plugins.sdk.nodeExecTokenDesc]
    gatewayCall{{"[modules.plugins.sdk.nodeExecGateway]"}}
    %% gatewayCall: [modules.plugins.sdk.nodeExecGatewayDesc]
    sandboxCheck["[modules.plugins.sdk.nodeExecSandbox]"]
    %% sandboxCheck: [modules.plugins.sdk.nodeExecSandboxDesc]
    logEvent(["[modules.plugins.sdk.nodeExecLog]"])
    %% logEvent: [modules.plugins.sdk.nodeExecLogDesc]
    hostFrame -->|"[modules.plugins.sdk.connExecFrame]"| postMessageReady
    postMessageReady -->|"[modules.plugins.sdk.connExecReady]"| tokenRequest
    tokenRequest -->|"[modules.plugins.sdk.connExecRequest]"| gatewayCall
    gatewayCall -->|"[modules.plugins.sdk.connExecForward]"| sandboxCheck
    sandboxCheck -->|"[modules.plugins.sdk.connExecCheck]"| logEvent
```

## [modules.plugins.sdk.bridgesTitle]

[modules.plugins.sdk.bridgesIntro]

| [modules.plugins.sdk.bridgeClass] | [modules.plugins.sdk.bridgeRole] | [modules.plugins.sdk.bridgeMsg] |
| --- | --- | --- |
| PluginThemeSync | [modules.plugins.sdk.roleTheme] | THEME_UPDATE |
| PluginAuthRelay | [modules.plugins.sdk.roleAuth] | AUTH_TOKEN_REQUEST → AUTH_TOKEN |
| PluginNavigationBridge | [modules.plugins.sdk.roleNav] | NAVIGATE_REQUEST → NAVIGATE_CONFIRMED |
| PluginToastBridge | [modules.plugins.sdk.roleToast] | TOAST |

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

## [modules.plugins.sdk.providerTitle]

[modules.plugins.sdk.providerIntro]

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

## [modules.plugins.sdk.eventBusTitle]

[modules.plugins.sdk.eventBusIntro]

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

## [modules.plugins.sdk.tier1Title]

[modules.plugins.sdk.tier1Intro]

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

## [modules.plugins.sdk.tier2Title]

[modules.plugins.sdk.tier2Intro]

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

## [modules.plugins.sdk.dataStoreTitle]

[modules.plugins.sdk.dataStoreIntro]

> [!WARNING]
> **[modules.plugins.sdk.dataStoreWarningTitle]**
> 
> [modules.plugins.sdk.dataStoreWarningContent]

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

- [Módulo de Cumplimiento](../../technical-docs/09-modules/plugins)
- [Arquitectura del Frontend](../../technical-docs/02-architecture)

