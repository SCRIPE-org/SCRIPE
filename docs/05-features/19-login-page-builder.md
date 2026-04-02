# Login Page Builder (Drag-and-Drop Canvas)

> **Source**: `BuilderCanvas.tsx`, `useStudioViewModel.ts`, `ComponentPalette.tsx`
> **Depth**: Visual drag-and-drop builder for composing login page layouts with a component canvas system.

---

## Architecture Overview

The Login Page Builder extends the Customizer Studio with a **visual canvas** where administrators can drag, drop, resize, and configure UI components to create fully custom login page layouts. It supports three canvas modes: **Freeform** (absolute positioning), **Grid** (12-column CSS grid), and **Builder** (slot-based composition).

### Core Design Principles

| Principle | Implementation |
|---|---|
| **No-code** | All composition via drag-and-drop — no HTML/CSS/JS |
| **Per-page scoped** | Each auth page has its own canvas state |
| **JSON-serializable** | Canvas state saved as structured JSON in `LoginBrandingJson` |
| **Responsive** | Components adapt to device width via preview toggles |
| **Undo-safe** | Published via standard Draft → Publish workflow |

---

## Canvas Modes

### Mode 1: Freeform (Absolute Positioning)

Components are placed at exact pixel positions with resize handles:

| Feature | Details |
|---|---|
| **Positioning** | Absolute X/Y coordinates on canvas |
| **Resizing** | 8-point resize handles (corners + edges) |
| **Z-Order** | Layered stacking with bring-to-front/send-to-back |
| **Snapping** | Optional grid snapping (8px increments) |
| **Best For** | Creative, artistic layouts with overlapping elements |

### Mode 2: Grid (12-Column CSS Grid)

Components snap to a responsive grid system:

| Feature | Details |
|---|---|
| **Columns** | 12-column grid (configurable gap) |
| **Rows** | Dynamic row creation on drop |
| **Spanning** | Components span 1-12 columns |
| **Responsive** | Columns collapse at tablet/mobile breakpoints |
| **Best For** | Structured, responsive enterprise layouts |

### Mode 3: Builder (Slot-Based)

Components are placed in platform-defined slot zones:

| Feature | Details |
|---|---|
| **Slots** | 6 predefined zones (sidebar.top, form.above, etc.) |
| **Content** | Structured content blocks (text, image, feature list) |
| **Constraints** | Max items per slot enforced |
| **Best For** | Quick, guided customization within guardrails |

---

## Component Palette

### Available Components (14 Types)

| # | Component | Category | Description |
|---|---|---|---|
| 1 | **Text Block** | Content | Rich text with heading/body variants |
| 2 | **Image** | Media | Responsive image with alt text |
| 3 | **Feature List** | Content | Icon + title + description list (max 6) |
| 4 | **Testimonial** | Social Proof | Quote card with author, role, avatar |
| 5 | **CTA Button** | Action | Styled link button with URL validation |
| 6 | **Divider** | Layout | Horizontal separator (line/space/dots) |
| 7 | **Logo Display** | Branding | Tenant logo with configurable size |
| 8 | **Social Login** | Auth | OAuth provider buttons |
| 9 | **Welcome Message** | Content | Dynamic greeting with user context |
| 10 | **Badge/Tag** | UI | Status badges and labels |
| 11 | **Icon** | Decorative | Lucide icon with color/size config |
| 12 | **Spacer** | Layout | Configurable vertical spacing |
| 13 | **Card Container** | Layout | Grouped content with border/shadow |
| 14 | **Custom HTML** | Advanced | Sanitized HTML (Enterprise only) |

### Component Configuration

Each component has a **properties panel** with type-specific configuration:

```typescript
interface CanvasComponent {
  id: string;          // Unique instance ID
  type: string;        // Component type slug
  x: number;           // Position X (freeform mode)
  y: number;           // Position Y (freeform mode)
  width: number;       // Width (px or grid columns)
  height: number;      // Height (px or auto)
  zIndex: number;      // Layer order
  props: Record<string, any>;  // Type-specific configuration
  gridColumn?: number; // Grid mode: start column
  gridSpan?: number;   // Grid mode: column span
}
```

---

## Canvas State Management

### Per-Page Canvas State

Each auth page maintains independent canvas state:

```typescript
// In StudioDraft
interface StudioDraft {
  // Login page canvas (root level)
  canvasMode: "builder" | "freeform" | "grid";
  canvasComponents: CanvasComponent[];
  canvasGridRows: GridRow[];
  canvasBackground: CanvasBackground;

  // Other pages (in pageOverrides)
  pageOverrides: {
    "forgot-password": {
      canvasMode?: "builder" | "freeform" | "grid";
      canvasComponents?: CanvasComponent[];
      canvasGridRows?: GridRow[];
      canvasBackground?: CanvasBackground;
    };
    "reset-password": { /* same structure */ };
  };
}
```

### Drag-and-Drop Flow

```mermaid
sequenceDiagram
    participant Palette as Component Palette
    participant Canvas as Builder Canvas
    participant VM as ViewModel
    participant Draft as StudioDraft

    Palette->>Canvas: Drag component to canvas
    Canvas->>VM: onDrop(componentType, position)
    VM->>Draft: Add new CanvasComponent
    Draft->>Canvas: Re-render with new component
    Canvas->>VM: onSelect(componentId)
    VM->>VM: Show properties panel
    Admin->>VM: Edit component props
    VM->>Draft: Update component props
    Draft->>Canvas: Re-render updated component
```

---

## Grid Mode Architecture

### 12-Column Grid System

```
┌──────────────────────────────────────────────┐
│  1  2  3  4  5  6  7  8  9  10  11  12       │
├──────────────────────────────────────────────┤
│  [Logo span:4]  [Welcome Message span:8]     │ Row 1
├──────────────────────────────────────────────┤
│  [Feature List span:6] [Testimonial span:6]  │ Row 2
├──────────────────────────────────────────────┤
│  [CTA Button span:12]                        │ Row 3
└──────────────────────────────────────────────┘
```

### Grid Row Model

```typescript
interface GridRow {
  id: string;
  columns: GridColumn[];
  gap: number;        // px
  padding: number;    // px
}

interface GridColumn {
  span: number;       // 1-12
  componentId: string | null;
}
```

---

## Serialization

Canvas state is serialized into `LoginBrandingJson` during draft save:

```json
{
  "canvasMode": "grid",
  "canvasComponents": [
    {
      "id": "comp_1",
      "type": "text",
      "gridColumn": 1,
      "gridSpan": 12,
      "props": { "content": "Welcome to our platform", "variant": "heading" }
    },
    {
      "id": "comp_2",
      "type": "featureList",
      "gridColumn": 1,
      "gridSpan": 6,
      "props": { "items": [{ "icon": "shield", "title": "Secure" }] }
    }
  ],
  "canvasGridRows": [
    { "id": "row_1", "columns": [{ "span": 12, "componentId": "comp_1" }] }
  ],
  "canvasBackground": {
    "type": "solid",
    "color": "#ffffff"
  }
}
```

---

## Security Constraints

| Constraint | Enforcement |
|---|---|
| No executable code in components | All props are structured JSON, validated on save |
| URL validation (CTA buttons) | Only `https://` and relative `/` paths allowed |
| Image sources | Must be from tenant uploads (CDN) or trusted origins |
| Custom HTML (type 14) | Enterprise-only, server-side sanitized, CSP-enforced |
| Max components per page | 50 (configurable) — prevents performance abuse |
| Max canvas JSON size | 100KB — prevents storage abuse |

---

## Key Source Files

| File | Purpose |
|---|---|
| `BuilderCanvas.tsx` | Main canvas component with mode switching |
| `ComponentPalette.tsx` | Draggable component library sidebar |
| `GridCanvas.tsx` | 12-column grid mode renderer |
| `FreeformCanvas.tsx` | Absolute positioning canvas with resize handles |
| `ComponentProperties.tsx` | Per-component configuration panel |
| `useStudioViewModel.ts` | Canvas state management, component CRUD |
| `StudioDraft.ts` | Canvas state type definitions |
