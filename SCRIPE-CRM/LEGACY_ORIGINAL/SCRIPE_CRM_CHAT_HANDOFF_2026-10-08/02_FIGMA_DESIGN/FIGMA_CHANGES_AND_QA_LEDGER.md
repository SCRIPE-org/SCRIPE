# Figma Action Ledger & QA Evidence

This is a summarized historical action log of the live Figma editing completed within the available conversation. To verify actual final visual output, open each referenced node in Figma.

| Stream | Before | Action | Last observed result |
|---|---|---|---|
| Cloned desktop views | Old Contacts headers/nav duplicated in new pages | Removed stale titles/description/nav icon duplicates | 0 stale titles in final 12-screen audit |
| KPI cards | Separate frame/text rectangles, inconsistent | 6-tone reusable native MetricCard component, internal auto-layout, vector sparklines | True instances across KPI screens, total 86 Desktop instances including other families |
| Global Actions | Static search/button boxes | Shared TextField and ActionButton variants in 11 topbars | component property driven |
| Navigation | Partial old icon/labels and wrong lime highlight | 9 AutoLayout rows per screen; semantic active tokens corrected | 12 × 9 rows, verified |
| Panel layers | panels were empty frame decorations, content floats separate | Child grouping and coordinate preservation | tables/charts under meaningful parent frames |
| Tabs | Repeated static labels | CRMTab variants in Account360, Deal Cockpit, Activities | 17 actual tab instances |
| CRM library | 10 bare components with no AutoLayout | 11 families / 54 variants; 8 typography styles; 21 color vars | old primitives archived in page 98 |
| Opportunities Kanban | Repeated placeholder deal data | Rebuilt 18 varied grouped cards; mock column sum figures | 6 columns, 3 cards each |
| Account 360 graph | Disconnected avatar circles | native SVG/vector graph connectors | screenshot rechecked |
| Pipeline Studio | No direction cues between stages | added five directional flow arrows | screenshot rechecked |
| New Lead/Opportunity/Stage/Party dialogs | Fixed input rectangles | Converted 24 fields + 9 actions to components | all 4 dialog screens have instances |
| Dialog conversion bug | Background screen text polluted input placeholders | manually restored 24 exact input values | screenshots checked; 0 pollution in QA |
| Mobile bottom navigation | Primitive symbols; wrong active tab on Lead Qualify | real 8-variant bottom-nav component + 12 instances + active Lead tab | screenshots checked |
| Mobile logo | placeholder symbol | SCRIPE real logo vector | 3/3 screens |
| Mobile CTA | floating Lead Qualify CTA overlapped recent activity | full-width CTA and shortened activity panel | screenshot checked |
| Cross-cutting states | no explicit screens | 4 `DataState` concepts + component family | screens at node 46:453, 466, 479, 492 |
| Low contrast muted text | very dark subdued elements | Subtle Text token adjusted to #8697A1 and relinked selected text fills | visual screenshots checked |
| Button states | missing hover/disabled and low contrast Danger hover | completed 4 types × 3 states; corrected token fill | 12 variants screenshot rechecked |
| Design library handoff | no clear rule text | added README frame | Figma library page |

## Structured QA scope

Programmatic audit last returned: desktopCount=12; totalDesktopInstances=86; navAutoLayouts=9 for each desktop screen; interactionScreens=4; mobileScreens=3; stateScreens=4; componentSets=11; totalVariants=54; Color Variables=21; Text Styles=8; clippedText=[]; staleDuplicateContactsHeaders=[]. **These checks only inspect listed geometric and layer properties. They do not test responsive behavior, real data/backend, keyboard, interactions, contrast compliance, localization or pixel-perfect match.**

## Design review mindset

The user has repeatedly rated early attempted Figma transfers *far worse* than the image mockups. This history is a signal: inspect actual full-resolution screenshots before making confident statements. Visual QA should identify concrete layout/contrast hierarchy/accessibility issues, not simply declare "now it's enterprise" because there are many components.
