# SCRIPE — Detailed Conversation Reconstruction / Founder Intent / Decisions / Execution Story

**Scope:** محتوى موثوق ظهر في السياق المتاح، ملخصات محادثات المشروع، الملفات الأصلية، والأعمال المنفذة live في Figma حتى 2026-10-08. ليس transcript حرفيًا لمقاطع غير ظاهرة.

## A. كيف تتعامل مع المستخدم (أهم حاجة للاستمرارية)

المستخدم شريك هندسي/Product/PM محترف. بيتكلم مصري في الغالب. يقدر الصراحة المطلقة، والنقد المنطقي، وقرارات تنفيذية. يرفض المجاملات، AI-generic filler، والـscope creep. يقول «يلا/كمل/انطلق» بمعنى **نفذ**. يضايقه الكلام المتكرر وتحويل كل طلب إلى Audit جديد أو Prompt ثم انتظار كبير. يريد منظومة Enterprise قابلة للصيانة والتوسع بلا overengineering. عنده خبرة .NET, Next.js/React, Flutter, SQL Server/PostgreSQL/Oracle, Docker, multi-tenant systems, Jira/Figma, DevOps. لا تشرح له كأساسيات إلا لو طلب.

رفض بوضوح استخدام Cloud Codex/GitHub للـimplementation على غير ما يتوقع؛ يريد agents تتعامل مع **local worktree على جهازه**، تحترم Architecture Rules، بعدين Branch وPR بموافقته. GitHub plugin للقراءة والتحقق سياق مختلف عن تكليف coding agent يعمل مباشرة في cloud.

متفق على جودة UI/UX عالية جدًا؛ اصطدم بمحاولات سابقة نقل image mockups إلى Figma رديئة الجودة (قال أقل من 1%)؛ لا تكرر الشكل السطحي أو handoff بوعود لا يساندها screenshot.

## B. SCRIPE الشركة والرؤية

SCRIPE مش شركة رياضة فقط؛ SCRIPE شركة حلول وأنظمة Enterprise تعتمد على Reusable Foundation في الأنظمة التي تناسبها، وقد تبني purpose-built systems منفصلة عندما لا يناسب foundation العميل. تطرح Products SaaS، حلول custom powered by SCRIPE، integrations, web/mobile, deployment/services، وربما license/commercial tailoring. Sports Operations OS أول Product Family (Venue, Academy, Football Intelligence) وليس التعريف الدائم للشركة. لا تطلق claims بأنها cloud microservices أو infinite scale بلا دليل من الكود؛ النظام حاليًا modular monolith في سياق تاريخي؛ deployment ورد أنه Render Docker.

سبق العمل على brand, public website, social marketing, partner packs, docs, tenant admin dashboards, Venue refactor, Academy planning. هذه كلها context خارجي، لكنها لا تسبق هدف CRM/Figma الحالي.

## C. البداية: إعادة Source of Truth

المستخدم رفض الفوضى الوثائقية والـMD massive duplicates، وطالب final canonical source pack فيه PRD, ARD, ERD, module specs, API & events, journeys, UX, actual vs target, roadmap, Jira and Slack collaboration. طلب تفصيل شديد قد يتجاوز آلاف السطور لكنه لا يريد تضخم غير مفيد أو تعارضات. وكيل قديم شغّل خمسة specialized subagents وأخرج `SCRIPE_Canonicalization_Workbench` وفيه 20 registers (inventory, atoms, decisions, use cases, architecture, gaps, source conflicts, archiving). Executive result كان `READY_WITH_NAMED_GAPS`; المستخدم لم يعتبر وثائق MASTER_PRD/ARD السابقة بالمستوى المطلوب. المطلوب consolidation/verification قبل حذف أي legacy docs، وليس حذف جماعي مبكر.

الـJira links في السياق: `https://scripe.atlassian.net/jira/software/c/projects/SCRIPE/boards/100`; reference FORA `https://scripe.atlassian.net/jira/software/c/projects/FORA/boards/67/backlog`. المستخدم أوضح أن Jira القديم وSFAOCR1 غير منفذين ولا يجب افتراض tasks موجودة بالفعل؛ يريد أن تبنى Jira على canonical source pack وapproval لاحقًا. الـSlack والـJira automation intent موجود لكن ليس مفعّلًا بافتراض.

## D. PartyKernel / لماذا موجود؟

- Party = canonical Person/Organization identity/relationships/contact facts في Enterprise Foundation. دوره cross-domain reuse مثل Venue customer أو CRM buyer أو HR people ولكن دون دمج كل هذه المجالات فيه.
- Identity = login/auth account/permissions؛ **مش** Party ولا HRMS. Party قد ترتبط بـIdentity عبر specific contract عند الحاجة، وليس كل party شخص عنده login.
- CRM = lead/opportunity/sales/relationship lifecycle. Party master بيانات الشخص/المؤسسة؛ CRM يتعامل مع sales overlays والاستدلال.
- Venue = bookings/facilities, يشير بـParty IDs مستقرة؛ لا يملك data master للشخص.
- `Party` لا يندمج ككل داخل CRM، لأن باقي الموديولات تحتاجه independently.
- Raw Lead: captured name/email/phone/company/source، ولا يلزم خلق Party من كل website spam. Qualification/identity match قد يؤدي لـCreate/Link Party وOpportunity.
- Person and Organization subtype, relationships, contacts, dedupe/match/search quality كلها مهام تحتاج تعامل domain واضح.

**المستخدم قلق بشأن اكتمال Party:** Quick Create Customer في Venue كان مثالًا لإنشاء الاسم فقط ثم صعوبة الاتصال والبحث. يريد البحث بالاسم/phone/national ID وفق الحاجة، normalization للعربي والإنجليزي، fuzzy candidate search، تحقق duplicate، well-defined uniqueness policies. رفض Venue reservation بلا رقم تليفون في سياق booking المعني؛ لكن هذا use-case/business policy **وليس** مبررًا لفرض phone required لكل Party في المنصة بلا استثناء. National ID وphone قد يكونان shared أو معدلان أو ناقصين؛ لا تدّعي global uniqueness بلا business/legal proof؛ تصميم per-tenant, type, verification, provenance and sensitive data.

**Party audit supplied:** `SCRIPE_PartyKernel_Deep_AsBuilt_Boundary_and_CRM_Readiness_Audit.md`, 2026-10-07, read-only static. Found tenant scoped Party ID, Person/Organization detail tables, ContactPoints, relationship, read-only IPartyReader; gaps: no atomic complete typed create, no full contact candidate resolution, status-only merge instead of actual merge, unsafe type changes, unnormalized contact points, visibility/read masking matters. Audit not test-run nor proof of current post-audit changes. Codex Party changes were underway in separate workstream; do not claim done without checked PR/repo test evidence.

## E. SaaS Platform vs Tenant CRM — أهم نقاش معماري

المستخدم سأل إن SCRIPE كPlatform تحتاج CRM خاص داخلي، بينما tenant يحتاج CRM عادي؛ واعترض على أي فرض إنها مجرد tenant باسم الشركة لو ده يخلط control-plane operations بـtenant business data. بعد نقاش enterprise tradeoffs، اتجهوا إلى:

1. **Reusable CRM Engine واحد** accessible to eligible tenants, والـSCRIPE HQ كinternal business tenant يستخدم نفس CRM engine لإدارة مبيعاته؛ مش ثلاثة CRM أنظمة ولا God Module.
2. **Platform Control Plane** منفصل وظيفيًا وأمنيًا: tenant provisioning, plans, subscriptions, entitlements, administrative SaaS actions. CRM business user لا يكتسب Platform Admin privileges تلقائيًا.
3. SCRIPE HQ CRM يصلح بيع SaaS, custom standalone system, consulting, web/mobile, platform reuse, renewals, partnerships. بيع custom system لا يوجب إنشاء SCRIPE tenant.
4. `Contact Sales` public intake → HQ Lead → qualification → opportunity → commercial approval → separate authorized fulfillment/provisioning flow عند SaaS فقط. `Won` لا يساوي tenant provisioning ولا subscription active ولا payment.
5. Normal tenant CRM لا يرى SCRIPE HQ-only options/adapters. Platform context access مختلف عن HQ tenant business workspace؛ actual RBAC/security enforce server-side.
6. Party identity and account relationship model consistent but isolated by tenancy.

**المستند الأحدث** `CRM_P0_DECISION_PACKAGE_RC2.md` يذكر صراحة أن approved architectural boundary one reusable engine + HQ first-class internal tenant + independent control plane؛ لكن الستة خيارات التنفيذية الواردة فيه `PROPOSED FOR OWNER SIGNOFF` وليست approved، ولا توجد evidence من الملف عن CRM production ready. هذا يمنع خلط «الاتجاه المعماري» بـ«تفاصيل P0».

## F. Entitlements, Finance, CatalogPricing, HRMS وWorkflow

- Lead sales activity لا تبقى داخل Entitlements؛ extraction إلى CRM. Entitlements scope provider plan/subscription/provisioning/platform billing. `CommissionInvoice` حسب audit يمثل SCRIPE platform billing and should not casually move into tenant Finance. الـTenant-to-customer catalog plans/prices semantics belong CatalogPricing. Audit سابق وضّح ده، لكنه بحاجة implementation verification.
- Finance tenant operational financial truth منفصل عن provider billing؛ CRM forecast opportunity value ليس cash collected. No client aggregation duplication or funds mixing.
- HRMS handles staff/workforce master lifecycle, Academy coach unavailability يمكن أن يبدأ بـunavailable slots بدل payroll/complete leave management.
- Generic BPM workflow/finance GL/advanced payroll/AI scoring/CPQ not day-one necessities without demand. WorkManagement for tasks/follow-ups rather than building duplicate CRM task engine. Communication owns outbound messaging/delivery; CRM activity timeline references them.
- Event/outbox and boundaries: no cross-module EF navigation/direct DbContext, stable-ID references, ownership and contractual read/write, platform vs tenant permissions.

## G. شغل الكود/Agents كمسار موازٍ

المستخدم كلف Codex بParty extraction/fixes، وCRM architecture extraction/P0 decision package؛ فرّق بين شغل agent المحلي وحالة GitHub. كان يريد إنهاء Party Backend ثم Party Frontend بعد audit لتأسيس CRM. Venue R1 refactor في شات آخر ويجب اعتباره underway، لا توقف CRM لمجرد عدم اكتمال Venue refactor، ولا تعيد فتح unrelated Vue/typecheck/monorepo routing issues. في سياق آخر urgent login error on admin page تم بحثه؛ غير متصل بمهمة Figma الحالية.

`CRM_P0_DECISION_PACKAGE_RC2.md` مؤرخ 2026-10-08 ويذكر commit snapshots لفروع repos. **لا تستخدمها كcurrent HEAD اليوم في شات جديد دون re-fetch.** Included full document is proposed (not approved).

## H. النقاش حول Product CRM قبل الرسوم

المستخدم أراد CRM dynamic and professional مثل Salesforce/Odoo style، لكن لم يطلب نسخ architecture أي شركة، بل product semantics, configurable pipelines, flexible intake, lead sources, commercial accounts, contacts, opportunities, activities, reports, stage policies، مع modules منفصلة. طرح question runtime customization vs code; significant extensions/lifecycle/permissions require explicit decisions; لا تدفع لبناء universal meta-platform من أول مرحلة. اتجه النقاش لسير Lead → qualification → Party link → Opportunity → stage/outcome، مع إمكانية مباشرة Opportunity موصوفة في RC2 كمقترح، وأشكال Sales Pipeline عديدة كتصور UX broader than P0.

## I. User visual brand / screenshot reference

المستخدم عرض screenshot من `admins.scripe.org/admins`: dark enterprise dashboard sidebar، black/dark background، lime accent، compact tables/action buttons/icons، dashboard nav، understated headers؛ وطلب **CRM كل صفحة بصورة مستقلة** مع quality high، واستخراج design system من SCRIPE logo في project resources. الـLogo lime-on-dark. أدوات image generation أنشأت سلسلة conceptual CRM screens (داخل `04_REFERENCE_ASSETS/CRM_IMAGES/`)، وصورة contact sheet؛ الفكرة أن Figma mockups تلتزم قدر الإمكان بالمراجع التي أحبها المستخدم.

كان فيه early attempt لتصدير mockups إلى Figma سيئة بصريًا، والمستخدم انتقد أنها أقل من 1% من الصور. طلب editable native Figma بنفَس ومكونات التصميمات الأصلية، وليس صورة ملصوقة أو wireframes فقيرة.

## J. Figma V1: إنشاء 12 CRM Desktop screens داخل ملف واحد

Figma file: `https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug`.

في current conversation tools created/extended screens: Overview, Leads Inbox, Lead 360, Accounts, Account 360, Contacts, Opportunities 6-stage Kanban, Deal Cockpit, Pipeline Studio, Activities, Reports, Settings. Later four dialog overlay states, three mobile screens, and UX state page. UI Library فيه native editable components, token variables. More than one QA pass was run via Figma screenshots.

**Important:** 12 Desktop = concept/visual design of product ecosystem, *not proof of implemented CRM* and not product-approved P0 scope. Several screen metrics are examples; some UX copy invented for mockups.

## K. Figma latest work: rigorous audit/refactor within current turn

User last asked to review **every page, every component, every detail** due visual problems. Work performed live via Figma connector:

1. Inspected 12 Desktop screens and library. Found no reusable instances or Auto Layout initially; some screens cloned on top of Contacts template, leaving stale hidden headers and two sets of nav icons; long layer names and flat structure.
2. Removed inherited Contacts headings/descriptions from non-Contacts pages; cleaned duplicate nav labels/icons and generated consistent SVG/nav vectors.
3. Created 5 native variant component families: ActionButton, StatusBadge, TextField, MetricCard, NavigationItem; later added CRMTab, CRMAvatar, CRMTableRow, CRMSectionHeader, MobileBottomNavItem, DataState. Total **11 families / 54 variants**.
4. Added semantic token variable bindings (Figma has 21 color vars, spacing and radius floats) and 8 Text Styles; dark subtle-text token improved to `#8697A1`. Brand lime `#C4F70F`, canvas near `#090D12` as live visual values.
5. Replaced original separate metric rectangles+texts with **editable MetricCard component instances** across Dashboard, Leads, Accounts, Account360, Contacts, Opportunities, Deal Cockpit, Activities, Reports. Topbar search/action buttons also instances. **86 instances overall in desktop** at final count.
6. Added actual 9-row sidebar Auto Layout nav to all 12 desktop screens; fixed wrong lime highlight for wrong menu icon; used token-bound active state.
7. Grouped charts/tables/profile data inside semantic Panel frames, preserving geometry; initial flat rectangle+floating text layer model greatly improved, though full responsive Auto Layout still incomplete.
8. Fixed Opportunity Workspace tab strip to reusable CRMTab instances; likewise Account 360 and Activities tabs.
9. Kanban previously used cloned repeating card title/amount/date; **18 cards** now have varied company/deal/value/owner/date, grouped per-card with stage totals internally consistent in mocked data.
10. Account360 had disconnected nodes; added native-vector connectors underneath role bubbles, validated screenshot.
11. Pipeline Studio added directional arrows between six displayed stage cards, visually validated.
12. Forms were changed to shared TextField & ActionButton instances. During first pass background text accidentally leaked into form placeholders. Found in screenshots and corrected **all 24 field values**, retested all four dialogs. This historical bug was fixed; do not reintroduce.
13. Mobile Overview/Leads/Lead Qualification: replaced fake `◈` header logo with SCRIPE editable logo vector. Fixed Lead Qualification incorrectly selected Deals instead of Leads. Moved Qualify Lead CTA out of timeline overlap and made full-width. Bottom nav now real **MobileBottomNavItem instances** (4 per screen) with selected state.
14. Added 4 DataState screens, component variants and semantic action text for Empty, Loading, Network Error, No Access. New Figma page `05 — CRM • Empty, Loading, Error & Access States`.
15. Marked previous wireframe and original 10 fixed-position library components as ARCHIVE pages, without destroying the rest.
16. Added internal Figma handoff README note in UI Library, describes boundaries, token usage, limitations.
17. Final programmatic QA: 12 Desktop, 86 instances, 9 nav auto-layout rows per screen; no clipped text or stale titles by script checks. Figma library 11 families 54 variants; 4 dialogs, 3 mobile, 4 states. Screenshots visually inspected on 12 desktop examples, dialog states and mobile.

## L. Source and feature mismatch to keep visible

The Figma pipeline concept has *six visible stage columns* and *four pipelines*; `CRM_P0_DECISION_PACKAGE_RC2.md` recommends **one configurable default pipeline in P0**, with stage semantic keys and closed-won/lost as terminal outcomes, and multi-pipeline in P1. This is deliberate conflict of *scope*, not code bug. Before implementation, sign off on what screens ship in P0, what becomes P1 preview, and how terminal outcomes render in Kanban. Similarly advanced forecast sections should not be treated as implemented accounting/analytics, and new custom fields/automation options in mockup not an obligation to build metadata platforms now.

## M. Last user message and precise continuation

Last instruction before this handoff request was: **راجع كل صفحة وكل component وكل حتة عشان في حاجات كتير فيها مشاكل العلاقات والشكل مش توب التوب محتاج تحسينات كتير** then «كمل». Assistant completed a substantial redesign and QA as above; user subsequently asks for ZIP containing all context + a new chat opening message. Nothing here authorizes new repo edits or Jira modifications. Once the archive is read, continue Figma visual/product quality work. Prioritize user-visible quality and be candid where responsive/RTL/interactivity/visual parity incomplete.

## N. Chronological related threads (supporting, not CRM current acceptance)

- 2026-09-04+ company SCRIPE positioning and partner docs: broader than sports, solutions can be custom; avoid fake technology scale claims.
- 2026-09-06/07 Facebook/LinkedIn marketing planning and profile work for SCRIPE.
- 2026-09-16/19 tenant admin workspace, customizable overview/dashboard canvas, identity organization details.
- 2026-09-17 Design handoff work for billing/entitlements and enterprise dashboard.
- 2026-10-04 architecture review HRMS/Party/Academy, Platform readiness, canonicalization of docs.
- 2026-10-05/06 CRM requirements and source-of-truth work, user wants all product truth and ERP/CRM flexibility.
- 2026-10-07 Codex Party as-built audit; venue refactor parallel; ongoing disputes about local agent execution.
- 2026-10-08 CRM RC2 package; Figma 12 screens and subsequent deep QA/refactor described above.

These are **high-level project conversation traces only**. Full unrelated conversations should be reopened directly if precise decisions matter.
