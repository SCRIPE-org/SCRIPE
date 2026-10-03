# Référence du SDK de Plugins

Référence exhaustive du SDK de communication hôte-plugin : PluginBridge, typage des messages, classes relais et guides Tier 1/2.

Le SDK de plugins fournit l'infrastructure essentielle à la communication bidirectionnelle entre l'application hôte et les modules externes.

> [!NOTE]
> **Emplacement du SDK**
> 
> Le SDK est situé dans src/core/plugins/ et s'avère totalement agnostique du framework utilisé.

## Protocole de Messages

Toutes les transmissions s'appuient sur une union strictement typée d'événements.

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

Canal de communication validant l'origine (event.origin) de chaque message pour bloquer l'usurpation.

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

## Composant PluginFrame

Affiche les plugins Tier 2 dans une iframe isolée sécurisée avec synchronisation dynamique.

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

## Cycle d'Exécution Cloisonnée (Sandbox)

Environnement d'exécution isolé bridant rigoureusement les quotas CPU, mémoire, flux réseau et habilitations.

```mermaid
graph TD
    hostFrame["Montage Bac à Sable Iframe"]
    %% hostFrame: Initialisation du conteneur d'isolation sécurisé dans le viewport hôte.
    postMessageReady(["Poignée de Main PostMessage"])
    %% postMessageReady: Établissement du pont bidirectionnel avec validation d'origine.
    tokenRequest(["Jeton d'Accès Délimité"])
    %% tokenRequest: Génération de jeton OAuth éphémère limité aux permissions du plugin.
    gatewayCall{{"Passerelle Proxy"}}
    %% gatewayCall: Routage des requêtes API authentifiées via le proxy avec quota d'appels.
    sandboxCheck["Sécurité du Bac à Sable"]
    %% sandboxCheck: Règles CSP et sandbox empêchant les accès non autorisés.
    logEvent(["Télémétrie et Audit"])
    %% logEvent: Enregistrement des métriques d'exécution et événements dans le flux d'audit.
    hostFrame -->|"Cadre vers Poignée de Main"| postMessageReady
    postMessageReady -->|"Poignée de Main vers Émission Jeton"| tokenRequest
    tokenRequest -->|"Jeton vers Passerelle Proxy"| gatewayCall
    gatewayCall -->|"Proxy vers Contrôle Sandbox"| sandboxCheck
    sandboxCheck -->|"Contrôle vers Journal d'Audit"| logEvent
```

## Classes Relais

Relais modulaires dédiés au thème visuel, aux jetons d'accès, au routage et aux alertes.

| Classe | Responsabilité | Message Géré |
| --- | --- | --- |
| PluginThemeSync | Diffuser le thème de l'hôte (mode, accent, direction) vers l'iframe | THEME_UPDATE |
| PluginAuthRelay | Délivrer des jetons à portée restreinte à la demande du plugin | AUTH_TOKEN_REQUEST → AUTH_TOKEN |
| PluginNavigationBridge | Permettre à l'iframe de déclencher des redirections dans l'hôte | NAVIGATE_REQUEST → NAVIGATE_CONFIRMED |
| PluginToastBridge | Relayer les notifications toast vers l'interface de l'application hôte | TOAST |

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

Contexte React centralisant l'instanciation des ponts et l'écoute des événements.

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

Bus d'événements interne pour la synchronisation asynchrone des extensions.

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

## Conception de Plugins Tier 1

Intégration directe via IPluginStartup au niveau .NET et partage de contexte React via Module Federation.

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

## Conception de Plugins Tier 2

Applications web distinctes encapsulées dans des iframes sécurisées communiquant par postMessage.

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

## API d'Entrepôt de Données Dédié

Stockage clé-valeur autonome par déploiement et espace de nommage, limité à 64 Ko par enregistrement.

> [!WARNING]
> **Régulation du Débit de Stockage**
> 
> Les flux du magasin de données transitent par la passerelle Tier 2 et décomptent sur le quota de 60 requêtes/minute.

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

- [Vue d'Ensemble du Système de Plugins](../../technical-docs/19-module-plugins)
- [Architecture du Frontend](../../technical-docs/02-architecture)

