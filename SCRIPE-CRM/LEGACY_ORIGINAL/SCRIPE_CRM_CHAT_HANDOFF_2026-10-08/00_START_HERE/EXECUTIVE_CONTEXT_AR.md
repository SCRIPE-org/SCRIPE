# Executive Continuity — SCRIPE CRM Chat Handoff

## من المستخدم وماذا يريده؟

- شريك هندسي وإداري خبير. التواصل بالمصري مع إبقاء الكلمات التقنية الإنجليزية. لا مجاملة ولا سرد متكرر؛ نتائج تنفيذية ملموسة.
- SCRIPE شركة تكنولوجيا ومنصة Enterprise reusable foundation، أوسع من الرياضة. Sports Operations OS / Venue / Academy أول Product Family، وليس الشركة كلها.
- يهمه عمل **Platform CRM** لإدارة مبيعات SCRIPE من SaaS وCustom Systems وServices/Integrations/Partnerships، وفي نفس الوقت **Tenant CRM** يعاد استخدام محركه للأعمال دون تعرض tenant لمنطق المنصة الخاص.
- لا يعمل CRM نسخة ثالثة: محرك CRM واحد reusable + أدوار وContexts واضحة + adapters خاصة لعمليات SCRIPE HQ SaaS/Handoffs.
- PartyKernel owns canonical people and organizations. CRM owns buying interest, sales accounts/relationships, qualification, opportunities and sales history. Lead لا يتحول تلقائيًا إلى Party، ولا CRM Won إلى tenant provisioning.
- مستعد لتطوير معماري عميق لكن يرفض abstraction زائد بلا احتياج؛ pragmatism + security + source-of-truth + tests.
- تنفيذ coding agents يكون **Local على جهازه** ثم GitHub branch/PR عند إقرار المستخدم، وليس تعسفًا بتحويل العمل Cloud/GitHub مباشرة.

## أين وصلنا في هذا الشات؟

**اتحول تركيز المحادثة الأخيرة من CRM requirements إلى تصميم Figma والـVisual QA.** آخر إنجازات فُحصت live:

- 12 Desktop CRM screens كاملة في ملف Figma نفسه.
- 4 key dialogs: New Lead, Create Opportunity, Pipeline Stage Editor, Party Identity Matching.
- 3 Mobile key flows (Overview, Leads Inbox, Lead Qualification).
- 4 cross-cutting UX DataState screens: Empty, Loading, Error, No Access.
- UI Library فيه 11 Component Sets و54 Variants، مع 21 Color Variables و8 Text Styles.
- Desktop فيه 86 Component Instances في 12 شاشة، و9 Nav Auto Layout rows لكل صفحة.
- الإصلاحات الحقيقية: cleaned inherited titles/nav, realistic Kanban card data, vector Account Relationship connectors, flow arrows in Pipeline Studio, modal values corrected, mobile nav and CTA corrected, new UI states, token and component variants.
- آخر برنامج QA رأى **0 clipped text** و**0 duplicate stale titles** ضمن نطاق فحصه على 12 Desktop screens. هذا ليس شهادة WCAG أو responsive كاملة أو اختبار تفاعلي.

## مصادر دقيقة لا يتم تجاهلها

- `05_ORIGINAL_SOURCE_DOCUMENTS/CRM_P0_DECISION_PACKAGE_RC2.md`: **PROPOSED FOR OWNER SIGNOFF**, 2026-10-08؛ ليس تنفيذًا كاملاً.
- `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_PartyKernel_Deep_AsBuilt_Boundary_and_CRM_Readiness_Audit.md`: Audit static 2026-10-07، يحتاج baseline refresh قبل أي coding.
- `05_ORIGINAL_SOURCE_DOCUMENTS/SOURCE_OF_TRUTH_GOVERNANCE.md`: قواعد فصل TARGET/AS_BUILT/EXECUTION/REFERENCE.
- `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Company_Identity_Platform_Direction_and_Positioning_CURRENT.md`: الشركة أوسع من Sports.
- `04_REFERENCE_ASSETS/`: الهوية والشعار والصور التخيلية للـCRM السابقة؛ هي benchmarks للمقارنة وليس مجرد ديكور.

## أهم Conflict يجب حسمه قبل تنفيذ Figma كـBackend

**Figma concept** يعرض 6-stage Kanban و4 configurable pipelines وAdvanced Forecast UI. **CRM P0 RC2** يقترح فقط **default editable pipeline واحد**، مع `Closed Won/Lost` كـterminal outcomes لا ordinary stages، وmulti-pipeline + advanced forecasting لـP1 أو بعده. لذا Mockup concept ≠ approved P0 implementation scope. لا تعِد بأن واجهات Figma مصدّق عليها Product-wise لمجرد تصميمها.

## ما التالي؟

1. افتح كل صفحات Figma الحالية وراجعها بصريًا كـSenior Product Designer/UX Engineer. لا تكتفِ بالـprogrammatic lint.
2. افصل UI conceptual features عن P0 product scope؛ ضع missing design acceptance states.
3. أصلح remaining responsive desktop layouts, tablet widths, all mobile flows, RTL/LTR, keyboard/focus, error states, interactions، وسهولة reuse.
4. Benchmark against supplied CRM images while honoring SCRIPE brand; deliver screenshots & node links for independent visual QA.
5. فقط بعد قبول user صراحة: handoff للتنفيذ وربط Jira/Codex/Antigravity.
