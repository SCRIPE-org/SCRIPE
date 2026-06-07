# SCRIPE — Master PRD Generation Prompt

> **Purpose:** Copy this prompt into ChatGPT (GPT-4o) or Claude (Opus/Sonnet) alongside the `scripe_prd_resources.md` file to generate a world-class Product Requirements Document for SCRIPE.

---

## 📋 How to Use

### For ChatGPT:
1. Open ChatGPT (GPT-4o recommended)
2. Upload `scripe_prd_resources.md` as an attachment
3. Copy the **ChatGPT PRD Prompt** below and paste it
4. ChatGPT will generate the complete PRD using the resource file as context

### For Claude:
1. Open Claude (Opus or Sonnet recommended)
2. Create a Project and upload `scripe_prd_resources.md` as Project Knowledge
3. Copy the **Claude PRD Prompt** below and paste it
4. Claude will generate the complete PRD using its XML-optimized structure

---

## 🎯 ChatGPT PRD Prompt

```
[ROLE]
Act as a Staff Product Manager and Principal Technical Product Owner who has shipped enterprise developer platforms at companies like Stripe, Twilio, Auth0, and Vercel. You write investor-grade, engineering-actionable Product Requirements Documents (PRDs) that serve as the single source of truth for product, engineering, design, and go-to-market teams.

[CONTEXT]
You have been given the complete technical and business documentation for SCRIPE — an enterprise-grade modular monolith SaaS infrastructure platform built on .NET 10 and Next.js 16. SCRIPE provides production-ready infrastructure for identity management (9 auth methods), multi-tenancy (hierarchical), subscription billing (3 payment gateways), GDPR compliance, plugin extensibility, and a built-in marketplace. The platform includes 114 domain entities across 5 core modules, a 110+ command CLI for code generation, and a visual developer Studio dashboard.

Use the attached `scripe_prd_resources.md` as your SOLE source of truth. Every claim, metric, feature, and capability must be sourced from this document. Do NOT invent features or metrics not present in the resource file.

[TASK]
Generate a comprehensive, investor-grade Product Requirements Document (PRD) for SCRIPE that covers the ENTIRE platform — current state, roadmap, and future vision.

[CONSTRAINTS & GUIDELINES]
- Do NOT use placeholders, "[TBD]", or generic text — write production-ready copy with specific numbers
- Include EXACT metrics from the resource file (114 entities, 110+ CLI commands, 9 auth methods, 5 modules, 3 DB providers, 7 languages, 75+ UI components, 81 controllers, 55+ frontend sub-modules)
- Write for a dual audience: (1) investors evaluating the product and (2) engineering leads planning implementation
- Include technical depth (architecture patterns, security mechanisms, data flow) alongside business context
- Use tables, diagrams (mermaid or ASCII), and structured formatting for maximum readability
- The PRD should be comprehensive enough to serve as the COMPLETE product specification

[OUTPUT STRUCTURE — Generate ALL of these sections]

## PART 1: EXECUTIVE OVERVIEW
1. **Product Vision & Mission**
   - The "Why" — the SaaS infrastructure tax problem
   - Vision statement: "Enterprise infrastructure accessible, not exclusive"
   - Mission: Eliminate months of boilerplate so developers focus on core value
   - The 10-minute promise: zero-to-production CRUD

2. **Product Identity**
   - Product name, taglines (5 variations), positioning statement
   - Target personas (CTO, SaaS Founder, Agency Director, Enterprise Architect, Government IT Director)
   - Competitive positioning matrix (vs. ABP Framework, Firebase, Supabase, custom build)

3. **Success Metrics & KPIs**
   - Time to first deployment < 10 minutes
   - Architecture compliance score (30 rules)
   - Platform adoption metrics (licenses, support subs, marketplace GMV)
   - Revenue targets (Year 1: $494K, Year 2: $1.47M, Year 3: $3.04M)

## PART 2: PLATFORM ARCHITECTURE
4. **System Architecture Overview**
   - Monorepo structure (Backend, Frontend, CLI, Studio)
   - 3-project module pattern (Domain → Application → Infrastructure)
   - AstraFlow CQRS pipeline (7-stage behavior chain)
   - Frontend MVVM architecture with DI containers
   - Database provider abstraction (SQL Server, Oracle, PostgreSQL)
   - Deployment modes (Monolith vs. Microservice via MODULE_NAME env var)

5. **Technology Stack Specification**
   - Complete tech stack table with versions and justification
   - Backend: .NET 10, EF Core, AstraFlow, FluentValidation, Ardalis.Specification
   - Frontend: Next.js 16, TypeScript, Shadcn/ui (75+ components), TanStack Query v5, Zustand
   - CLI: Node.js TypeScript, 110+ commands across 14 categories
   - Studio: Express + Socket.io + Next.js (real-time developer dashboard)
   - Infrastructure: Redis, Docker, 3 DB providers, 3 background job providers

6. **Security Architecture**
   - 9 authentication methods (full specification for each)
   - RBAC permission system (module.resource.action pattern)
   - API security (CSRF double-submit, replay protection, ID encryption, rate limiting)
   - Soft delete with 30-day retention
   - Optimistic concurrency (RowVersion)
   - Field-level security ([FieldProjection])
   - Password policies (per-tenant configurable)

## PART 3: MODULE SPECIFICATIONS
7. **Module 1: Identity & Access Management (35 Entities)**
   - Complete entity catalog with relationships
   - All 9 authentication flows (step-by-step)
   - Hierarchical tenant model
   - Session management, workspace discovery, admin impersonation
   - Login page customization per tenant

8. **Module 2: Entitlements & Billing (47 Entities)**
   - Edition/Feature/Plan architecture
   - Two-level subscription model (Platform→Tenant, Tenant→User)
   - Payment gateway integration (Stripe, PayPal, Paymob)
   - Stripe Connect for marketplace payments
   - Commission system and revenue sharing
   - Invoice lifecycle, dunning, trial management
   - MRR/ARR analytics

9. **Module 3: Compliance & Governance (11 Entities)**
   - Regulation profiles (GDPR, CCPA, HIPAA — configurable)
   - Consent management with legal basis tracking
   - Data Subject Request (DSR) processing pipeline
   - Data inventory and retention policies
   - Compliance reporting

10. **Module 4: Plugin Ecosystem (8 Entities)**
    - Plugin lifecycle (definition → submission → installation)
    - Sandboxed execution with permission grants
    - Plugin API gateway with rate limiting
    - Key-value data store per plugin
    - Webhook subscriptions

11. **Module 5: Marketplace (13 Entities)**
    - Developer portal and profile management
    - App listing with screenshots, pricing models
    - Submission and review workflow
    - User reviews with star ratings and developer replies
    - Category taxonomy and search
    - Purchase tracking and developer payouts

## PART 4: DEVELOPER EXPERIENCE
12. **CLI Specification (110+ Commands)**
    - Complete command reference across 14 categories
    - Module/feature lifecycle commands
    - Database migration workflow
    - Build, test, and quality gate commands
    - Docker management
    - Architecture enforcement (30-rule compliance audit)
    - Localization management

13. **SCRIPE Studio Dashboard**
    - Module Explorer, Real-time Logs, Database Viewer
    - API Explorer, Architecture Map, Job Monitor
    - Permission Browser, Build Dashboard
    - Code Generator UI (visual interface)

14. **Code Generation Pipeline**
    - What `scripe new-module` generates (47 files)
    - What `scripe new-feature` generates (32 files)
    - Property syntax specification
    - Architecture enforcement rules

## PART 5: FRONTEND SPECIFICATION
15. **Frontend Architecture**
    - Modular Clean Architecture (MVVM)
    - 20 frontend modules with 55+ sub-modules
    - DI container pattern
    - Strict data flow (View → ViewModel → Repository → Service → HTTP)
    - 75+ UI components (Shadcn/ui)
    - Dual store strategy (Zustand + TanStack Query)
    - Eager-loaded localization (7 languages, zero flash)

## PART 6: CROSS-CUTTING CONCERNS
16. **Multi-Tenancy Deep Dive**
    - Hierarchical parent-child relationships
    - Custom domains per tenant
    - Per-tenant branding (login pages, logos, colors)
    - Settings inheritance and override
    - Data isolation guarantees
    - Drill-down navigation for platform admins
    - Cascade operations and protection mode

17. **Communication System**
    - Template-based email with multi-language support
    - Real-time notifications
    - Outbound webhook management with retry
    - Message template versioning

18. **Customization & Theming**
    - Login page branding (per-tenant)
    - Theme marketplace
    - Menu configuration (per-role, per-tenant)
    - Customization Studio (visual editor with live preview)

19. **Background Jobs**
    - Provider-agnostic architecture (Native/Hangfire/Quartz)
    - IAutoRegisteredJob pattern (auto-discovery)
    - Built-in jobs (soft delete cleanup, trial reconciliation, QR cleanup)
    - Per-job configuration override

## PART 7: BUSINESS & MARKET
20. **Business Model**
    - Revenue streams: Licensing (60%), Support (25%), Marketplace (10%), Services (5%)
    - Pricing tiers: Solo ($499), Startup ($2,499), Business ($7,999), Enterprise ($24,999+)
    - Annual support tiers: Community (free), Standard ($1,499), Priority ($3,999), Premium ($9,999)
    - 3-year revenue projection
    - Unit economics (LTV by segment, CAC targets, LTV:CAC ratios)

21. **Customer Segments**
    - SaaS Startups (Seed to Series A)
    - Mid-Market Software Companies
    - Digital Agencies & System Integrators
    - Enterprise Organizations
    - Government & Regulated Industries

22. **Go-to-Market Strategy**
    - Phase 1: Developer Community (months 1-6)
    - Phase 2: Content Marketing & SEO (months 3-12)
    - Phase 3: Enterprise Sales (months 6-18)

23. **Competitive Analysis**
    - Direct: ABP Framework, ASP.NET Boilerplate, SaaS Factory, Jumpstart Pro
    - Indirect: Build from scratch, Auth0+Stripe+Custom, Firebase, Supabase
    - Competitive moat (6 defensible advantages)

## PART 8: ROADMAP & FUTURE
24. **Current Platform Status**
    - What is built and production-ready
    - Platform maturity assessment

25. **Near-Term Roadmap (Next 6 Months)**
    - Planned enhancements and new features
    - Based on architecture capabilities and market demands

26. **Long-Term Vision (12-24 Months)**
    - Cloud-hosted offering
    - Additional integrations
    - Advanced AI-powered features
    - Community ecosystem growth

## PART 9: APPENDICES
27. **Complete Entity Catalog** — All 114 entities with module, description, and relationships
28. **Complete Permission Catalog** — All permissions by module and category
29. **API Endpoint Summary** — All 81 controllers with endpoint patterns
30. **CLI Command Reference** — All 110+ commands with syntax and descriptions

[FORMAT]
- Use markdown with clear headers (H1-H4)
- Use tables for structured data (entity lists, comparison matrices, pricing)
- Use code blocks for CLI commands, API examples, and architecture patterns
- Use mermaid diagrams for system architecture, data flow, and subscription pipelines
- Use blockquotes for key insights, decisions, and rationale
- Target length: 15,000-25,000 words (this is a COMPREHENSIVE PRD)
```

---

## 🎯 Claude PRD Prompt (XML-Optimized)

```xml
<system_role>
You are a Staff Product Manager and Principal Technical Product Owner who has shipped enterprise developer platforms at Stripe, Twilio, Auth0, and Vercel. You produce investor-grade, engineering-actionable Product Requirements Documents that serve as the single source of truth for product, engineering, design, and GTM teams.
</system_role>

<context>
You have the complete technical and business documentation for SCRIPE — an enterprise-grade modular monolith SaaS infrastructure platform built on .NET 10 and Next.js 16. SCRIPE delivers production-ready infrastructure for identity (9 auth methods), multi-tenancy (hierarchical), subscription billing (3 payment gateways), GDPR compliance, plugin extensibility, and a built-in marketplace. The platform has 114 domain entities across 5 core modules, a 110+ command CLI, and a visual developer Studio.

Use the uploaded `scripe_prd_resources.md` as your SOLE source of truth. Every claim, metric, feature, and capability must be traceable to this document. Do NOT fabricate features or stats.
</context>

<instructions>
Generate a comprehensive, investor-grade Product Requirements Document (PRD) for the ENTIRE SCRIPE platform — current state, roadmap, and future vision.

CRITICAL RULES:
- Zero placeholders or "[TBD]" — write production-ready copy with specific numbers
- Source ALL metrics from the resource file (114 entities, 110+ CLI commands, 9 auth methods, 5 modules, 3 DB providers, 7 languages, 75+ UI components, 81 controllers, 55+ sub-modules)
- Dual audience: investors evaluating the product AND engineering leads planning implementation
- Include technical depth (architecture, security, data flow) alongside business context
- Use tables, mermaid/ASCII diagrams, and structured formatting

REQUIRED SECTIONS (generate ALL):

PART 1: EXECUTIVE OVERVIEW
1. Product Vision & Mission — Why SCRIPE exists, the SaaS infrastructure tax, the 10-minute promise
2. Product Identity — Name, taglines, positioning, personas, competitive matrix
3. Success Metrics & KPIs — Time-to-deployment, architecture compliance, revenue targets

PART 2: PLATFORM ARCHITECTURE
4. System Architecture — Monorepo, 3-project module pattern, AstraFlow pipeline, deployment modes
5. Technology Stack — Complete table with versions and justification for every technology choice
6. Security Architecture — 9 auth methods, RBAC, API security (CSRF, replay, encryption, rate limiting)

PART 3: MODULE SPECIFICATIONS (one section per module with full entity catalog and capability breakdown)
7. Identity & Access (35 entities) — Auth flows, tenancy, sessions, impersonation
8. Entitlements & Billing (47 entities) — Editions, subscriptions, payments, commissions, analytics
9. Compliance & Governance (11 entities) — Regulations, consent, DSR, retention
10. Plugin Ecosystem (8 entities) — Lifecycle, sandboxing, API gateway, webhooks
11. Marketplace (13 entities) — Developer portal, listings, reviews, payouts

PART 4: DEVELOPER EXPERIENCE
12. CLI Specification (110+ commands, 14 categories)
13. SCRIPE Studio Dashboard (9 capability areas)
14. Code Generation Pipeline (what gets generated, property syntax)

PART 5: FRONTEND SPECIFICATION
15. Frontend Architecture — MVVM, 20 modules, 55+ sub-modules, DI, data flow, 75+ components, localization

PART 6: CROSS-CUTTING CONCERNS
16. Multi-Tenancy — Hierarchy, domains, branding, isolation, drill-down, cascade
17. Communication — Email, notifications, webhooks, templates
18. Customization — Branding, themes, menus, Studio visual editor
19. Background Jobs — Provider-agnostic, auto-registration, built-in jobs

PART 7: BUSINESS & MARKET
20. Business Model — 4 revenue streams, pricing tiers, 3-year projection, unit economics
21. Customer Segments — 5 segments with personas
22. GTM Strategy — 3 phases over 18 months
23. Competitive Analysis — Direct, indirect, 6 moat factors

PART 8: ROADMAP & FUTURE
24. Current Status — What is built and ready
25. Near-Term (6 months) — Planned enhancements
26. Long-Term (12-24 months) — Vision and expansion

PART 9: APPENDICES
27. Complete Entity Catalog (114 entities)
28. Complete Permission Catalog
29. API Endpoint Summary (81 controllers)
30. CLI Command Reference (110+ commands)
</instructions>

<output_format>
- Markdown with clear H1-H4 hierarchy
- Tables for entity lists, comparison matrices, pricing structures
- Code blocks for CLI commands, API examples, architecture patterns
- Mermaid diagrams for system architecture, data flow, subscription pipelines
- Blockquotes for key insights, decisions, and rationale
- Target length: 15,000-25,000 words — this is a COMPREHENSIVE PRD
</output_format>
```

---

## 📎 Resources to Attach

When using either prompt above, attach these files as context:

| File | Purpose | Priority |
|---|---|---|
| `scripe_prd_resources.md` | **PRIMARY** — The super massive resource file containing everything | ⭐ REQUIRED |
| `scripe_developer_story.md` | Additional technical depth (architecture, CLI, modules) | Optional |
| `scripe_user_stories.md` | User flows and UI specifications | Optional |
| `scripe_business_model.md` | Business model and financial projections | Optional |
| `scripe_branding.md` | Brand identity and visual design tokens | Optional |

> **Note:** The `scripe_prd_resources.md` file is designed to be self-contained. It includes all critical information from the other files. Attaching additional files provides extra depth but is not required.

---

## 💡 Tips for Best Results

1. **Token Budget:** The PRD prompt is designed to maximize output. If your AI tool has a token limit, ask it to generate in parts (e.g., "Generate Parts 1-3 first, then continue with Parts 4-6").

2. **Iterative Refinement:** After the first generation, follow up with:
   - "Expand the Module Specifications section with more entity detail"
   - "Add more code examples to the Architecture section"
   - "Make the Competitive Analysis more detailed with specific feature comparisons"

3. **Export:** The generated PRD can be exported as:
   - PDF (via markdown-to-PDF tools)
   - DOCX (via Pandoc)
   - Notion import
   - Confluence wiki page

---

*SCRIPE — Build enterprise SaaS in days, not months. Own your infrastructure. Scale with confidence.*
