# Referencia del SDK de Plugins

Referencia exhaustiva del SDK de comunicación entre host y plugins: PluginBridge, tipos de mensajes, clases puente y guías de desarrollo Tier 1/2.

El SDK de plugins proporciona toda la infraestructura para la comunicación bidireccional entre la aplicación anfitriona y los frontends de los plugins.

> [!NOTE]
> **Ubicación del SDK**
> 
> El SDK reside en src/core/plugins/ y es agnóstico del framework frontend a nivel de protocolo.

## Protocolo de Mensajes

Toda la comunicación se realiza mediante uniones tipadas de mensajes validados.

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

Canal seguro de comunicación que valida event.origin en cada mensaje entrante.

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

## Componente PluginFrame

Renderiza plugins Tier 2 en un iframe aislado con soporte para READY, RESIZE y navegación.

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

## Ciclo de Ejecución en Aislamiento (Sandbox)

Entorno confinado con límites infranqueables de procesador, memoria, tráfico de red y permisos.

```mermaid
graph TD
    hostFrame["Montaje de Sandbox Iframe"]
    %% hostFrame: Inicializar contenedor de aislamiento seguro dentro del viewport principal.
    postMessageReady(["Negociación PostMessage"])
    %% postMessageReady: Establecer protocolo de puente bidireccional con validación de origen.
    tokenRequest(["Token de Acceso Limitado"])
    %% tokenRequest: Emitir token temporal de OAuth restringido a los permisos del plugin.
    gatewayCall{{"Proxy de Pasarela"}}
    %% gatewayCall: Enrutar peticiones autenticadas a través del proxy con limitación de tasa.
    sandboxCheck["Aplicación de Sandbox"]
    %% sandboxCheck: Restricciones CSP y sandbox para evitar accesos no autorizados.
    logEvent(["Telemetría y Auditoría"])
    %% logEvent: Registrar métricas de ejecución y eventos en el flujo de auditoría.
    hostFrame -->|"Marco a Negociación"| postMessageReady
    postMessageReady -->|"Negociación a Emisión de Token"| tokenRequest
    tokenRequest -->|"Token a Proxy de Pasarela"| gatewayCall
    gatewayCall -->|"Proxy a Verificación de Sandbox"| sandboxCheck
    sandboxCheck -->|"Verificación a Registro de Auditoría"| logEvent
```

## Clases Puente

Clases modulares para sincronización de tema, tokens de autenticación, rutas y notificaciones.

| Clase | Responsabilidad | Mensaje Manejado |
| --- | --- | --- |
| PluginThemeSync | Enviar tema del anfitrión (modo, acento, dirección) al iframe | THEME_UPDATE |
| PluginAuthRelay | Servir tokens acotados cuando el iframe solicita credenciales | AUTH_TOKEN_REQUEST → AUTH_TOKEN |
| PluginNavigationBridge | Permitir al iframe activar navegación en la ventana anfitriona | NAVIGATE_REQUEST → NAVIGATE_CONFIRMED |
| PluginToastBridge | Reenviar solicitudes de toast al sistema de notificaciones global | TOAST |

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

Contexto React que conecta puentes y relés para las vistas de plugins.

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

Bus de eventos en memoria para notificaciones internas de plugins.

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

## Desarrollo de Extensiones Tier 1

Integración profunda en backend vía IPluginStartup y frontend compartido vía Module Federation.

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

## Desarrollo de Extensiones Tier 2

Aplicaciones web autónomas incrustadas en iframes con comunicación gobernada por postMessage.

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

## API de Almacenamiento Aislado

Depósito clave-valor independiente por instalación y espacio de nombres con un máximo de 64 KB por clave.

> [!WARNING]
> **Límites de Peticiones en el Almacén**
> 
> Las lecturas y escrituras consumen cuota de la pasarela Tier 2 (hasta 60 solicitudes por minuto).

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

- [Visión General del Sistema de Plugins](../../technical-docs/19-module-plugins)
- [Arquitectura del Frontend](../../technical-docs/02-architecture)

