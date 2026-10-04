# Plugin-SDK-Referenz

Umfassende Referenz für das Host-Plugin-Kommunikations-SDK — PluginBridge, Nachrichtentypen, Brückenklassen und Tier-1/2-Entwicklungsleitfäden.

Das Plugin-SDK stellt die gesamte Infrastruktur für die bidirektionale Kommunikation zwischen der SCRIPE-Hostanwendung und Plugin-Frontends bereit.

> [!NOTE]
> **SDK-Standort**
> 
> Das SDK befindet sich in src/core/plugins/ und ist auf Protokollebene vollständig framework-agnostisch.

## Nachrichtenprotokoll

Die gesamte Kommunikation erfolgt über typisierte Host- und Plugin-Nachrichten.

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

PluginBridge ist der sichere Kommunikationskanal mit Ursprungsvalidierung.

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

## PluginFrame-Komponente

PluginFrame rendert Tier-2-Plugins in isolierten Sandboxed-iFrames mit automatischem Handshake.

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

## Sandbox-Ausführungslebenszyklus

Isolierte Laufzeitumgebung mit strikten Begrenzungen für CPU, Speicher, Netzwerk und Rechte.

```mermaid
graph TD
    hostFrame["Iframe-Sandbox Initialisieren"]
    %% hostFrame: Sichere Origin-Isolation im Viewport des Host-Systems laden.
    postMessageReady(["PostMessage-Handshake"])
    %% postMessageReady: Bidirektionales Bridge-Protokoll mit Origin-Validierung aufbauen.
    tokenRequest(["Begrenzter Zugriffstoken"])
    %% tokenRequest: Kurzlebigen OAuth-Token mit minimalen Berechtigungen ausstellen.
    gatewayCall{{"Gateway-Proxy"}}
    %% gatewayCall: Authentifizierte API-Anfragen über den Mandanten-Proxy leiten.
    sandboxCheck["Sandbox-Durchsetzung"]
    %% sandboxCheck: CSP- und Sandbox-Beschränkungen verhindern unbefugte Zugriffe.
    logEvent(["Telemetrie & Überwachung"])
    %% logEvent: Ausführungsmetriken und Sicherheitsereignisse manipulationssicher protokollieren.
    hostFrame -->|"Frame zu Handshake"| postMessageReady
    postMessageReady -->|"Handshake zu Token-Ausstellung"| tokenRequest
    tokenRequest -->|"Token zu Gateway-Proxy"| gatewayCall
    gatewayCall -->|"Proxy zu Sandbox-Prüfung"| sandboxCheck
    sandboxCheck -->|"Prüfung zu Audit-Protokoll"| logEvent
```

## Brückenklassen

Spezialisierte Brückenklassen für Design, Authentifizierung, Navigation und Benachrichtigungen.

| Klasse | Verantwortung | Nachrichtentyp |
| --- | --- | --- |
| PluginThemeSync | Übertragen des Host-Designs (Modus, Akzent, Textrichtung) an das iFrame | THEME_UPDATE |
| PluginAuthRelay | Bereitstellung bereichsbezogener Tokens auf Anfrage des Plugins | AUTH_TOKEN_REQUEST → AUTH_TOKEN |
| PluginNavigationBridge | Auslösen von Navigationen auf Host-Ebene durch das Plugin | NAVIGATE_REQUEST → NAVIGATE_CONFIRMED |
| PluginToastBridge | Weiterleitung von Toast-Benachrichtigungen an das Host-System | TOAST |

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

React-Kontext zur zentralen Verdrahtung aller Plugin-Brücken.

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

In-Process-EventBus für plattformweite Plugin-Ereignisse.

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

## Tier-1-Plugin-Entwicklung

Tier 1 integriert via IPluginStartup im .NET-Backend und Module Federation im React-Frontend.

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

## Tier-2-Plugin-Entwicklung

Tier 2 läuft als eigenständige Web-App in einer isolierten iframe-Sandbox mit postMessage-Protokoll.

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

## Datenspeicher-API

Isolierter Key-Value-Store je Installation und Namespace mit maximal 64 KB je Wert.

> [!WARNING]
> **Ratenbegrenzung für Speicherzugriffe**
> 
> Zugriffe unterliegen dem Tier-2-Gateway-Kontingent von maximal 60 Anfragen pro Minute.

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

- [Plugin-System Übersicht](../../technical-docs/19-module-plugins)
- [Frontend-Architektur](../../technical-docs/02-architecture)

