# Settings Reference — Complete Property Table

> All 61 settings defined in `settings-provider.tsx` with type, default value, valid values, edition gate, and CSS attribute.

## Section 1: Layout & Structure (7 settings)

| # | Property Key | Type | Default | DOM Attribute | Edition Gate |
|---|---|---|---|---|---|
| 1 | `layoutTemplate` | `LayoutTemplate` | `"navigation"` | `data-layout` | Always |
| 2 | `sidebarPosition` | `SidebarPosition` | `"left"` | `data-sidebar-position` | Always |
| 3 | `headerStyle` | `HeaderStyle` | `"default"` | `data-header-style` | Always |
| 4 | `sidebarStyle` | `SidebarStyle` | `"default"` | `data-sidebar-style` | Always |
| 5 | `compactMode` | `boolean` | `false` | `data-compact-mode` | Always |
| 6 | `collapsibleSidebar` | `boolean` | `true` | — | Always |
| 7 | `showBreadcrumbs` | `boolean` | `true` | — | Always |

## Section 2: Colors & Theme (16 settings)

| # | Property Key | Type | Default | DOM Attribute | Edition Gate |
|---|---|---|---|---|---|
| 8 | `colorTheme` | `ColorTheme` | `"blue"` | `data-theme` | Always |
| 9 | `secondaryColorTheme` | `SecondaryColorTheme` | `"purple"` | `data-secondary-theme` | Always |
| 10 | `lightBackgroundTheme` | `LightBackgroundTheme` | `"default"` | `data-light-bg-theme` | Always |
| 11 | `darkBackgroundTheme` | `DarkBackgroundTheme` | `"slate"` | `data-dark-bg-theme` | Always |
| 12 | `shadowIntensity` | `ShadowIntensity` | `"moderate"` | `data-shadow` | Always |
| 13 | `backgroundMode` | `BackgroundMode` | `"preset"` | — | `Gradients.Enabled` (gradient tab) |
| 14 | `gradientDirection` | `GradientDirection` | `"to-br"` | `data-gradient-dir` | `Gradients.Enabled` |
| 15 | `lightGradientTheme` | `LightGradientTheme` | `"none"` | `data-light-gradient` | `Gradients.Enabled` |
| 16 | `darkGradientTheme` | `DarkGradientTheme` | `"none"` | `data-dark-gradient` | `Gradients.Enabled` |
| 17 | `gradientStartColor` | `string` | `""` | CSS var `--gradient-start` | `Gradients.Enabled` |
| 18 | `gradientEndColor` | `string` | `""` | CSS var `--gradient-end` | `Gradients.Enabled` |
| 19 | `customPrimaryColor` | `string` | `""` | CSS var `--custom-primary` | `CustomColors.Enabled` |
| 20 | `customSecondaryColor` | `string` | `""` | CSS var `--custom-secondary` | `CustomColors.Enabled` |
| 21 | `customLightBgColor` | `string` | `""` | CSS var `--custom-light-bg` | `CustomColors.Enabled` |
| 22 | `customDarkBgColor` | `string` | `""` | CSS var `--custom-dark-bg` | `CustomColors.Enabled` |
| 23 | `activePalette` | `string` | `""` | — | `CustomColors.Enabled` |

## Section 3: Typography & Spacing (5 settings)

| # | Property Key | Type | Default | DOM Attribute | Edition Gate |
|---|---|---|---|---|---|
| 24 | `fontSize` | `FontSize` | `"medium"` | `data-font-size` + CSS var `--font-size-base` | Always |
| 25 | `borderRadius` | `BorderRadius` | `"default"` | `data-radius` + CSS var `--border-radius` | Always |
| 26 | `spacingSize` | `SpacingSize` | `"default"` | `data-spacing` + CSS var `--spacing-unit` | Always |
| 27 | `cardStyle` | `CardStyle` | `"default"` | `data-card-style` | Always |
| 28 | `animationLevel` | `AnimationLevel` | `"moderate"` | `data-animation` | Always |

## Section 4: Component Styles (16 settings)

| # | Property Key | Type | Default | DOM Attribute | Edition Gate |
|---|---|---|---|---|---|
| 29 | `buttonStyle` | `ButtonStyle` | `"default"` | `data-button-style` | `ComponentStyles.Enabled` |
| 30 | `inputStyle` | `InputStyle` | `"default"` | `data-input-style` | `ComponentStyles.Enabled` |
| 31 | `tableStyle` | `TableStyle` | `"default"` | `data-table-style` | `ComponentStyles.Enabled` |
| 32 | `badgeStyle` | `BadgeStyle` | `"default"` | `data-badge-style` | `ComponentStyles.Enabled` |
| 33 | `avatarStyle` | `AvatarStyle` | `"default"` | `data-avatar-style` | `ComponentStyles.Enabled` |
| 34 | `formStyle` | `FormStyle` | `"default"` | `data-form-style` | `ComponentStyles.Enabled` |
| 35 | `loadingStyle` | `LoadingStyle` | `"spinner"` | `data-loading-style` | `ComponentStyles.Enabled` |
| 36 | `tooltipStyle` | `TooltipStyle` | `"default"` | `data-tooltip-style` | `ComponentStyles.Enabled` |
| 37 | `modalStyle` | `ModalStyle` | `"default"` | `data-modal-style` | `ComponentStyles.Enabled` |
| 38 | `treeStyle` | `TreeStyle` | `"modern"` | `data-tree-style` | `ComponentStyles.Enabled` |
| 39 | `datePickerStyle` | `DatePickerStyle` | `"modern"` | — | `ComponentStyles.Enabled` |
| 40 | `calendarStyle` | `CalendarStyle` | `"modern"` | — | `ComponentStyles.Enabled` |
| 41 | `selectStyle` | `SelectStyle` | `"default"` | — | `ComponentStyles.Enabled` |
| 42 | `switchStyle` | `SwitchStyle` | `"modern"` | — | `ComponentStyles.Enabled` |
| 43 | `checkboxStyle` | `CheckboxStyle` | `"default"` | `data-checkbox-design` | `ComponentStyles.Enabled` |
| 44 | `radioStyle` | `RadioStyle` | `"default"` | `data-radio-design` | `ComponentStyles.Enabled` |

## Section 5: Logo & Branding (5 settings)

| # | Property Key | Type | Default | DOM Attribute | Edition Gate |
|---|---|---|---|---|---|
| 45 | `logoType` | `LogoType` | `"image"` | `data-logo-type` | `LogoCustomization.Enabled` |
| 46 | `logoAnimation` | `LogoAnimation` | `"none"` | `data-logo-animation` | `LogoCustomization.Enabled` |
| 47 | `logoSize` | `LogoSize` | `"xl"` | `data-logo-size` | `LogoCustomization.Enabled` |
| 48 | `logoText` | `string` | `"SA"` | — | `LogoCustomization.Enabled` |
| 49 | `showLogo` | `boolean` | `true` | — | Always |

## Section 6: Navigation & UX (9 settings)

| # | Property Key | Type | Default | DOM Attribute | Edition Gate |
|---|---|---|---|---|---|
| 50 | `navigationStyle` | `NavigationStyle` | `"default"` | `data-navigation-style` | Always |
| 51 | `showUserAvatar` | `boolean` | `true` | — | Always |
| 52 | `showNotifications` | `boolean` | `false` | — | Always |
| 53 | `stickyHeader` | `boolean` | `true` | `data-sticky-header` | Always |
| 54 | `showFooter` | `boolean` | `true` | — | Always |
| 55 | `iconStyle` | `IconStyle` | `"outline"` | `data-icon-style` | Always |
| 56 | `autoSave` | `boolean` | `true` | — | Always |
| 57 | `highContrast` | `boolean` | `false` | `data-high-contrast` | Always |
| 58 | `showDetailPanel` | `boolean` | `true` | — | Always |

## Section 7: Toast Configuration (3 settings)

| # | Property Key | Type | Default | DOM Attribute | Edition Gate |
|---|---|---|---|---|---|
| 59 | `toastStyle` | `ToastStyle` | `"classic"` | — | `ComponentStyles.Enabled` |
| 60 | `showToastIcons` | `boolean` | `true` | — | Always |
| 61 | `toastDuration` | `number` | `1000` | — | Always |

## Section 8: Hover Effects (2 settings)

| # | Property Key | Type | Default | DOM Attribute | Edition Gate |
|---|---|---|---|---|---|
| — | `hoverEffectType` | `HoverEffectType` | `"elevate"` | `data-hover-effect-type` | `HoverEffects.Enabled` |
| — | `hoverEffectIntensity` | `HoverEffectIntensity` | `"none"` | `data-hover-effect-intensity` | `HoverEffects.Enabled` |

## Section 9: Accessibility (1 setting)

| # | Property Key | Type | Default | DOM Attribute | Edition Gate |
|---|---|---|---|---|---|
| — | `reducedMotion` | `boolean` | `false` | `data-reduced-motion` | Always |

---

## CSS Variable Mappings

| Setting | CSS Variable | Values |
|---|---|---|
| `fontSize` | `--font-size-base` | xs: 13px, small: 14px, medium: 16px, default: 18px, large: 20px, xl: 22px |
| `spacingSize` | `--spacing-unit` | compact: 0.5rem, default: 1rem, comfortable: 1.5rem, spacious: 2rem |
| `borderRadius` | `--border-radius` | none: 0, small: 0.25rem, default: 0.5rem, large: 0.75rem, full: 9999px |
| `shadowIntensity` | `--shadow-intensity` | none/subtle/moderate/strong shadow values |
| `customPrimaryColor` | `--custom-primary` | Any hex color |
| `customSecondaryColor` | `--custom-secondary` | Any hex color |
| `customLightBgColor` | `--custom-light-bg` | Any hex color |
| `customDarkBgColor` | `--custom-dark-bg` | Any hex color |
| `gradientStartColor` | `--gradient-start` | Any hex color |
| `gradientEndColor` | `--gradient-end` | Any hex color |

---

## Source of Truth

All types and defaults are defined in:
- **Interface**: `Settings` at line 423 of `settings-provider.tsx`
- **Defaults**: `defaultSettings` at line 582 of `settings-provider.tsx`
- **Context**: `SettingsContextType` at line 506 of `settings-provider.tsx`
