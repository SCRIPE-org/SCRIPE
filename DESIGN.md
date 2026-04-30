---
title: "NEXORA Omni-Platform Design System"
description: "Precision Luxe design tokens for a hyper-scalable, multi-tenant SaaS ecosystem featuring dynamic context-switching, light/dark modes, and RTL/LTR support."
version: 3.0.0

theme:
  modes: ["light", "dark"]
  
  colors:
    # ---------------------------------------------------------
    # DARK MODE (The "Enterprise Slate")
    # Softened from absolute black to Zinc-950 for better 
    # mainstream business user comfort and reduced eye strain.
    # ---------------------------------------------------------
    dark:
      background: "#09090B"        # Base Canvas
      surface-lowest: "#121217"    # Global Rail
      surface-lower: "#18181B"     # Contextual Sidebar
      surface-base: "#27272A"      # Cards & Tables
      surface-raised: "#3F3F46"    # Hover States / Modals
      surface-highest: "#52525B"   # Popovers
      
      border-subtle: "#27272A"
      border-base: "#3F3F46"
      border-strong: "#52525B"
      border-focus: "#00F0FF"
      
      text-primary: "#F4F4F5"
      text-secondary: "#A1A1AA"
      text-muted: "#71717A"
      text-inverse: "#000000"

    # ---------------------------------------------------------
    # LIGHT MODE (The "Crisp Corporate")
    # High contrast, clean, and highly legible for traditional
    # ERP/Financial users operating in well-lit environments.
    # ---------------------------------------------------------
    light:
      background: "#FAFAFA"        # Base Canvas (Off-white to reduce glare)
      surface-lowest: "#FFFFFF"    # Global Rail
      surface-lower: "#F4F4F5"     # Contextual Sidebar (Slightly tinted to separate from rail)
      surface-base: "#FFFFFF"      # Cards & Tables
      surface-raised: "#FFFFFF"    # Modals (Elevated via subtle shadow in light mode)
      surface-highest: "#FFFFFF"   # Popovers
      
      border-subtle: "#F4F4F5"
      border-base: "#E4E4E7"
      border-strong: "#D4D4D8"
      border-focus: "#0080FF"      # Deepened for light mode contrast
      
      text-primary: "#09090B"
      text-secondary: "#52525B"
      text-muted: "#A1A1AA"
      text-inverse: "#FFFFFF"

    # ---------------------------------------------------------
    # SHARED BRAND & SEMANTICS
    # ---------------------------------------------------------
    shared:
      brand-primary: "#00F0FF"     # Core Accent
      brand-hover: "#00C0CC"       
      
      success-base: "#10B981"
      warning-base: "#F59E0B"
      error-base: "#F43F5E"
      info-base: "#0EA5E9"

  typography:
    fonts:
      sans: "'Inter', system-ui, -apple-system, sans-serif"
      mono: "'JetBrains Mono', 'Fira Code', monospace"
      arabic: "'Tajawal', 'Cairo', system-ui, sans-serif" # Optimized for Arabic legibility
    
    sizes:
      xs: "11px"      # Section Headers (Uppercase)
      sm: "12px"      # Badges, Tiny Labels
      base: "13px"    # Standard Body, Table Cells (Dense)
      md: "14px"      # Sidebar Links, Standard Buttons
      lg: "16px"      # Card Titles, Small Headers
      xl: "20px"      # Page Headers
      2xl: "24px"     # Standard KPI Values
      3xl: "32px"     # Hero KPIs
      4xl: "48px"
      
    weights:
      normal: 400
      medium: 500
      semibold: 600
      
    line_heights:
      tight: 1.2
      normal: 1.5
      relaxed: 1.75
      arabic_adjust: 1.6 # Arabic fonts often need slightly more vertical breathing room

  layout:
    # ---------------------------------------------------------
    # BIDIRECTIONAL (RTL/LTR) RULES
    # ---------------------------------------------------------
    direction:
      supported: ["ltr", "rtl"]
      default: "ltr"
    properties:
      # We strictly ban left/right CSS properties.
      # All layouts must use logical CSS variables.
      margin-start: "margin-inline-start"
      margin-end: "margin-inline-end"
      padding-start: "padding-inline-start"
      padding-end: "padding-inline-end"
      border-start: "border-inline-start"
      border-end: "border-inline-end"
      inset-start: "inset-inline-start"
      inset-end: "inset-inline-end"

  spacing:
    0: "0px"
    px: "1px"
    1: "4px"
    2: "8px"
    3: "12px"      
    4: "16px"      # Standard card padding
    5: "20px"      # Outer canvas margin
    6: "24px"
    8: "32px"      # Dense row height / Button height
    10: "40px"     # Standard row height
    12: "48px"     # Top bar height
    14: "56px"     # Global Rail Width (Fixed)
    60: "240px"    # Contextual Sidebar Width (Fixed)
    100: "400px"   # Right Inspector Width (Fixed)

  radii:
    none: "0px"
    sm: "4px"
    md: "6px"
    lg: "10px"
    xl: "16px"
    full: "9999px"

  elevation:
    dark:
      overlay: "0 24px 48px rgba(0, 0, 0, 0.8)" # Soft shadow for dark mode overlays
    light:
      surface-raised: "0 1px 3px rgba(0, 0, 0, 0.05)" # Cards in light mode
      overlay: "0 24px 48px rgba(0, 0, 0, 0.15)" # Dropdowns in light mode
---

# NEXORA - The Omni-Platform (B2B Enterprise Standard)

This document outlines the visual and structural language of NEXORA, an enterprise-grade SaaS operating system designed for mainstream business users, massive scale, and global deployment (RTL/LTR).

## 1. Aesthetic Philosophy: "Mainstream Luxe"
Absolute pitch-black is excellent for developers, but mainstream business users (Finance, HR, Sales) often prefer a slightly softer palette. 

- **The Enterprise Slate (Dark Mode):** We shifted the background from `#030303` to `#09090B` (Zinc-950). It remains incredibly sleek and premium, but the contrast is slightly softened to reduce eye strain for non-technical users.
- **The Crisp Corporate (Light Mode):** Business software is often used in bright, fluorescent-lit offices. Our light mode uses an off-white background (`#FAFAFA`) to reduce screen glare, keeping cards bright white (`#FFFFFF`) to maintain clear spatial separation.

## 2. Global Bidirectionality (RTL & LTR)
NEXORA operates in both English and Arabic seamlessly. 
**Strict Layout Rule:** Hard-coded `left` and `right` CSS properties are absolutely banned.
- Use CSS Logical Properties for everything: `margin-inline-start`, `padding-inline-end`, `border-inline-start`.
- The `global-rail` is attached to `inset-inline-start: 0`. In English, it is on the far left. In Arabic, it is on the far right.
- Arabic typography uses the `Tajawal` or `Cairo` font stacks and is granted a slightly taller `arabic_adjust` line-height to accommodate complex glyph descenders.

## 3. The Core Architecture: Contextual Dual-Rail
NEXORA houses 50+ modules (CRM, ERP, Billing, IAM). To prevent navigation collapse, we utilize a dual-sidebar layout:

### A. The Global Rail (Start edge, 56px fixed)
- The anchor of the platform. Contains square icon-only buttons for switching contexts: Hub, CRM, ERP, Platform Admin.
- In Arabic (RTL), this rail sits on the absolute right side of the screen.

### B. The Contextual Sidebar (Inner edge, 240px fixed)
- The chameleon. This sidebar completely replaces its contents based on what is selected in the Global Rail.
- If "CRM" is selected, it shows Pipeline, Deals. If "Platform Admin" is selected, it shows Tenants.

## 4. The Data Canvas (Extreme Density)
Enterprise users need information density above all else.
- **Row Heights:** Standard data grids use `40px` rows. "High-Density Ledgers" compress to `32px` rows.
- **The Split View (End Inspector):** Clicking a row in a complex data grid triggers a 400px slide-over panel from the `inset-inline-end` edge (Right in English, Left in Arabic). This pane contains deep metadata tabs without forcing a page reload.
