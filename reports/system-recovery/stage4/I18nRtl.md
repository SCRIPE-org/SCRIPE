# Stage 4 — Horizontal Cross-Cutting Pass: I18n & RTL

**Date:** 2026-08-04
**Scope:** `SCRIPE-Backend/src/{Core,Modules/*}/**/Resources/{en,ar}.json` (15 resource-file pairs: 1
shared + 14 per-module) · `SCRIPE-Frontend/src/**/*.{en,ar}.ts` and bare `en.ts`/`ar.ts` locale pairs
(118 pairs total: 82 in the core product UI, 36 in the `modules/shared/docs` docs/marketing
micro-site's parallel i18n system) · `SCRIPE-Frontend/src/**/*.{ts,tsx}` for hardcoded-string and
physical-direction-CSS greps · the RTL direction mechanism (`core/providers/i18n-provider.tsx`,
`modules/shared/docs/src/presentation/providers/DocsI18nProvider.tsx`, `app/layout.tsx`,
`eslint.config.mjs`).

**Method:** Read-only, no source edited. (1) Wrote a Node.js flatten-and-diff tool
(`C:\Users\SEIFMO~1\AppData\Local\Temp\claude\D--01-PROJECTS-SCRIPE\c15c88b3-473a-45ad-9466-0621f7aba42b\scratchpad\diff-locales.js`,
not part of the repo) that recursively finds every backend `en.json`/`ar.json` pair (strict `JSON.parse`)
and every frontend `*.en.ts`/`*.ar.ts` + bare `en.ts`/`ar.ts` pair (safely evaluates the exported object
literal via `new Function(...)`, verified safe: no imports, spreads, template literals, or type
assertions exist inside any locale file body), flattens both to dotted-path key sets, and diffs them —
covering **15 backend pairs and 118 frontend pairs, zero pairs skipped, zero parse errors** (one
aggregator file, `docs-registry/en.ts`, intentionally has no plain object literal — it just re-exports
its 36 already-individually-diffed sub-files, see §b3). (2) Wrote a second heuristic script
(`check-ar-content.js`) that flags Arabic-side string leaves containing no Arabic script, to sanity-check
that 0-mismatch files aren't silently English-copies-under-matching-keys — all 125 flagged leaves were
manually reviewed and are legitimate untranslated content (brand names, acronyms, placeholder examples,
tech proper nouns, CSS/theme token identifiers), not missed translations. (3) Targeted `Grep` passes for
`toast.*(...)`, `alert(`, `placeholder=`, `title=`, `aria-label=`, zod `.min/.max/.email/.regex(...)`
validation messages, and physical-direction Tailwind classes / inline `style={{ left/right/marginLeft/...
}}`, each followed by `Read` of the surrounding code to rule out false positives (SQL keywords, SVG path
data, code-sample identifiers, deliberately-`dir="ltr"`-pinned fields). (4) Traced the RTL direction
mechanism end-to-end from `<html dir>` down through every `direction`/`isRtl`/`language === "ar"` call
site found by grep (110+ sites) to confirm components consume the shared hook rather than reimplementing
detection. (5) Cross-checked which of the frontend locale bundles found on disk are actually *loaded*
into the running app's translation registry (eager via `core/locales/module-registry.ts`, or lazy via
`useModuleLocales()`), which surfaced a wiring gap unrelated to key-parity (§c, F-I18N1/2).

The already-known, already-verified-correct patterns named in scope were re-confirmed and are **not**
re-flagged below: the switch component's ON-is-physically-right-even-in-RTL design
(`core/ui/switch.tsx` / `core/ui/__tests__/switch.test.tsx`), and the F-72/F-97 locale-digit-formatting
fix.

---

## (a) Verdict table

| # | Area | Result | Severity | Status |
|---|---|---|---|---|
| — | Backend key parity — `en.json` vs `ar.json`, all 15 resource-file pairs (shared + 14 modules) | **0 mismatches** | — | PASS |
| — | Backend: modules with zero localization resources at all | Identity (falls back to shared resources by design, confirmed no gap) · Plugins (zero `ILocalizer` usage anywhere — doesn't participate in backend i18n) | P3 | Informational, see §b1 |
| — | Frontend key parity — core product UI, 82 `*.en.ts`/`*.ar.ts` pairs | **0 mismatches** | — | PASS |
| F-I18N3 | Frontend key parity — Docs/Marketing micro-site, 36 pairs (12 mismatched) | **756 mismatched keys** (720 missing-in-ar, 36 missing-in-en) across 12 files | P2 | NEW — open |
| F-I18N1 | Frontend wiring — Plugins module: 4 of 6 live, routable views call `t("plugins.*")` extensively but their locale dictionary is **never loaded**, eagerly or lazily | Raw dotted keys render as UI text, both languages, every visit | **P1** | NEW — open |
| F-I18N2 | Frontend wiring — Customization/Menus module: same gap, narrower (session-navigation-order dependent) | Raw keys on direct-link/refresh of `/customization/menus/customize` only | P2 | NEW — open |
| F-I18N4 | Frontend hardcoded strings — scattered `title=`/`aria-label=`/toast literals outside `t()` | ~14 confirmed instances, file:line in §c | P2 | NEW — open |
| F-I18N5 | Frontend hardcoded strings — Docs/Marketing content components bypass `t()`/`useDocsI18n()` for real UI copy | 3 components (`LandingHeroBlock.tsx`, `CommercialContent.tsx`, `CtaBannerBlock.tsx`), file:line in §c | P2 | NEW — open |
| F-I18N6 | Frontend dead code — an "i18n-ready" zod validation helper and an Admin schema hardcode raw English messages, but are unreferenced by any live form | No live user impact today | P3 | NEW — open |
| F-I18N7 | Frontend RTL — physical `left`/`right` positioning with no RTL branch at all | `SetupAccountView.tsx:276` | **P2** | NEW — open |
| F-I18N8 | Frontend RTL — physical `left`/`right` positioning with no `dir="ltr"` justification and no RTL branch | `WorkspaceCard.tsx:237,243` (password-field eye-icon) | P2 | NEW — open |
| F-I18N9 | Frontend RTL — physical class fought via a manual `style={}` override instead of a logical Tailwind class | `ForgotPasswordView.tsx:86-87`, `ResetPasswordView.tsx:83-84` | P3 | NEW — open |
| F-I18N10 | Frontend RTL — minor physical `ml-`/`mr-` spacing utilities, cosmetic | 4 sites, §d | P3 | NEW — open |
| F-I18N11 | Frontend RTL — decorative-only physical positioning (symmetric blur/gradient shapes) | 6 sites, §d | P3 | NEW — open |
| — | Systematic RTL detection/wrapper mechanism exists and is correctly, centrally consumed | Root `<html dir>` (SSR-safe) + `useI18n()`/`useDocsI18n()`, 110+ call sites checked, 0 independent reimplementations found | — | PASS |
| — | ESLint governance for physical-direction Tailwind classes | Rule exists (`eslint.config.mjs:39-47`) but is `"warn"`, not `"error"` — explains why violations are rare (19 total, most justified) rather than zero | P3 | Informational |

**No P0 found** (no cross-tenant access, auth bypass, secret exposure, or data-corruption pattern per
CLAUDE.md §10 — this is a completeness/quality pass, not a security pass).

---

## (b) Key-parity mismatches

### (b1) Backend — `en.json` vs `ar.json`

All 15 pairs, **0 key mismatches** in either direction:

| Resource file | en keys | ar keys | Missing in ar | Missing in en |
|---|---|---|---|---|
| `Core/Core.Application/Resources/shared/{en,ar}.json` | 296 | 296 | 0 | 0 |
| `Modules/Analytics/.../Resources/{en,ar}.json` | 13 | 13 | 0 | 0 |
| `Modules/Communication/.../Resources/{en,ar}.json` | 8 | 8 | 0 | 0 |
| `Modules/Compliance/.../Resources/{en,ar}.json` | 8 | 8 | 0 | 0 |
| `Modules/CustomFields/.../Resources/{en,ar}.json` | 12 | 12 | 0 | 0 |
| `Modules/Entitlements/.../Resources/{en,ar}.json` | 58 | 58 | 0 | 0 |
| `Modules/FacilityOperations/.../Resources/{en,ar}.json` | 20 | 20 | 0 | 0 |
| `Modules/Hrms/.../Resources/{en,ar}.json` | 8 | 8 | 0 | 0 |
| `Modules/Integrations/.../Resources/{en,ar}.json` | 8 | 8 | 0 | 0 |
| `Modules/Marketplace/.../Resources/{en,ar}.json` | 8 | 8 | 0 | 0 |
| `Modules/Media/.../Resources/{en,ar}.json` | 8 | 8 | 0 | 0 |
| `Modules/OrganizationCore/.../Resources/{en,ar}.json` | 8 | 8 | 0 | 0 |
| `Modules/PartyKernel/.../Resources/{en,ar}.json` | 8 | 8 | 0 | 0 |
| `Modules/ResourceSchedulingBooking/.../Resources/{en,ar}.json` | 18 | 18 | 0 | 0 |
| `Modules/WorkManagement/.../Resources/{en,ar}.json` | 10 | 10 | 0 | 0 |

Content sanity check (not just key names): ran the Arabic-content heuristic against all 15 `ar.json`
files — **0 suspicious (English-looking) leaves**. The Arabic files are genuinely translated, not
English text copy-pasted under matching keys.

**Informational — modules with no localization resources of their own:** of the repo's 16 backend
modules, only 14 have a `Resources/{en,ar}.json` pair. `Identity` and `Plugins` do not:
- **Identity**: not a gap. `ScripeLocalizer` (`Core.Infrastructure/Localization/ScripeLocalizer.cs:85-125`)
  checks module resources first, then falls back to the shared `Core.Application/Resources/shared`
  resource, then dynamically searches every other loaded module. Identity's 170+ handler/validator files
  inject `ILocalizer` and resolve entirely through the shared fallback — by design, confirmed no dangling
  keys.
- **Plugins**: zero files anywhere in `Modules/Plugins` reference `ILocalizer` or `IStringLocalizer`.
  This module does not participate in backend-side i18n at all (consistent with the frontend finding in
  F-I18N1 below, and with the already-ledger-tracked Plugins DI-registration gap for its permission
  system — this is a separate, additional sign that Plugins is a minimally-wired module end-to-end).

### (b2) Frontend — core product UI locales (82 `*.en.ts`/`*.ar.ts` pairs)

**0 key mismatches** across all 82 pairs (every module under `admin/`, `analytics/`, `billing/`,
`custom-fields/`, `hrms/`, `marketplace/`, `media/`, `party-kernel/`, `plugins/`, `shared/`, `venue/`,
`work-management/`, plus `core/locales/{en,ar}.ts`) — including the brand-new `venue` module
(`facility`, `schedulable-resource`, `venue-profile`, first added 2026-07-27, the most recently-created
frontend module group in the repo) and the `plugins/*` locale files whose *content* is perfectly
key-matched even though 4 of the 5 bundles are never loaded into the app (see F-I18N1 — that is a
registration-wiring bug, not a translation gap).

### (b3) Frontend — Docs/Marketing micro-site locales (`modules/shared/docs`, 36 pairs)

This is a second, parallel i18n system (`useDocsI18n()` / `DocsI18nProvider.tsx`, supporting
en/ar/de/es/fr/ru/zh) backing the in-app documentation pages and commercial/marketing pages
(`locales/pages/*` and `locales/comm-pages/*`). It was not covered by the `*.en.ts`/`*.ar.ts` naming
convention used elsewhere (its files are bare `en.ts`/`ar.ts` inside per-page folders) — included here
per the task's "all frontend locale files" scope. One aggregator file
(`locales/docs-registry/{en,ar}.ts`) merges the other 35 via imports + a merge function rather than a
plain object literal, so it can't be diffed directly — its 35 already-diffed sub-files are the real
evidence.

**12 of 36 sub-pages have real key-parity mismatches, 756 total:**

| File | en keys | ar keys | Missing in ar | Missing in en |
|---|---|---|---|---|
| `locales/comm-pages/enterprise/{en,ar}.ts` | 450 | 234 | **216** | 0 |
| `locales/comm-pages/pricing/{en,ar}.ts` | 556 | 368 | **196** | 8 |
| `locales/comm-pages/why-scripe/{en,ar}.ts` | 780 | 613 | **167** | 0 |
| `locales/comm-pages/modules/{en,ar}.ts` | 174 | 85 | **89** | 0 |
| `locales/pages/modules/{en,ar}.ts` | 1433 | 1470 | 1 | **38** |
| `locales/comm-pages/integration/{en,ar}.ts` | 156 | 166 | 0 | **10** |
| `locales/pages/security/{en,ar}.ts` | 188 | 197 | 0 | **9** |
| `locales/pages/features/{en,ar}.ts` | 708 | 722 | 0 | **14** |
| `locales/pages/frontend/{en,ar}.ts` | 96 | 90 | **6** | 0 |
| `locales/pages/architecture/{en,ar}.ts` | 375 | 374 | 1 | 0 |
| `locales/pages/common/{en,ar}.ts` | 220 | 219 | 1 | 0 |
| **Total** | | | **677** | **79** |

Severity note: `DocsI18nProvider`'s `t()` (`DocsI18nProvider.tsx:118-153`) has an explicit
language→English fallback chain, so a missing Arabic key silently renders the **English** text rather
than a raw key — a real content-completeness/professionalism gap on customer- and investor-facing
marketing pages, but not a broken/unusable UI. This is why it's scored P2, one notch below F-I18N1
(same shape of bug, but the main app's `t()` has no such fallback and leaks raw keys instead — see §c).

Full missing-key lists (all 756):

**`comm-pages/enterprise` — missing in ar (216):** `commercial.slaGuarantees.{commitNotifications,commitNotificationsDesc,commitReview,commitReviewDesc,commitStatusPage,commitStatusPageDesc,commitTransparency,commitTransparencyDesc,commitmentTitle,contactNote,creditsContent,creditsTitle,incidentContent,incidentTitle,maintItem1,maintItem2,maintItem3,maintItem4,maintenanceContent,maintenanceTitle,support247,support247Desc,supportChat,supportChatDesc,supportContent,supportDedicatedCsm,supportDedicatedCsmDesc,supportEmail,supportEmailDesc,supportEscalation,supportEscalationDesc,supportPhone,supportPhoneDesc,supportTitle,tblCreditH1,tblCreditH2,tblCreditH3,tblCreditR1C1,tblCreditR1C2,tblCreditR1C3,tblCreditR2C1,tblCreditR2C2,tblCreditR2C3,tblCreditR3C1,tblCreditR3C2,tblCreditR3C3,tblIncH1,tblIncH2,tblIncH3,tblIncH4,tblIncH5,tblIncR1C1,tblIncR1C2,tblIncR1C3,tblIncR1C4,tblIncR1C5,tblIncR2C1,tblIncR2C2,tblIncR2C3,tblIncR2C4,tblIncR2C5,tblIncR3C1,tblIncR3C2,tblIncR3C3,tblIncR3C4,tblIncR3C5,tblIncR4C1,tblIncR4C2,tblIncR4C3,tblIncR4C4,tblIncR4C5,tblUptimeH1,tblUptimeH2,tblUptimeH3,tblUptimeH4,tblUptimeR1C1,tblUptimeR1C2,tblUptimeR1C3,tblUptimeR1C4,tblUptimeR2C1,tblUptimeR2C2,tblUptimeR2C3,tblUptimeR2C4,tblUptimeR3C1,tblUptimeR3C2,tblUptimeR3C3,tblUptimeR3C4,upgradeTip,uptimeContent,uptimeTitle}`; `commercial.tenantIsolation.{assuranceNote,complianceAuditTrail,complianceAuditTrailDesc,complianceContent,complianceDataResidency,complianceDataResidencyDesc,complianceEncryption,complianceEncryptionDesc,complianceGdpr,complianceGdprDesc,complianceTitle,diagramContent,diagramTitle,faqItem1,faqItem2,faqItem3,faqItem4,faqTitle,isolAuditLogs,isolAuditLogsDesc,isolFiles,isolFilesDesc,isolNotifications,isolNotificationsDesc,isolPermissions,isolPermissionsDesc,isolSettings,isolSettingsDesc,isolUserData,isolUserDataDesc,tblCompH1,tblCompH2,tblCompH3,tblCompR1C1,tblCompR1C2,tblCompR1C3,tblCompR2C1,tblCompR2C2,tblCompR2C3,tblCompR3C1,tblCompR3C2,tblCompR3C3,tblCompR4C1,tblCompR4C2,tblCompR4C3,whatItMeansContent,whatItMeansTitle,zeroTrustContent,zeroTrustItem1,zeroTrustItem2,zeroTrustItem3,zeroTrustItem4,zeroTrustItem5,zeroTrustTip,zeroTrustTitle}`; `commercial.whiteLabeling.{capabilitiesContent,capabilitiesTitle,comparisonContent,comparisonTitle,ctaTip,featColors,featColorsDesc,featDocs,featDocsDesc,featDomain,featDomainDesc,featEmail,featEmailDesc,featLogin,featLoginDesc,featLogo,featLogoDesc,featMobile,featMobileDesc,featMultiLang,featMultiLangDesc,featNotifications,featNotificationsDesc,gettingStartedContent,gettingStartedTitle,journeyContent,journeyItem1,journeyItem2,journeyItem3,journeyItem4,journeyItem5,journeyTip,journeyTitle,tblCaseH1,tblCaseH2,tblCaseH3,tblCaseR1C1,tblCaseR1C2,tblCaseR1C3,tblCaseR2C1,tblCaseR2C2,tblCaseR2C3,tblCaseR3C1,tblCaseR3C2,tblCaseR3C3,tblCaseR4C1,tblCaseR4C2,tblCaseR4C3,tblCompH1,tblCompH2,tblCompH3,tblCompR1C1,tblCompR1C2,tblCompR1C3,tblCompR2C1,tblCompR2C2,tblCompR2C3,tblCompR3C1,tblCompR3C2,tblCompR3C3,tblCompR4C1,tblCompR4C2,tblCompR4C3,tblCompR5C1,tblCompR5C2,tblCompR5C3,tblCompR6C1,tblCompR6C2,tblCompR6C3,useCasesContent,useCasesTitle}`. Whole `slaGuarantees`, `tenantIsolation`, and `whiteLabeling` content sections exist only in English.

**`comm-pages/pricing` — missing in ar (196):** `commercial.coFounderJourney.{benefit1..5,benefitsContent,benefitsTitle,callToAction,featDecisions,featDecisionsDesc,featEquity,featEquityDesc,featGrowth,featGrowthDesc,featVision,featVisionDesc,marketContent,marketTitle,meaningContent,meaningTitle,pathwayTitle,roleGrowth,roleGrowthDesc,roleProduct,roleProductDesc,roleRevenue,roleRevenueDesc,rolesContent,rolesTitle,tblMarketHeader1..3,tblMarketR1C1..3,tblMarketR2C1..3,tblMarketR3C1..3}`; `commercial.investorOverview.{ctaContent,ctaTip,ctaTitle,landscapeTitle,marketContent,marketMENA,marketMENADesc,marketTam,marketTamDesc,marketTiming,marketTimingDesc,marketTitle,moatArchitecture,moatArchitectureDesc,moatB2B2C,moatB2B2CDesc,moatCLI,moatCLIDesc,moatContent,moatMultiDB,moatMultiDBDesc,moatRTL,moatRTLDesc,moatSecurity,moatSecurityDesc,moatTitle,revEnterprise,revEnterpriseDesc,revMarketplace,revMarketplaceDesc,revPartner,revPartnerDesc,revSubscription,revSubscriptionDesc,revenueContent,revenueTitle,teamContent,teamEngineering,teamEngineeringDesc,teamGTM,teamGTMDesc,teamProduct,teamProductDesc,teamTitle,thesisContent,thesisTitle}`; `commercial.licensingModel.{addonsTitle,featAudit,featAuditDesc,featI18n,featI18nDesc,featModules,featModulesDesc,featRealtime,featRealtimeDesc,featSecurity,featSecurityDesc,featUsers,featUsersDesc,includedContent,includedTitle,lstAddonsI1..4,plansIntro,plansTitle,tblPlansHeader1..5,tblPlansR1C1..5,tblPlansR2C1..5,tblPlansR3C1..5,tblPlansR4C1..5}`; `commercial.pricingShowcase.{comparisonIntro,comparisonTitle,ctaTip,enterpriseCompliance,enterpriseComplianceDesc,enterpriseContent,enterpriseModules,enterpriseModulesDesc,enterpriseOnPrem,enterpriseOnPremDesc,enterpriseSLA,enterpriseSLADesc,enterpriseSupport,enterpriseSupportDesc,enterpriseTitle,enterpriseUsers,enterpriseUsersDesc,faq1Q/A..faq5Q/A,faqIntro,faqTitle,growthAnalytics,growthAnalyticsDesc,growthBranding,growthBrandingDesc,growthContent,growthDomain,growthDomainDesc,growthModules,growthModulesDesc,growthSupport,growthSupportDesc,growthTitle,growthUsers,growthUsersDesc,starterContent,starterModules,starterModulesDesc,starterSupport,starterSupportDesc,starterTitle,starterUsers,starterUsersDesc,tiersIntro,tiersTitle,whiteLabelContent,whiteLabelTitle,wlBranding,wlBrandingDesc,wlCustomDev,wlCustomDevDesc,wlDomain,wlDomainDesc,wlReseller,wlResellerDesc}`. **Missing in en (8):** `commercial.licensingModel.{renewalTitle,tblCompHeader5,tblCompR1C5,tblCompR2C5,tblCompR3C5,tblCompR4C5,tblCompR5C5,tblCompR6C5}` — an Arabic-only 5th comparison-table column with no English counterpart.

**`comm-pages/why-scripe` — missing in ar (167):** `commercial.businessClientJourneys.{closingTip,comparisonIntro,comparisonTitle,flowIntro,flowTitle,j1Analytics,j1AnalyticsDesc,j1Intro,j1Modules,j1ModulesDesc,j1Roles,j1RolesDesc,j1SelfService,j1SelfServiceDesc,j1Support,j1SupportDesc,j1TeamSetup,j1TeamSetupDesc,j1Title,j2Audit,j2AuditDesc,j2Branding,j2BrandingDesc,j2Hierarchy,j2HierarchyDesc,j2Intro,j2MultiRegion,j2MultiRegionDesc,j2RBAC,j2RBACDesc,j2SSO,j2SSODesc,j2Title,j3API,j3APIDesc,j3Billing,j3BillingDesc,j3CustomerMgmt,j3CustomerMgmtDesc,j3Intro,j3Notifications,j3NotificationsDesc,j3Telemetry,j3TelemetryDesc,j3Title,j3WhiteLabel,j3WhiteLabelDesc}`; `commercial.marketplaceShowcase.{browseTip,catalogContent,catalogTitle,faqItem1..5,faqTitle,featCategories,featCategoriesDesc,featOneClick,featOneClickDesc,featPartners,featPartnersDesc,featSandbox,featSandboxDesc,howItWorksContent,howItWorksTitle,partnerNote,pricingContent,pricingTitle,tblCatH1..4,tblCatR1C1..4..tblCatR8C1..4,tblPricingH1..3,tblPricingR1C1..3,tblPricingR2C1..3,tblPricingR3C1..3,whatIsContent,whatIsTitle}`; `commercial.workspaceTours.{dashboardContent,dashboardTitle,featActivity,featActivityDesc,featBranding,featBrandingDesc,featEmail,featEmailDesc,featGroups,featGroupsDesc,featInvite,featInviteDesc,featLanguage,featLanguageDesc,featMetrics,featMetricsDesc,featNotifications,featNotificationsDesc,featPermissions,featPermissionsDesc,featRoles,featRolesDesc,journeyTitle,modulesContent,modulesTitle,onboardingTip,settingsContent,settingsTitle,tblModR1C1..3..tblModR5C1..3,tblModulesHeader1..3,teamContent,teamTitle}`.

**`comm-pages/modules` — missing in ar (89):** `commercial.complianceDsr.{description,intro,slaIntro,slaTitle,step1..4,title,workflowTitle}`; `commercial.complianceGdpr.{art12,art15,art25,art30,art32,articlesTitle,description,intro,title}`; `commercial.complianceOverview.{cap1..5,capabilitiesTitle,description,intro,target1..3,targetTitle,title,valueIntro,valueTitle}`; `commercial.complianceRoi.{competitive1..3,competitiveTitle,description,intro,savings1..3,savingsTitle,title}`; `commercial.pluginsOverview.{audBenefit,audDeveloper,audDeveloperBenefit,audPartner,audPartnerBenefit,audPlatform,audPlatformBenefit,audRole,audTenant,audTenantBenefit,audienceIntro,audienceTitle,description,featureExtDesc,featureExtTitle,featureFastDesc,featureFastTitle,featureI18nDesc,featureI18nTitle,featureLogsDesc,featureLogsTitle,featureMarketDesc,featureMarketTitle,featureSandboxDesc,featureSandboxTitle,intro,securityIntro,securityNoteContent,securityNoteTitle,securityTitle,tier1Point1..4,tier1Title,tier2Point1..4,tier2Title,tiersIntro,tiersTitle,title,valueTitle}`.

**`comm-pages/integration` — missing in en (10):** `commercial.ssoEnterprise.{linkingContent,linkingTitle,oauthAppsContent,oauthAppsTitle,oidcContent,oidcTitle,pkceSecurityContent,pkceSecurityTitle,tenantIsolationContent,tenantIsolationTitle}` — an entire Arabic-only "SSO for Enterprise" section with no English source.

**`pages/security` — missing in en (9):** `security.sso.{architectureTitle,authEndpointDesc,authEndpointTitle,callbackEndpointDesc,callbackEndpointTitle,endpointsTitle,flowIntro,linkingIntro,pkceWarning}`.

**`pages/features` — missing in en (14):** `features.loginCustomizer.{cssPreviewsIntro,cssPreviewsTitle,logoPathsIntro,logoPathsTitle}`; `features.multiPageBranding.{dnsCnameIntro,dnsCnameTitle,domainMatchingIntro,domainMatchingTitle}`; `features.themeMarketplace.{devProfilesIntro,devProfilesTitle,downloadsVerifyIntro,downloadsVerifyTitle,purchaseVerifyIntro,purchaseVerifyTitle}`.

**`pages/modules` — missing in en (38):** `modules.plugins.overview.{connRegActive,connRegChange,connRegDraft,connRegPublish,connRegVersion,nodeRegInstall,nodeRegInstallDesc,nodeRegPublish,nodeRegPublishDesc,nodeRegRegister,nodeRegRegisterDesc,nodeRegUninstall,nodeRegUninstallDesc,nodeRegUpgrade,nodeRegUpgradeDesc,nodeRegVersion,nodeRegVersionDesc,registrationIntro,registrationTitle}`; `modules.plugins.sdk.{connExecCheck,connExecForward,connExecFrame,connExecReady,connExecRequest,executionIntro,executionTitle,nodeExecGateway,nodeExecGatewayDesc,nodeExecLog,nodeExecLogDesc,nodeExecMount,nodeExecMountDesc,nodeExecReady,nodeExecReadyDesc,nodeExecSandbox,nodeExecSandboxDesc,nodeExecToken,nodeExecTokenDesc}` — an entire Arabic-only Plugins SDK/registration diagram section. **Missing in ar (1):** `modules.webhooks.registeringTitle`.

**`pages/frontend` — missing in ar (6):** `frontend.crudSystem.{optimisticDeletesIntro,optimisticDeletesTitle,zeroFlickerIntro,zeroFlickerTitle}`; `frontend.formValidation.{zodUtilsIntro,zodUtilsTitle}` (notable: this doc section describes the very `zod-form-utils.ts` helper flagged as dead/unreferenced in F-I18N6 below).

**`pages/architecture` — missing in ar (1):** `architecture.cqrsPipeline.connCacheHit`.

**`pages/common` — missing in ar (1):** `nav.commercialPlugins`.

---

## (c) Hardcoded-string findings (file:line)

### F-I18N1 (P1) — Plugins module: 4 of 6 live views never load their translation dictionary

`core/locales/module-registry.ts:116-132` (imports) and `:246-253`/`:326-333` (deepMerge args) wrap the
entire Plugins locale block in a block comment:
```
/*
// ─── Plugins (5 sub-modules, all merge into "plugins" key — deepMerge required) ──
import { en as pluginsCatalogEn, ar as pluginsCatalogAr } from "@modules/plugins/catalog/locales";
...
*/
```
so none of `pluginsCatalogEn/Ar`, `pluginsInstalledEn/Ar`, `pluginsLogsEn/Ar`, `pluginsSettingsEn/Ar`,
`pluginsDefinitionsEn/Ar` are ever merged into `allModulesEn`/`allModulesAr` at eager-load time. The app
also supports **lazy** per-route registration via `useModuleLocales()` (`core/hooks/use-module-locales.ts`,
calls `registerBothLanguages()` into the same live registry on mount) — but only
`modules/plugins/plugins/definitions/src/presentation/views/DefinitionsView.tsx:70` calls it. Verified by
direct read (not just grep) that these 6 view files all call `useI18n()`/`t("plugins.*")` extensively but
have **zero** locale-loading call anywhere in the file, and there is no `layout.tsx` in the plugins route
group (`app/(modules)/(workspace-plugins)/`) that could load it centrally:
- `modules/plugins/plugins/catalog/src/presentation/views/PluginCatalogView.tsx`
- `modules/plugins/plugins/installed/src/presentation/views/InstalledPluginsView.tsx`
- `modules/plugins/plugins/installed/src/presentation/views/InstalledPluginDetailView.tsx`
- `modules/plugins/plugins/installed/src/presentation/views/PluginExecutionLogsView.tsx`
- `modules/plugins/plugins/logs/src/presentation/views/PluginLogsView.tsx`
- `modules/plugins/plugins/settings/src/presentation/views/PluginSettingsView.tsx`

All 6 are wired to real, dynamically-imported routes (`app/(modules)/(workspace-plugins)/plugins/catalog/page.tsx`,
`installed/page.tsx`, `[installationId]/page.tsx`, `[installationId]/logs/page.tsx`,
`[installationId]/settings/page.tsx`, `plugins/logs/page.tsx`) — not dead code. Since the main app's
`useI18n().t()` (`i18n-provider.tsx:122-152`) has **no** English fallback on a miss (it returns the bare
key, e.g. `t("plugins.catalog.title")` literally renders the text `plugins.catalog.title`), every one of
these 6 screens shows raw dotted keys instead of real text, in **both** English and Arabic — this is a
translation-wiring defect, not an EN/AR asymmetry. The underlying locale content itself is fine (§b2: 0
key-parity mismatches in all 5 Plugins locale files) — it's simply never loaded. `DefinitionsView.tsx` is
unaffected (its own `useModuleLocales` call covers it).

### F-I18N2 (P2) — Menus module: same wiring gap, narrower

Same commented-out-of-eager-registry pattern (`module-registry.ts:45,217,297`, `// ... menusEn/menusAr`),
but `modules/admin/customization/menus/src/presentation/views/MenusView.tsx:75` calls
`useModuleLocales(() => import("../../../locales"), "menus")`, so the bundle loads correctly whenever
that page (the menu *list*) is visited. `MenuCustomizeView.tsx` (the `/customization/menus/customize`
sub-route) uses `t()` extensively (21 call sites) but has no `useModuleLocales` call of its own —
confirmed by direct read. Within normal in-app navigation (list → customize) this self-heals because the
registry is a session-lived singleton; a **direct link or hard refresh** on the customize sub-route before
ever visiting the list page will show raw keys.

### Hardcoded `title=`/`aria-label=` attributes (not routed through `t()`)

- `modules/admin/communication/templates/src/presentation/components/PlaceholderSchemaBuilder.tsx:255` — `title="Not used in template body"`
- `modules/admin/communication/templates/src/presentation/components/TemplateLivePreview.tsx:144` — `title="Template Preview"` (iframe accessible title)
- `modules/admin/customization/branding/src/presentation/components/ThemeMarketplacePanel.tsx:640` — `title="Contact your system administrator to purchase this theme"`, on a button whose own visible label 2 lines later *is* translated (`t("studio.marketplace.buy")`)
- `modules/billing/entitlements/editions/src/presentation/components/FeaturesTab.tsx:258` — `title="Marketing label modified"`, directly inconsistent with the sibling badge 6 lines above (`FeaturesTab.tsx:252`) which correctly uses `title={t("common.modified")}` for the same concept
- `modules/billing/entitlements/editions/src/presentation/components/FeaturesTab.tsx:279` — `title="Edit marketing display label"`
- `core/ui/layout/nexus/nexus-primary-rail.tsx:250` — `aria-label="Primary navigation"`
- `modules/shared/auth/signin/src/presentation/components/PostCredentialWorkspaceSelector.tsx:130` — `aria-label="Available workspaces"`
- `modules/shared/auth/signin/src/presentation/components/WorkspacePicker.tsx:88` — `aria-label="Email for workspace discovery"`
- `modules/shared/auth/signin/src/presentation/components/WorkspacePicker.tsx:100` — `aria-label="Searching…"`
- `modules/shared/auth/signin/src/presentation/components/WorkspacePicker.tsx:115` — `aria-label="Workspace results"`
- `modules/shared/auth/signin/src/presentation/components/WorkspaceCard.tsx:238` — `` aria-label={`Password for ${ws.tenantName}`} `` (English word "Password" hardcoded inside the template literal)
- `modules/shared/auth/signin/src/presentation/components/WorkspaceCard.tsx:247` — `aria-label={showPwd ? "Hide password" : "Show password"}` — directly inconsistent with the sibling password component `CredentialsPasswordInput.tsx:81`, which correctly uses `t("auth.hidePassword")`/`t("auth.showPassword")` for the identical UI element

(False positives ruled out by reading surrounding code: `nexus-app-launcher.tsx:27` matched
`aria-label="Close"` but that text is inside a `/** */` doc comment describing a fix already made — the
live code at line 364 correctly uses `t("common.close")`.)

### F-I18N5 (P2) — Docs/Marketing content components bypass `t()`/`useDocsI18n()` for real UI copy

Surveyed all 25 files in `modules/shared/docs/src/presentation/components/content/` for `t()`-call
density vs. hardcoded string-literal density. Most high-count files were false positives on inspection
(`CodeBlock.tsx` — SQL keywords for syntax highlighting; `InfoBlock.tsx`/`ValuePropsBlock.tsx` — SVG path
data and C# code-sample identifiers). Three are real:

- `LandingHeroBlock.tsx:200` — `aria-label="Live platform"`; `:234` — button text `Watch demo` (no `t()` at all); `:239` — `aria-label="Certifications"`; `:240` — trust-strip array `["SOC 2 Type II", "GDPR Compliant", "99.9% SLA"]` (partial: acronyms are fine untranslated, but "Compliant" is English prose baked into the array); `:261`,`:268` — badge `label="Tenants"`/`label="Modules"`. This is the hero banner of the public marketing landing page; only 5 of its ~30 text elements go through `t(section.kickerKey)`.
- `CommercialContent.tsx:29-77` — the entire nav-rail category metadata (`label`/`detail`/`tag` for 6 categories, e.g. `"Market motion"`, `"Positioning, journeys, differentiation"`, `"Why SCRIPE"`) is a hardcoded array; `:80` — `const FLOW_STEPS = ["Evaluate", "Model", "Launch"]`; `:146` — `aria-label="Document properties"`; `:192` — `aria-label="On this page"`; `:194` — `aria-label="Table of contents"`. Only 1 of ~15 strings in this file (`:124`, with an English fallback) routes through `t()`.
- `CtaBannerBlock.tsx:88-90` — `label: "SOC 2 Type II"/"GDPR Ready"/"On-Prem Ready"` (same acronym+English-adjective pattern as above); `:150` — `aria-label="Compliance certifications"`.

By contrast, `TabGroup.tsx` in the same directory is a good example of the correct pattern — it derives
`direction` from `useDocsI18n()` (line 23) to swap `ArrowLeft`/`ArrowRight` keyboard semantics rather than
hardcoding either.

### F-I18N6 (P3) — Dead code with hardcoded English validation messages (no live user impact today)

- `core/common/zod-form-utils.ts` — doc comment claims "Import these in every schema file to keep
  validation DRY and **i18n-ready**" (line 4), yet every message is a raw hardcoded English sentence
  (`:35` `"Email is required"`, `:35` `"Please enter a valid email address"`, `:61-63` password-strength
  messages, etc.) — the opposite of i18n-ready. Its **only** importer in the whole repo is
  `modules/shared/docs/src/data/content/frontend/form-validation.ts`, itself in-app documentation
  *example* content, not a real form. Confirmed unused elsewhere via full-repo grep.
- `modules/admin/identity/admin/src/presentation/schemas/AdminSchema.ts` — `createAdminSchema`/
  `updateAdminSchema` hardcode ~15 raw English messages (`:19-112`, e.g. `"Username must be at least 3
  characters"`, `"Role is required"`). Confirmed via full-repo grep that `createAdminSchema`,
  `updateAdminSchema`, `CreateAdminFormData`, `UpdateAdminFormData` have **zero** references anywhere
  outside the file itself and the same docs example file — fully dead code. The real Admin create/edit
  form uses the generic CRUD field-config validation instead (no zod schema).
- Contrast (proof the correct pattern exists and is used elsewhere): `modules/shared/auth/signup/src/presentation/schemas/signupSchemas.ts:26-97`
  passes translation **keys** as zod messages (e.g. `"signup.errors.fullNameMin"`), resolved through
  `t()` wherever the error renders — this is the actual i18n-ready pattern, live and correctly used in
  the signup wizard.
- Not counted as a finding: `core/common/zod-utils.ts`'s hardcoded messages (`"Expected ISO date
  string"`, etc.) — traced to `safeParseApiResponse()`, used only for API-response-shape validation in
  20+ data-layer mappers; on failure it logs a console warning (`appLogger.warn`) and returns raw data,
  never surfaces the message to a user.

---

## (d) RTL-risk findings (file:line)

Grepped for hardcoded `left`/`right`, `margin-left`/`-right`, `padding-left`/`-right` (both Tailwind
utility classes and inline `style={{}}` objects, since the project's own ESLint rule only covers
`className` string literals — inline `style` objects are a blind spot) and unconditional
`flex-row-reverse`. Excluding the already-verified-correct switch pattern.

### F-I18N7 (P2) — No RTL correction at all

- `modules/shared/auth/account-setup/src/presentation/views/SetupAccountView.tsx:276` —
  `<div className="absolute right-6 top-6 z-20 flex items-center gap-1">` (language switcher + theme
  switcher). No `style` override, no direction branch of any kind. In Arabic (RTL) mode this stays
  pinned to the physical right edge of the screen. Directly comparable to the next finding, on
  functionally-identical screens in the same auth flow family, which **do** correct for this:

### F-I18N9 (P3) — Physical class fought via manual `style` override instead of a logical class

- `modules/shared/auth/password-reset/src/presentation/views/ForgotPasswordView.tsx:86-87`:
  ```
  className="absolute right-6 top-6 z-20 flex items-center gap-1"
  style={direction === "rtl" ? { right: "auto", left: "1.5rem" } : {}}
  ```
- `modules/shared/auth/password-reset/src/presentation/views/ResetPasswordView.tsx:83-84` — identical
  pattern.

  Produces the correct visual result, but by fighting a physical Tailwind class with an inline style
  override rather than simply using the logical `end-6` utility (which would auto-flip with `dir`, zero
  branching needed). This is exactly the pattern `eslint.config.mjs:39-47`'s `no-restricted-syntax` rule
  targets (`right-6` matches `(^|\s)right-\S`) — it wasn't caught only because the rule is `"warn"`, not
  `"error"`. `SetupAccountView.tsx` above is the same base className with the compensating style entirely
  missing — three near-identical screens, two different (both imperfect) outcomes.

### F-I18N8 (P2) — Physical positioning with no `dir` pin and no RTL branch

- `modules/shared/auth/signin/src/presentation/components/WorkspaceCard.tsx:237` — password `<Input>`
  `className="h-9 pr-10 text-sm"`, and `:243` — its eye-toggle `<button>`
  `className="absolute right-2.5 top-1/2 -translate-y-1/2 ..."`. Unlike the sibling
  `CredentialsPasswordInput.tsx` (the main login view's password field, which deliberately sets
  `dir="ltr"` at `:50` and pairs it with matching physical `right`/`paddingRight` styles at `:55-56,70-71`
  — verified correct, consistent, not flagged), this `WorkspaceCard.tsx` field has **no** `dir="ltr"`
  and **no** `direction === "rtl"` branch. The eye icon will stay glued to the physical right edge of the
  input in Arabic mode instead of moving to the text-end side.

### F-I18N10 (P3) — Minor physical spacing utilities (cosmetic)

- `modules/shared/auth/signin/src/presentation/components/ProductionComponent.tsx:148` — `ml-1` (gap
  before a testimonial's `(role)` parenthetical)
- `modules/shared/auth/signin/src/presentation/components/ProductionComponent.tsx:207` — `mr-1` (gap
  after a `BookOpen` icon, before "Docs" link text — will end up on the wrong side of the icon once flex
  auto-reverses the row for RTL)
- `modules/shared/auth/core/src/presentation/views/PasskeyManagementView.tsx:355` — `ml-1`
- `modules/shared/auth/signup/src/presentation/views/SignupWizard.tsx:187` — `ml-2`

### F-I18N11 (P3) — Decorative-only physical positioning (likely visually inert either way)

Full-bleed or symmetric-by-design decorative elements — mirroring them would just swap which corner/edge
holds which blur/gradient, not break layout or hide content:
- `app/(auth)/privacy/page.tsx:23,33`, `app/(auth)/terms/page.tsx:23,33` — fixed decorative blur circles
- `modules/shared/auth/signin/src/presentation/components/LoginBranding.tsx:117,125` — `-left-1/4`/`-right-1/4` blurred glow circles
- `modules/shared/auth/signin/src/presentation/components/layouts/GradientWaveLayout.tsx:45` — `left-0` on a full-width bottom bar
- `modules/shared/auth/signin/src/presentation/components/layouts/VerticalSplitLayout.tsx:53` — `left-0 right-0` together (edge-to-edge, direction-agnostic)

### Verified correct — not flagged (listed for transparency)

- `modules/shared/auth/signin/src/presentation/components/CredentialsPasswordInput.tsx:50,55-56,70-71` — password field deliberately `dir="ltr"`, physical positioning matches and is justified.
- `modules/shared/auth/signup/src/presentation/components/workspace/WorkspaceStep.tsx:149,161,168` — subdomain/workspace-URL field deliberately `dir="ltr"` (`WorkspaceStep.tsx:149`), physical positioning matches and is justified.
- No unconditional `flex-row-reverse` found anywhere in application code (1 hit total, inside a doc
  comment in `nexus-topbar.tsx:8` describing a technique correctly gated on `isRTL` in a child component).
- 100+ call sites correctly source `direction`/`isRtl`/`isRTL`/`language` from the shared `useI18n()` or
  `useDocsI18n()` hook to swap `ChevronLeft`/`ChevronRight`, `ArrowLeft`/`ArrowRight`, arrow-key semantics,
  `align="start"/"end"`, or bilingual entity fields (`nameAr`/`nameEn` etc. — a different, legitimate
  per-entity bilingual-content pattern, not RTL CSS). Representative sample: `core/ui/breadcrumb.tsx:113`,
  `core/ui/custom-calendar.tsx:731-732`, `core/ui/tree-view.tsx:569-570`, `core/ui/dialog.tsx:118`,
  `core/ui/sheet.tsx:86`, `core/ui/pagination.tsx:104,125`, `core/ui/page-breadcrumbs.tsx:56`,
  `core/ui/phone-input.tsx:147-148`, `core/crud/components/generic-table.tsx:564,573,713,832,943`,
  `core/settings/.../controls.tsx:202-203`, `modules/shared/docs/.../TabGroup.tsx:34-35`,
  `modules/shared/docs/.../DocsPrevNext.tsx:27`, plus 20+ module-level Back/Forward icon swaps across
  Compliance, Identity, Customization, Entitlements, and Signup. **Zero independent reimplementations**
  of RTL detection found (no `navigator.language` checks, no local `document.dir` reads outside the two
  providers themselves).

---

## (e) Systematic RTL detection/wrapper mechanism

**Confirmed present and correctly, centrally consumed.**

- **Source of truth:** `core/providers/i18n-provider.tsx`. `direction` is derived once
  (`language === "ar" ? "rtl" : "ltr"`, line 98) and exposed via `useI18n()`. On language change,
  `handleSetLanguage` (`:157-172`) sets `document.documentElement.dir`/`lang`, persists to
  `localStorage` + a cookie, and toggles a `font-arabic`/`font-english` body class.
- **SSR-safe, no flash:** `app/layout.tsx:61-71` reads the same cookie (`scr_lang`) server-side via
  `next/headers cookies()` and renders `<html lang dir>` correctly on the very first server-rendered
  byte; the client-side mount effect (`i18n-provider.tsx:182-202`) only touches the DOM if the resolved
  language actually disagrees with what the server already set (`suppressHydrationWarning` covers the
  rare disagreement case).
- **Docs/marketing micro-site** runs a parallel, independent but analogous mechanism
  (`DocsI18nProvider.tsx`, `useDocsI18n()`, its own `direction` derived from a 7-language table) — same
  shape, not a duplicate ad-hoc reimplementation.
- **Governance:** `eslint.config.mjs:39-47` has a `no-restricted-syntax` rule explicitly banning
  physical-direction Tailwind utilities (`ml-`/`mr-`/`pl-`/`pr-`/`left-`/`right-`/`text-left`/
  `text-right`) inside `className`, in favor of logical/`nx-*` tokens. It is `"warn"`, not `"error"` —
  this is exactly why violations exist but are rare (19 total repo-wide outside the docs module, most of
  which are justified `dir="ltr"`-pinned fields or decorative elements — see §d) rather than systemic.
  The rule also only covers `className` string literals, not inline `style={{}}` objects, which is where
  the two real bugs in F-I18N7/F-I18N8 live.
- **Component discipline:** the 100+-site grep in §d found no component that reimplements RTL detection
  independently of the shared hooks — every `isRtl`/`isRTL`/`direction` local variable found traces back
  to `useI18n()` or `useDocsI18n()` in the same file.

---

## (f) Verdict: NOT YET PASS

No P0 was found (no cross-tenant, auth-bypass, secret-exposure, or data-corruption pattern). The
mechanism-level engineering (root `dir` attribute, SSR-safe cookie handoff, centralized hook, lint
governance, consistent component-level consumption) is genuinely solid and does **not** need rework. The
area cannot be marked PASS while these remain open:

1. **F-I18N1 (P1)** — Plugins module: `catalog`, `installed` (3 views), `logs`, `settings` — 4 of 6 live,
   routable screens call `t("plugins.*")` extensively but their locale dictionary is never loaded
   (eagerly commented out of `core/locales/module-registry.ts:116-132/246-253/326-333`, no
   `useModuleLocales()` fallback either) — every translated string on those screens renders as a raw
   dotted key, in both languages, on every visit. The underlying translation content itself is complete
   and correct (§b2) — this is purely a registration-wiring bug, one `useModuleLocales()` call (or an
   uncommenting) away from being fixed per screen.
2. **F-I18N2 (P2)** — Same wiring gap, narrower: `MenuCustomizeView.tsx` shows raw keys only on a direct
   link/refresh of `/customization/menus/customize` before `MenusView.tsx` has run in the same session.
3. **F-I18N3 (P2)** — Docs/Marketing micro-site: 756 key-parity mismatches across 12 of 36 locale-file
   pairs (677 English-only, 79 Arabic-only) — entire content sections (SLA guarantees, tenant-isolation
   compliance detail, white-labeling, licensing-model tables, investor overview, business-client
   journeys, marketplace showcase, workspace tours, Plugins SDK docs, SSO docs) exist in only one
   language. Degrades gracefully to English text (not raw keys) but is a real, large completeness gap on
   customer- and investor-facing marketing/docs pages.
4. **F-I18N7 (P2)** — `SetupAccountView.tsx:276` has zero RTL correction for its physically-positioned
   top-right action bar, unlike its two sibling screens (`ForgotPasswordView.tsx`,
   `ResetPasswordView.tsx`) which at least compensate (imperfectly, see F-I18N9) for the same base class.
5. **F-I18N8 (P2)** — `WorkspaceCard.tsx:237,243` positions its password-field eye-icon toggle with
   physical `pr-10`/`right-2.5` and no `dir="ltr"` pin and no RTL branch, inconsistent with the sibling
   `CredentialsPasswordInput.tsx` pattern that handles the identical UI element correctly.
6. **F-I18N4 / F-I18N5 (P2)** — ~14 hardcoded `title=`/`aria-label=` strings scattered across Identity,
   Customization, Entitlements, and Communication modules (§c), plus 3 Docs/Marketing content components
   (`LandingHeroBlock.tsx`, `CommercialContent.tsx`, `CtaBannerBlock.tsx`) where real UI copy — button
   text, aria-labels, nav-rail category labels — bypasses `t()`/`useDocsI18n()` entirely.
7. **F-I18N6 (P3)** — Dead code: an "i18n-ready" zod validation helper (`zod-form-utils.ts`) and an Admin
   form schema (`AdminSchema.ts`) hardcode raw English messages and are referenced by nothing outside an
   in-app documentation example — no live user impact, but worth either wiring up for real or deleting.
8. **F-I18N9 / F-I18N10 / F-I18N11 (P3)** — a handful of minor/cosmetic physical-CSS spacing and
   decorative-positioning instances (§d) — low visual impact, listed for completeness.

None of the above requires architectural rework — the RTL mechanism and the great majority of the
codebase already follow it correctly. This is a punch list of gaps to close, not a redesign.
