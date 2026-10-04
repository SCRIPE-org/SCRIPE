# Estudio de Personalización de Login

Personalización visual de la página de inicio de sesión con 22 diseños, tokens de diseño, controles de superposición/desenfoque, temas claro/oscuro, suite de accesibilidad WCAG AA y vista previa en vivo aislada — sin escribir código.

El Estudio de Personalización de Login de SCRIPE es un potente editor visual que permite a los administradores de inquilinos personalizar completamente la experiencia de la página de inicio de sesión sin escribir código. El estudio proporciona una interfaz de panel dividido con paneles de configuración a la izquierda y una vista previa iframe aislada a la derecha, permitiendo retroalimentación visual en tiempo real. El estudio incluye 8 pestañas de configuración: Apariencia, Colores, Tipografía, Fondo, Superposición, Panel de Marca, Accesibilidad y Avanzado. Todas las modificaciones se basan en borradores, requiriendo publicación explícita antes de ir a producción.

## Descripción General del Estudio

El Estudio utiliza una arquitectura de panel dividido: el panel izquierdo contiene 8 secciones de configuración con pestañas (Apariencia, Colores, Tipografía, Fondo, Superposición, Panel de Marca, Accesibilidad, Avanzado) mientras que el panel derecho proporciona un iframe aislado que renderiza la página de login con inyección de variables CSS en tiempo real vía postMessage. Los controles de dispositivo permiten previsualizar en breakpoints de escritorio, tableta y móvil.

| Component | Description | Technology |
| --- | --- | --- |
| Configuration Panels | Tabbed sidebar with Appearance, Colors, Typography, Overlay controls | React + Zustand |
| Live Preview | Sandboxed iframe with real-time CSS variable injection | iframe + postMessage |
| Device Toggles | Desktop / Tablet / Mobile responsive preview | CSS resize |
| Draft System | All changes are draft until explicit publish | API + optimistic concurrency |

> [!TIP]
> Todos los cambios del estudio operan en modo borrador. La página de login en producción nunca se ve afectada hasta que haga clic explícitamente en Publicar. Puede experimentar de forma segura con cualquier combinación de configuraciones.

## 22 Diseños de Login

SCRIPE incluye 22 diseños de login listos para producción organizados en cuatro niveles: los diseños T1 divididos (6) cuentan con un panel de marca dedicado junto al formulario, los diseños T2 de página completa (8) utilizan toda la ventana para experiencias inmersivas, los diseños T3 centrados (4) ofrecen diseños compactos basados en tarjetas, y los diseños T4 especiales (4) proporcionan tratamientos cinematográficos y artísticos. Cada diseño soporta controles independientes de fondo, superposición y accesibilidad.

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
> Los diseños divididos renderizan el componente LoginBranding con controles independientes de superposición/desenfoque en el panel de marca. Los diseños de página completa aplican fondo y superposición al contenedor completo. Los diseños centrados y especiales tienen sus propias estrategias de renderizado. Cambiar de diseño preserva toda la configuración — solo cambia la estructura de renderizado.

## Pipeline de Tokens de Diseño

El sistema de personalización está construido sobre un pipeline completo de tokens de diseño. Las configuraciones del inquilino almacenadas como JSON se transforman en tokens de diseño semánticos, que luego se emiten como propiedades CSS personalizadas y se inyectan en el DOM en vivo. Esta arquitectura asegura estilizado consistente y tipado a través de los 22 diseños, incluyendo 23+ reglas CSS específicas de accesibilidad.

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

## Controles de Fondo y Superposición

Los controles de fondo y superposición se adaptan según el tipo de diseño seleccionado. Los diseños de página completa aplican fondos y superposiciones al contenedor envolvente, mientras que los diseños divididos limitan los fondos al panel de marca con superposiciones independientes de sección de formulario. Los controles de superposición incluyen color, opacidad (0–100%) y desenfoque (0–20px).

| Layout Type | Background Image | Overlay Support | Branding Panel |
| --- | --- | --- | --- |
| Full-page (centered, branded-full, overlay, etc.) | On wrapper div | ✅ Where applicable | ❌ |
| Split (split-right, magazine, etc.) | On branding panel only | ✅ On form + branding sections | ✅ Independent controls |

> [!WARNING]
> Para diseños divididos, la superposición se limita a la sección del formulario y al panel de marca de forma independiente. Las variables CSS con valor 0 (ej. opacidad) se emiten correctamente — el sistema usa verificaciones != null en lugar de verificaciones de veracidad para evitar eliminar valores cero válidos.

## Arquitectura de Tema Claro/Oscuro

El Personalizador de Login soporta configuraciones independientes para modo claro y oscuro. Cuando el modo oscuro está activado, se emite un conjunto separado de variables CSS para el panel oscuro (--login-dark-*), controlando fondo del formulario, color del texto, estilo de inputs y superposición. El control de modo oscuro en el panel Apariencia permite control completo del tema oscuro sin afectar la configuración clara.

| Feature | Light Mode | Dark Mode |
| --- | --- | --- |
| Color scheme | Default palette | Dark panel overrides |
| Form background | Light surface | Dark surface (--login-dark-form-bg) |
| Text color | Dark text | Light text (--login-dark-text) |
| Input styling | Standard borders | Dark input backgrounds |
| Overlay vars | Standard panel overlay | Separate dark panel overlay vars |

## Panel de Marca

El Panel de Marca (visible en diseños divididos) proporciona controles dedicados para el lado de marca de la página de login. Soporta logo personalizado, nombre de empresa, texto de encabezado, subtítulo y controles independientes de fondo/superposición. La superposición del panel de marca usa su propio conjunto de variables CSS (--login-panel-overlay-*) para control granular separado de la sección del formulario.

| Setting | CSS Variable | Description |
| --- | --- | --- |
| Logo URL | --login-branding-logo | Tenant logo displayed in branding panel |
| Company Name | --login-branding-name | Company name text |
| Headline | --login-branding-headline | Login page headline text |
| Subtitle | --login-branding-subtitle | Login page subtitle text |
| Background | Inherited from bg tokens | Background image/gradient/color |
| Overlay | --login-panel-overlay-* | Independent overlay on branding panel |

## Borrador / Publicar / Revertir

El estudio implementa un flujo seguro de Borrador → Vista Previa → Publicar utilizando control de concurrencia optimista. Todos los cambios se guardan como borradores (DraftBrandingJson) hasta que el administrador los publique explícitamente. La publicación incrementa el contador SettingsVersion — las publicaciones concurrentes de otros administradores se rechazan con un conflicto 409. Cualquier versión publicada puede restaurarse desde las instantáneas del registro de auditoría.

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
> La concurrencia optimista previene la pérdida de datos por edición simultánea. Si otro administrador publica mientras usted edita, su publicación será rechazada (409), y necesitará refrescar y fusionar sus cambios.

## Modo Seguro

El Modo Seguro es un respaldo de emergencia que omite toda la marca del inquilino y restaura los valores predeterminados de la plataforma para la página de login. Cuando IsSafeMode está en true en TenantSettings, la página de login se renderiza con el tema SCRIPE predeterminado sin importar la personalización. Esto garantiza una experiencia de login funcional incluso si la configuración de marca se corrompe.

## Control de Acceso

La personalización del login sigue el modelo de control de acceso basado en roles de SCRIPE. Abrir el Estudio de Personalización requiere el permiso branding.manage. Los Administradores de Sistema y los Administradores de Inquilinos con el permiso apropiado pueden editar y publicar. Los administradores regulares solo pueden alternar preferencias personales como modo claro/oscuro. La activación del modo seguro está restringida solo a Administradores de Sistema.

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
| --- | --- | --- | --- |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Edit login branding | ✅ | ✅ | ❌ |
| Publish changes | ✅ | ✅ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |
| Toggle dark/light | ✅ | ✅ | ✅ |

## Arquitectura del Módulo

El Personalizador de Login sigue la arquitectura modular limpia estándar de SCRIPE con capas de dominio, datos y presentación. La capa de presentación contiene el componente StylePanel (UI de configuración), LoginPreviewShell (gestión de iframe), el AccessibilityPanel (configuraciones y perfiles WCAG) y el hook useLoginBrandingTokens (pipeline token-a-CSS). Los componentes se extraen a nivel de módulo para prevenir problemas de pérdida de enfoque en re-renderizados React.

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
> Los componentes BgControls y PresetDots están definidos intencionalmente a nivel de módulo (no en línea) para evitar que React desmonte/remonte campos de entrada durante los re-renderizados, lo que causaría pérdida de enfoque en cada pulsación de tecla.

## Rutas de Logotipo y Resolución

Los recursos de logotipo del inquilino se almacenan en un directorio dedicado de almacenamiento local o en la nube (predeterminado: 'FileHost/TenantLogos/') estructurado mediante el esquema de almacenamiento de archivos 'tenant-logo'. Los archivos almacenados se denominan '{TenantCode}_logo.{extension}' para evitar colisiones de nombres y hacer cumplir el aislamiento del inquilino. Las rutas de solicitud de logotipo servidas se enrutan a través de '/api/files/tenant-logos/{filename}', que valida las extensiones de medios (JPG, PNG, WEBP, GIF, SVG) y aplica un límite de tamaño de archivo de 10 MB.

## Canalización de Vista Previa de CSS en Vivo

El marco de Vista Previa en Vivo en Customizer Studio se comunica a través de un canal postMessage seguro y validado por origen utilizando el gancho useStudioBridge. Cuando un administrador modifica cualquier token de diseño en el panel de la barra lateral, la ventana principal envía un evento postMessage en tiempo real que contiene el objeto StudioDraft serializado completo. El iframe de vista previa (por ejemplo, LoginPreviewShell) intercepta el mensaje e invoca useLoginBrandingTokens para actualizar instantáneamente las variables personalizadas de CSS (--login-*) en el elemento document :root, lo que proporciona redibujados del DOM sin latencia sin activar actualizaciones completas de la página.

---

## See Also

- [Multitenencia (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Autenticación](../../technical-docs/03-module-identity)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Multi-Page Branding](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)

