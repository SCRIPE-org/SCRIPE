# Plan — SCRIPE Documentation Overhaul

## Milestones
1. **Rebrand "UIS" / "uis" to "SCRIPE" / "scripe"**
   - Rename `uis-cli.ts` -> `scripe-cli.ts`
   - Rename `why-uis-overview.ts` -> `why-scripe-overview.ts`
   - Rename folder `why-uis` -> `why-scripe`
   - Perform string replacements across docs module.
2. **Activate and Register 9 Commented-Out Pages**
   - Uncomment in `registry.ts`
   - Register in `navigation.ts`
   - Export locales in pages and comm-pages indexes
   - Merge in docs-registry lists for all 7 languages.
3. **Create 10 New Commercial Pages**
   - Create content files in `src/data/content/commercial/`
   - Register in `registry.ts` and `navigation.ts`
   - Create translations under relevant directories and merge.
4. **Create 5 New Technical Module Pages**
   - Create content files in `src/data/content/modules/`
   - Register in `registry.ts` and `navigation.ts`
   - Create translations and merge.
5. **Implement Interactive Persona Selector**
   - Declare types in `DocSection.ts`
   - Render in `DocContent.tsx`
   - Implement component `PersonaSelector.tsx`
   - Add selector to `investor-overview.ts`
6. **Validate & Verify**
   - Run `scripe validate-locales`
   - Run `scripe build frontend`
