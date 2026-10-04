# Справочник Plugin SDK

Полная спецификация SDK взаимодействия между хостом и плагинами: PluginBridge, типы сообщений, мостовые классы и гайды Tier 1/2.

Plugin SDK предоставляет готовую инфраструктуру для безопасного двустороннего взаимодействия между ядром SCRIPE и внешними плагинами.

> [!NOTE]
> **Расположение SDK**
> 
> SDK находится в src/core/plugins/ и не зависит от UI-фреймворка на уровне протокола обмена сообщениями.

## Протокол Сообщений

Все взаимодействие стандартизировано строгой типизацией команд HostToPluginMessage и PluginToHostMessage.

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

## Класс PluginBridge

Обеспечивает валидацию источника event.origin для предотвращения атак подмены контекста.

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

## Компонент PluginFrame

Рендерит плагины Tier 2 в изолированном iframe с автоматическим рукопожатием READY и RESIZE.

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

## Жизненный Цикл Выполнения в Песочнице

Изолированная среда выполнения с жесткими лимитами процессорного времени, памяти и сетевого доступа.

```mermaid
graph TD
    hostFrame["Запуск Iframe-Песочницы"]
    %% hostFrame: Инициализация защищенного контейнера изоляции источника в родительском окне.
    postMessageReady(["Квитирование PostMessage"])
    %% postMessageReady: Установление протокола двустороннего моста с валидацией источника.
    tokenRequest(["Ограниченный Токен Доступа"])
    %% tokenRequest: Выпуск краткосрочного токена OAuth с минимально необходимыми правами.
    gatewayCall{{"Шлюз Прокси"}}
    %% gatewayCall: Маршрутизация запросов API через прокси арендатора с лимитом частоты.
    sandboxCheck["Контроль Песочницы"]
    %% sandboxCheck: Ограничения CSP и sandbox для предотвращения несанкционированного доступа.
    logEvent(["Телеметрия и Аудит"])
    %% logEvent: Запись метрик выполнения и событий безопасности в неизменяемый поток аудита.
    hostFrame -->|"Фрейм к Квитированию"| postMessageReady
    postMessageReady -->|"Квитирование к Выпуску Токена"| tokenRequest
    tokenRequest -->|"Токен к Шлюзу Прокси"| gatewayCall
    gatewayCall -->|"Прокси к Контролю Песочницы"| sandboxCheck
    sandboxCheck -->|"Контроль к Журналу Аудита"| logEvent
```

## Мостовые Классы

Специализированные адаптеры для передачи темы оформления, токенов, маршрутизации и уведомлений.

| Класс | Зона Ответственности | Тип Сообщения |
| --- | --- | --- |
| PluginThemeSync | Передача темы хоста (цветовая схема, акценты, направление) в iframe | THEME_UPDATE |
| PluginAuthRelay | Выдача ограниченных токенов доступа по запросу из iframe | AUTH_TOKEN_REQUEST → AUTH_TOKEN |
| PluginNavigationBridge | Инициация навигации в хост-приложении по команде из плагина | NAVIGATE_REQUEST → NAVIGATE_CONFIRMED |
| PluginToastBridge | Маршрутизация всплывающих уведомлений в глобальную систему тостов | TOAST |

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

Контекст React, связывающий мосты и шины событий для страниц расширений.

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

Внутрипроцессная шина событий для передачи платформенных уведомлений плагинов.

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

## Разработка Плагинов Tier 1

Глубокая интеграция через IPluginStartup на сервере и единый экземпляр React через Module Federation.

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

## Разработка Плагинов Tier 2

Автономные веб-приложения во фреймах iframe с безопасным протоколом обмена через postMessage.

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

## API Выделенного Хранилища Данных

Изолированное хранилище ключ-значение под каждую установку с ограничением до 64 КБ на запись.

> [!WARNING]
> **Лимиты на Операции с Данными**
> 
> Запросы проходят через шлюз Tier 2 и ограничены лимитом в 60 обращений в минуту на установку.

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

- [Обзор системы плагинов](../../technical-docs/19-module-plugins)
- [Архитектура фронтенда](../../technical-docs/02-architecture)

