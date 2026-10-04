# Login-Customizer-Studio

Visuelle Anpassung der Anmeldeseite mit 22 Layouts, Design-Tokens, Overlay-/Blur-Steuerung, hellen/dunklen Themes, WCAG AA Barrierefreiheits-Suite und einer sandboxed Live-Vorschau — ganz ohne Code.

Das Login Customizer Studio von SCRIPE ist ein leistungsstarker visueller Editor, der Mandantenadministratoren die vollständige Anpassung der Anmeldeseite ohne Programmierung ermöglicht. Das Studio bietet eine geteilte Oberfläche mit 8 Konfigurationstabs — Erscheinungsbild, Farben, Typografie, Hintergrund, Overlay, Branding-Panel, Barrierefreiheit und Erweitert — sowie eine sandboxed iframe-Vorschau rechts.

## Studio-Übersicht

Das Customizer Studio verwendet eine geteilte Architektur: Das linke Panel enthält 8 tabulierte Konfigurationsabschnitte (Erscheinungsbild, Farben, Typografie, Hintergrund, Overlay, Branding-Panel, Barrierefreiheit, Erweitert), während das rechte Panel ein sandboxed iframe bereitstellt, das die Anmeldeseite mit Live-CSS-Variablen-Injektion via postMessage rendert.

| Component | Description | Technology |
| --- | --- | --- |
| Configuration Panels | Tabbed sidebar with Appearance, Colors, Typography, Overlay controls | React + Zustand |
| Live Preview | Sandboxed iframe with real-time CSS variable injection | iframe + postMessage |
| Device Toggles | Desktop / Tablet / Mobile responsive preview | CSS resize |
| Draft System | All changes are draft until explicit publish | API + optimistic concurrency |

> [!TIP]
> Alle Studio-Änderungen arbeiten im Entwurfsmodus. Die Live-Anmeldeseite wird niemals beeinflusst, bis Sie explizit auf Veröffentlichen klicken.

## 22 Anmelde-Layouts

SCRIPE wird mit 22 produktionsbereiten Anmelde-Layouts in vier Kategorien geliefert: T1 Geteilte Layouts (6) bieten ein dediziertes Branding-Panel, T2 Ganzseitige Layouts (8) nutzen den gesamten Viewport, T3 Zentrierte Layouts (4) bieten kompakte kartenbasierte Designs, T4 Spezial-Layouts (4) bieten filmische und künstlerische Behandlungen.

| # | Layout | Type | Overlay | Branding Panel |
| --- | --- | --- | --- | --- |
| 1 | split-right | Split | ❌ | ✅ |
| 2 | split-left | Split | ❌ | ✅ |
| 3 | centered | Full-page | ❌ | ❌ |
| 4 | branded-full | Full-page | ✅ | ❌ |
| 5 | overlay | Full-page | ✅ | ❌ |
| 6 | simple | Full-page | ❌ | ❌ |
| 7 | magazine | Split | ❌ | ✅ |
| 8 | compact-sidebar | Split | ❌ | ✅ |
| 9 | floating-card | Full-page | ❌ | ❌ |
| 10 | immersive | Full-page | ✅ | ❌ |
| 11 | glass-morphism | Full-page | ✅ | ❌ |
| 12 | corner-card | Full-page | ✅ | ❌ |
| 13 | vertical-split | Split | ❌ | ✅ |
| 14 | diagonal-split | Split | ❌ | ✅ |

> [!NOTE]
> Geteilte Layouts rendern die LoginBranding-Komponente mit unabhängigen Overlay-/Blur-Steuerungen. Ganzseitige Layouts wenden Hintergrund und Overlay auf den gesamten Wrapper an. Zentrierte und Spezial-Layouts haben eigene Rendering-Strategien.

## Design-Token-Pipeline

Das Anpassungssystem basiert auf einer umfassenden Design-Token-Pipeline. Mandanteneinstellungen werden in semantische Tokens transformiert und ins Live-DOM injiziert, einschließlich 23+ barrierefreiheitsspezifischer CSS-Regeln.

**Token Pipeline**

```mermaid
graph LR
    store["Tenant Settings (JSON)"]
    tokens(["Design Tokens (24)"])
    css{{"CSS Variables"}}
    dom(["Live DOM"])
    store --> tokens
    tokens --> css
    css --> dom
```

| Token | CSS Variable | Default | Controlled By |
| --- | --- | --- | --- |
| color.primary | --login-primary | hsl(var(--primary)) | Color picker |
| color.background | --login-bg | hsl(var(--background)) | Background tab |
| color.surface | --login-surface | hsl(var(--card)) | Appearance tab |
| overlay.opacity | --login-overlay-opacity | 0.5 | Overlay slider |
| overlay.color | --login-overlay-color | #000000 | Overlay color picker |
| overlay.blur | --login-overlay-blur | 0px | Overlay blur slider |
| spacing.formWidth | --login-form-width | 420px | Spacing controls |
| spacing.cardPadding | --login-card-padding | 32px | Spacing controls |
| radius.card | --login-radius-card | 16px | Radius slider |
| bg.gradient | --login-bg-gradient | none | Background tab |
| bg.image | --login-bg-image | none | Background upload |

## Hintergrund- & Overlay-Steuerung

Hintergrund- und Overlay-Steuerungen passen sich dem ausgewählten Layout-Typ an.

| Layout Type | Background Image | Overlay Support | Branding Panel |
| --- | --- | --- | --- |
| Full-page (centered, branded-full, overlay, etc.) | On wrapper div | ✅ Where applicable | ❌ |
| Split (split-right, magazine, etc.) | On branding panel only | ✅ On form + branding sections | ✅ Independent controls |

> [!WARNING]
> Bei geteilten Layouts ist das Overlay auf den Formularbereich und das Branding-Panel unabhängig begrenzt. CSS-Variablen mit dem Wert 0 werden korrekt ausgegeben.

## Hell/Dunkel-Theme-Architektur

Der Login Customizer unterstützt unabhängige Konfigurationen für hellen und dunklen Modus. Bei aktiviertem Dunkelmodus wird ein separater Satz CSS-Variablen ausgegeben.

| Feature | Light Mode | Dark Mode |
| --- | --- | --- |
| Color scheme | Default palette | Dark panel overrides |
| Form background | Light surface | Dark surface (--login-dark-form-bg) |
| Text color | Dark text | Light text (--login-dark-text) |
| Input styling | Standard borders | Dark input backgrounds |
| Overlay vars | Standard panel overlay | Separate dark panel overlay vars |

## Branding-Panel

Das Branding-Panel (sichtbar in geteilten Layouts) bietet dedizierte Steuerungen für die Markenseite der Anmeldeseite.

| Setting | CSS Variable | Description |
| --- | --- | --- |
| Logo URL | --login-branding-logo | Tenant logo displayed in branding panel |
| Company Name | --login-branding-name | Company name text |
| Headline | --login-branding-headline | Login page headline text |
| Subtitle | --login-branding-subtitle | Login page subtitle text |
| Background | Inherited from bg tokens | Background image/gradient/color |
| Overlay | --login-panel-overlay-* | Independent overlay on branding panel |

## Entwurf / Veröffentlichen / Zurücksetzen

Das Studio implementiert einen sicheren Entwurf → Vorschau → Veröffentlichen-Workflow mit optimistischer Nebenläufigkeitskontrolle.

**Publish Workflow**

```mermaid
graph TD
    edit["Edit in Studio (Draft)"]
    preview(["Live Preview (iframe)"])
    save{{"Save Draft (API)"}}
    publish(["Publish (version++)"])
    rollback["Rollback (any snapshot)"]
    edit --> preview
    preview --> save
    save --> publish
    publish -->|"If needed"| rollback
```

> [!NOTE]
> Optimistische Nebenläufigkeit verhindert Datenverlust bei gleichzeitiger Bearbeitung. Wenn ein anderer Administrator während Ihrer Bearbeitung veröffentlicht, wird Ihre Veröffentlichung abgelehnt (409).

## Sicherer Modus

Der Sichere Modus ist ein Notfall-Fallback, der alle Mandanten-Branding-Anpassungen umgeht und die Plattform-Standardwerte wiederherstellt.

## Zugriffskontrolle

Die Login-Anpassung folgt dem rollenbasierten Zugriffskontrollmodell von SCRIPE. Das Öffnen des Customizer Studios erfordert die Berechtigung branding.manage.

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
| --- | --- | --- | --- |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Edit login branding | ✅ | ✅ | ❌ |
| Publish changes | ✅ | ✅ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |
| Toggle dark/light | ✅ | ✅ | ✅ |

## Modul-Architektur

Der Login Customizer folgt der standardmäßigen modularen Clean Architecture von SCRIPE mit Domain-, Daten- und Präsentationsschichten, einschließlich AccessibilityPanel für WCAG-Einstellungen und -Profile.

<!-- Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── data/              # API services, repositories
│   ├── domain/            # Entities, types, interfaces
│   └── presentation/
│       ├── components/
│       │   ├── StylePanel.tsx        # Main config panels
│       │   ├── LoginPreviewShell.tsx  # Live preview iframe
│       │   └── ...
│       ├── hooks/
│       │   ├── useLoginBrandingTokens.ts  # Token → CSS pipeline
│       │   └── ...
│       └── views/
│           └── CustomizerView.tsx    # Studio layout
```

> [!TIP]
> Die Komponenten BgControls und PresetDots sind absichtlich auf Modulebene definiert (nicht inline), um zu verhindern, dass React Eingabefelder während des Re-Renderings entfernt/neu montiert.

## Logo-Pfade & Auflösung

Mandanten-Logo-Assets werden in einem dedizierten lokalen oder Cloud-Speicherverzeichnis (Standard: 'FileHost/TenantLogos/') gespeichert, das über das Dateispeicherschema 'tenant-logo' strukturiert ist. Gespeicherte Dateien werden als '{TenantCode}_logo.{extension}' benannt, um Namenskollisionen zu vermeiden und die Mandantentrennung zu erzwingen. Bereitgestellte Logo-Anforderungspfade werden über '/api/files/tenant-logos/{filename}' geleitet, was Medienendungen (JPG, PNG, WEBP, GIF, SVG) validiert und ein Dateigrößenlimit von 10 MB erzwingt.

## Live-CSS-Vorschau-Pipeline

Der Live-Vorschaurahmen im Customizer Studio kommuniziert über einen sicheren, herkunftsvalidierten postMessage-Kanal unter Verwendung des useStudioBridge-Hooks. Wenn ein Administrator ein Design-Token im Seitenleistenpanel ändert, sendet das übergeordnete Fenster ein Echtzeit-postMessage-Ereignis, das das vollständige serialisierte StudioDraft-Objekt enthält. Das Vorschau-iframe (z.B. LoginPreviewShell) fängt die Nachricht ab und ruft useLoginBrandingTokens auf, um CSS-Variablen (--login-*) auf dem document :root-Element sofort zu aktualisieren und latenzfreie DOM-Neuzeichnungen bereitzustellen.

---

## See Also

- [Mandantenfähigkeit (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Authentifizierung](../../technical-docs/03-module-identity)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Multi-Page Branding](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)

