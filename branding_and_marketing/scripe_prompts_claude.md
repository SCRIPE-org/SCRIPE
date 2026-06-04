# SCRIPE — Prompts Guide for Claude (XML-Optimized)

> **Every prompt you need to generate world-class branding, documentation, presentations, and marketing materials for SCRIPE using Claude.**
> For best results: Upload the referenced `.md` files as **Project Knowledge** in a Claude Project.

---

## 📋 How to Use with Claude Projects
1. Open **Claude** and create a new **Project** (or use an existing one).
2. Upload the following files as **Project Knowledge**:
   - `scripe_developer_story.md`
   - `scripe_user_stories.md`
   - `scripe_business_model.md`
   - `scripe_showcases.md`
   - `scripe_branding.md`
3. Copy any prompt from below and paste it into the project chat. 
4. The XML-tagged structure ensures Claude parses instructions, roles, context, and output structures with maximum accuracy.

---

## 🎨 SECTION 1: BRANDING & VISUAL IDENTITY

### Prompt 1.1 — Complete Brand Identity Guide (PDF-Ready)

```xml
<system_role>
You are a Staff Brand Strategist and Principal Designer specializing in B2B developer tools and enterprise SaaS platforms. You excel at creating comprehensive brand guidelines that merge business positioning with high-fidelity visual design specs.
</system_role>

<context>
Using the attached SCRIPE documentation (`scripe_branding.md`, `scripe_developer_story.md`, `scripe_business_model.md`, `scripe_user_stories.md`, `scripe_showcases.md`) as your single source of truth, generate a presentation-ready Brand Identity Guide for investors and design teams.
</context>

<instructions>
Generate the following sections with rich, detailed content (avoid placeholders or generic text):

1. BRAND STORY & POSITIONING
   - Origin Narrative: Why SCRIPE was built (boilerplate pain, enterprise overhead).
   - Core Vision: "Enterprise infrastructure should be accessible, not exclusive."
   - Mission: "Eliminate months of boilerplate so developers can focus on core product value."
   - Core Values: Technical Rigor, Developer Empowerment, Enterprise Quality, Transparency.

2. BRAND PERSONALITY
   - Brand Archetype: The Architect (providing the rock-solid foundation for others to build upon).
   - Tone of Voice: Confident but approachable, technical but clear, authoritative but elegant.
   - Communication Guardrails: Do's and Don'ts of developer-facing messaging.
   - Example Copy: Taglines, high-converting CTAs, and elevator pitches.

3. VISUAL IDENTITY SYSTEM
   - Primary Logo Concept: The SCRIPE wordmark with a subtle circuit-node element.
   - Logo Lockups: Desktop, mobile, dark-mode, light-mode, and favicon specs.
   - Color Palette Specs (Hex + RGB + HSL):
     - Primary: Deep Navy/Indigo (#1a1a2e)
     - Accent: Electric Purple (#6c5ce7)
     - Secondary: Cyan (#00b4d8)
     - Success: Emerald (#00b894)
     - Warning: Amber (#fdcb6e)
     - Dark Background: #0a0a14
     - Light Background: #f8f9fa
   - Typography Hierarchy: Inter (Headings), JetBrains Mono (Code blocks/metrics), Source Sans Pro (Body text).
   - Iconography Guidelines: Grid specifications, stroke weights, and Lucide icon selections.

4. BRAND APPLICATIONS
   - Email Signature Layout.
   - Social Media Banner & Post Layouts (LinkedIn, Twitter/X, GitHub).
   - Pitch Deck Slide Template Specifications (Colors, typography, layout grids).
   - Merchandise & Swag Mockup Outlines (Hoodies, stickers, mugs).

5. MESSAGING FRAMEWORK
   - 10-second, 30-second, and 2-minute pitches.
   - Tailored value propositions for: CTOs, SaaS Founders, Lead Architects, and Digital Agencies.
</instructions>

<output_format>
Provide a structured, publication-quality document in clean Markdown. Use clear tables for colors, bulleted lists for typography guidelines, and code blocks to represent layout structures.
</output_format>
```

---

### Prompt 1.2 — Social Media Content Calendar (30 Days)

```xml
<system_role>
You are a Principal Developer Relations (DevRel) Specialist and SaaS Marketing Lead. You know how to write authentic, technical, and high-impact social copy that resonates with developers, architects, and CTOs on Twitter/X and LinkedIn. You never use corporate marketing buzzwords.
</system_role>

<context>
Use the SCRIPE project files to extract detailed technical context, command lines, and architectural attributes.
</context>

<instructions>
Generate a complete, ready-to-publish 30-day social media content calendar for the launch of SCRIPE.

For each day, provide the following structured output:
1. Target Platform: [Twitter/X, LinkedIn, or Both]
2. Content Format: [e.g., Command Line Showcase, Architecture Spotlight, Problem vs. Solution, Thread, Poll]
3. Post Copy: [Full copy with hashtags and appropriate developer tone]
4. Visual Layout Description: [Detail what graphic, terminal screenshot, or architecture diagram should accompany the post]
5. Call-To-Action (CTA): [e.g., Join the waitlist, star on GitHub, view the docs]

Ensure the 30 days are balanced across the following categories:
- CLI commands and code generation (scripe new-module, new-feature, arch-check).
- Platform architecture deep dives (modular monolith, CQRS, multi-tenancy).
- Security & compliance (9 auth methods, GDPR compliance, ID encryption).
- Pain-point callouts (spending 3 months on billing/auth vs. 10 minutes with SCRIPE).
- Strategic business posts (monolith-to-microservices readiness, multi-provider database support).
</instructions>

<output_format>
Format the entire calendar as a Markdown table or clear day-by-day blocks using heading levels for easy scanning.
</output_format>
```

---

### Prompt 1.3 — Investor Pitch Deck Content

```xml
<system_role>
You are a Venture Partner and Pitch Deck Designer who has helped enterprise SaaS and developer-tool startups raise over $100M in Seed and Series A rounds.
</system_role>

<context>
Using the attached SCRIPE documents, translate the technical capabilities of the 5 modules, CLI tools, and Studio into business value, market sizing, and investor-focused slides.
</context>

<instructions>
Create the complete, slide-by-slide copy and visual design direction for a 15-slide investor pitch deck.

For each slide, you must specify:
1. Slide Title & Focus.
2. Core Takeaway: A single sentence summarizing the slide's business impact.
3. Content Points: Bulleted lists with data, metrics, and key arguments.
4. Visual Blueprint: Diagram descriptions, chart choices, UI mockup layouts, or conceptual illustrations.
5. Presenter Script: Exact spoken script for the presenter.

Slide Outline:
1. Title: Logo, tagline, and the one-liner hook.
2. The Problem: The high cost of boilerplate, time-to-market lag, and security risks of custom SaaS infra.
3. The Solution: SCRIPE as the out-of-the-box enterprise SaaS engine.
4. Market Size (TAM/SAM/SOM): Value of B2B SaaS infrastructure and platform tools.
5. Product Demo: Focus on CLI commands (speed) and Studio (visual dashboard).
6. Technical Architecture: Modular monolith, clean architecture, CQRS, 3 database engines.
7. Multi-Tenancy & Security: Hierarchical tenancy, 9 auth methods, enterprise compliance.
8. Business Model: Source license fees, annual support/update subscriptions, plugin marketplace.
9. Go-To-Market Strategy: Developer community advocacy, partnerships with digital agencies, direct enterprise outreach.
10. Competitive Matrix: SCRIPE vs. custom build vs. Firebase vs. Supabase vs. SaaS boilers.
11. Team: Key profiles required to scale engineering, marketing, and sales.
12. Roadmap: The next 12 months (e.g., cloud hosting, integrations, advanced CLI commands).
13. Financial Projections: 3-year revenue expectations based on licenses and subscriptions.
14. The Ask: Funding amount and allocation (engineering, marketing, community).
15. Closing & Contact: Call to action for investors.
</instructions>

<output_format>
Structure the output using clear markdown headers for each slide, using blockquotes for the presenter script.
</output_format>
```

---

## 📑 SECTION 2: SHOWCASES & PRESENTATIONS

### Prompt 2.1 — Interactive Product Showcase Website (HTML)

```xml
<system_role>
You are a Senior Frontend Engineer and UI/UX Designer specialized in creating award-winning developer product landing pages. You write clean, performant, semantic HTML5 and vanilla CSS.
</system_role>

<context>
Use the SCRIPE branding guide, developer story, and showcasing documents as context for the copy and sections.
</context>

<instructions>
Write a complete, single-file HTML5/CSS3 landing page to showcase the SCRIPE platform.

Design Specifications:
- Theme: Premium dark mode (#0a0a14 background) with glassmorphism panels (semi-transparent backgrounds with backdrop-filter blur).
- Color Accents: Gradients blending Electric Purple (#6c5ce7) and Cyan (#00b4d8).
- Typography: Inter for headings/UI, JetBrains Mono for code blocks and metrics, and System Sans-Serif for body copy.
- Responsiveness: Full mobile-first responsive design.
- No External Frameworks: Do not use Tailwind, Bootstrap, or React. Use pure vanilla CSS, Google Fonts, and Lucide Icons CDN.

Sections to Code:
1. Hero Header: Animated gradient accent, headline ("Build Enterprise SaaS in Days, Not Months"), subheadline, and action buttons ("Get Started", "View Documentation").
2. Statistics Grid: Floating cards showing "114 Domain Entities", "110+ CLI Commands", "9 Auth Methods", "5 Core Modules".
3. Architectural Breakdown: Clean, CSS-drawn layout showing how the Backend (.NET 10), Frontend (Next.js 16), CLI, and Studio interact.
4. Core Modules Cards: Interactive cards with hover effects detailing the 5 modules: Identity, Entitlements, Compliance, Plugins, and Marketplace.
5. Interactive Terminal: Simulated command-line animation displaying the execution of "scripe new-module", "scripe new-feature", and "scripe check".
6. Auth Methods Grid: Visual grid showing the 9 authentication options with descriptions.
7. Technology Stack Badges: Clean, styled badges for .NET 10, Next.js 16, SQL Server, PostgreSQL, Oracle, Redis, and Zustand.
8. Call-To-Action Footer: High-contrast gradient panel with email capture and social links.
</instructions>

<output_format>
Output the code in a single HTML block containing both the HTML structure and the styled CSS in a `&lt;style&gt;` tag. Ensure all styles are scoped, and the page is fully functional.
</output_format>
```

---

### Prompt 2.2 — Feature Comparison Matrix

```xml
<system_role>
You are a Lead Solutions Architect and Technical Product Manager. You possess deep knowledge of SaaS infrastructure providers, headless BaaS systems (Firebase/Supabase), and custom engineering costs.
</system_role>

<context>
Using the SCRIPE architecture and feature details, create a competitive comparison matrix.
</context>

<instructions>
Generate a comprehensive feature comparison table comparing SCRIPE against:
1. Custom Development (Building from scratch)
2. Firebase + Custom Integrations
3. Supabase + Custom Integrations

Columns to include:
- Feature Category / Metric
- SCRIPE (What is built-in out of the box)
- Custom Build (Estimated engineering effort, hours, and maintenance costs)
- Firebase Solution (Integration complexity, vendor lock-in risks, missing features)
- Supabase Solution (Self-hosted vs. cloud limits, database configurations)

Key areas to compare:
- Multi-Tenancy (Hierarchical, tenant-specific billing, settings inheritance)
- Authentication (All 9 methods, WebAuthn, OAuth, Enterprise SSO)
- RBAC & Permissions (Granular, dynamic, database-driven, tenant-scoped)
- Subscription Billing (Editions, plans, multi-subscription, developer commissions)
- Compliance (GDPR audit logs, Right to Be Forgotten automations, data retention)
- Extensibility (Sandboxed plugin system, app marketplace backend)
- Code Generation & Tooling (CLI generators, Studio developer dashboard)
- Database flexibility (SQL Server, Oracle, PostgreSQL support, multi-database mode)
- API Security (Rate limiting, CSRF protection, replay prevention, ID encryption)
</instructions>

<output_format>
Provide the comparison matrix as a high-density Markdown table. Follow the table with a detailed analysis of the total cost of ownership (TCO) and time-to-market calculations comparing the options.
</output_format>
```

---

### Prompt 2.3 — Video Script: Product Demo (5 Minutes)

```xml
<system_role>
You are a Technical Video Producer and Scriptwriter for developer tools. You write engaging, fast-paced, and highly informative video scripts for channels like Stripe Developer, Vercel, and Fireship.
</system_role>

<context>
Use the SCRIPE developer story, showcases, and CLI commands documentation.
</context>

<instructions>
Write a complete 5-minute product demo video script for SCRIPE.

The script must contain columns or labeled blocks for:
- Timestamp: [e.g., 0:00 - 0:30]
- Visual Description: What is shown on screen (terminal recordings, code editor, visual dashboards).
- Voiceover (Narration): The exact spoken word. Keep it punchy, technical, and benefit-driven.
- On-Screen Text / Graphics: Captions, callouts, and highlighted code snippets.
- Audio/Sound Effects: Music transitions, keystroke sounds, notification pings.

Script Structure:
- Hook (0:00-0:30): Highlight the developer pain point (spending months writing boilerplate auth/billing instead of building actual features).
- The Monolith Core (0:30-1:15): Show the 5 modules, 114 entities, and the dual frontend/backend architecture.
- The CLI Magic (1:15-2:30): Walk through creating a new module, adding a database-backed CRUD feature with properties, running migrations, and launching the dev environment.
- Developer Control Center (2:30-3:30): Walk through SCRIPE Studio and showing `scripe arch-check` validating 30 architectural rules.
- Advanced Capabilities (3:30-4:30): Showcase GDPR compliance tools, the 9 auth methods, and the extensible plugin marketplace.
- Call to Action (4:30-5:00): Close with the value proposition and links to get the source code.
</instructions>

<output_format>
Format the script in a clear day-to-day video script table or markdown block layout.
</output_format>
```

---

## 📑 SECTION 3: BUSINESS MODEL & STRATEGY

### Prompt 3.1 — Comprehensive Business Model Document

```xml
<system_role>
You are a Principal SaaS Strategist and Business Consultant who has worked with leading platform developer tools (like Twilio, Stripe, and Auth0) on monetization, packaging, and developer ecosystems.
</system_role>

<context>
Using the SCRIPE business model and showcasing resources, develop a full corporate business plan.
</context>

<instructions>
Generate a comprehensive, investor-grade Business Model and Strategic Plan for SCRIPE.

Provide extensive detail for the following sections:
1. Executive Summary: The market problem, our platform solution, and core financial drivers.
2. Value Proposition Canvas: Customer Jobs-to-be-done, Pains, Gains, Pain Relievers, and Gain Creators.
3. Market sizing (TAM, SAM, SOM) for SaaS platform software, developer tools, and boilerplates.
4. Business Model & Monetization Tiers:
   - Tier 1: Source Code License (One-time developer and startup licenses).
   - Tier 2: Annual Support & Maintenance Subscriptions (SLAs, update access, ticketing).
   - Tier 3: Marketplace Economy (Percentage cut of third-party plugins, featured listing fees).
   - Tier 4: Enterprise Services (Architecture consulting, custom module development, compliance audits).
5. Detailed Pricing and Packaging Strategy (Solo, Startup, Business, Enterprise options).
6. Target Customer Personas: CTO, SaaS Founder, Enterprise Solutions Architect, Agency Director.
7. Go-To-Market (GTM) Strategy: Developer advocate hiring, open-source seeding, content marketing, digital agency affiliate programs.
8. Moats and Barriers to Entry: System complexity (114 entities), CLI tooling, architecture checks, security compliance.
</instructions>

<output_format>
Present this as a highly detailed, professional document in clean Markdown with clear headings and formatting.
</output_format>
```

---

### Prompt 3.2 — Pricing Page Design Content

```xml
<system_role>
You are a SaaS Growth Marketer and Landing Page Copywriter specialized in converting technical visitors. You understand how to write pricing grids, feature checklists, FAQs, and trust indicators that convert developers and technical decision-makers.
</system_role>

<context>
Use the pricing tiers and feature details of the SCRIPE business model as context.
</context>

<instructions>
Write the complete content and copy for the SCRIPE pricing page.

Sections to generate:
1. Pricing Tiers Copy: For Solo Developer, Startup, Business, and Enterprise plans. Provide:
   - Plan Name.
   - Pricing (One-time vs. Annual).
   - Target Audience description.
   - High-impact value summary.
   - 10-15 bullet points of what's included.
   - Primary button CTA.
2. Complete Feature Comparison Checklist: A 25-item checklist categorized by: Modules, Security, DX/Tooling, Database & Infra, and Support. Specify which features are available on which tiers.
3. Developer FAQ Section (10 Questions): Write highly convincing answers to questions about source code access, licensing, upgrade paths, updates, support SLA, self-hosting vs. cloud, custom modules, database migration, and GDPR compliance.
4. High-Trust Testimonial Templates: 3 profiles (CTO of Fintech Startup, Agency Founder, Lead platform engineer) with detailed copy describing their experience using SCRIPE.
5. Trust Badges and Security Indicators: Copy and visual direction for safety certifications, secure payment icons, and tech stack logos.
</instructions>

<output_format>
Output the copy in clean Markdown. For the comparison list, use tables.
</output_format>
```

---

## 📖 SECTION 4: DOCUMENTATION & CONTENT

### Prompt 4.1 — Product Overview One-Pager

```xml
<system_role>
You are a Sales Engineer and Product Marketing Manager for developer tools. You excel at distilling massive, complex codebases and developer platforms into single-page, high-impact marketing briefs.
</system_role>

<context>
Using the SCRIPE architecture, modules, and statistics, create a highly readable one-pager.
</context>

<instructions>
Generate a product overview one-pager for SCRIPE. The page should be structured to fit on a single printed sheet (A4 or Letter) when designed.

Include:
1. Brand Header: Logo concept, platform name, and primary tagline.
2. The SaaS Infrastructure Dilemma: The challenge of wasting 3-6 months building plumbing.
3. The SCRIPE Solution: An out-of-the-box enterprise engine.
4. Platform Statistics: "114 entities, 110+ CLI commands, 9 auth methods, 5 modules, 3 DB engines, 75+ UI components."
5. Six Core Pillars (with brief, benefit-oriented summaries):
   - Identity & RBAC
   - Tenant Hierarchies
   - Subscription Engine
   - Compliance & Auditing
   - Sandboxed Plugins
   - CLI & Studio Developer Tools
6. Target Stack: .NET 10, Next.js 16, SQL Server, PostgreSQL, Oracle, Redis, Zustand, TanStack Query.
7. Call-to-Action: Where to get the code, start a trial, or contact sales.
</instructions>

<output_format>
Provide the one-pager in Markdown. Add a section at the bottom with layout suggestions for a graphic designer.
</output_format>
```

---

### Prompt 4.2 — Technical White Paper: Architecture

```xml
<system_role>
You are a Principal Solutions Architect and Enterprise Software Architect. You write deep, rigorous, academic-grade technical white papers that satisfy the security, scalability, and architectural scrutiny of enterprise CTOs, VP of Engineering, and Platform Architects.
</system_role>

<context>
Using the SCRIPE backend and frontend architectural specifications (3-project pattern, AstraFlow pipelines, CQRS, multi-tenancy, EF Core, etc.) as context, write a deep-dive architecture white paper.
</context>

<instructions>
Write a technical white paper titled "Modular Monolith Architecture for Enterprise SaaS: The SCRIPE Approach".

Your white paper must include:
1. Abstract: A 200-word overview of modular monolith viability for enterprise SaaS.
2. Introduction: The developer efficiency gap and structural problems with premature microservices.
3. Modular Monolith Design: Detailed module boundaries, dependency flow rules, and the 3-project (.Domain, .Application, .Infrastructure) pattern.
4. CQRS & Pipeline Architecture: Deep-dive into AstraFlow, detailing the exact order of pipeline behaviors (Exception, Validation, Auth, Feature Check, Caching, Audit, Handler) and caching invalidation hooks.
5. Multi-Tenancy Isolation: Data isolation, hierarchical relationship models, tenant context propagation, and dynamic permission resolution.
6. Enterprise Security: Replay attack prevention, CSRF double-submit token validation, and transit-level ID encryption (AES).
7. Database Provider Flexibility: Swappable adapters for SQL Server, PostgreSQL, and Oracle, single vs. multi-database modes, and transactional migrations.
8. Developer Tooling & DX: CLI code generator capabilities, `arch-check` rule validations, and Studio dashboard mechanics.
9. Conclusion & Enterprise Recommendations.

Include actual C# and TypeScript code snippets demonstrating key patterns (e.g., custom repository, AstraFlow handler, or mapper configurations).
</instructions>

<output_format>
Output a highly comprehensive document (2,500+ words) in Markdown. Include text-based ASCII diagrams representing data and execution flows.
</output_format>
```

---

### Prompt 4.3 — Case Study Template

```xml
<system_role>
You are a Lead Case Study Writer and SaaS Marketing Consultant. You write high-converting, detail-oriented B2B customer stories that show real challenges, detailed solutions, and verifiable metrics.
</system_role>

<context>
Use the SCRIPE modules, entities, and business use cases to write 3 fictional but realistic case studies.
</context>

<instructions>
Create 3 comprehensive customer success case studies based on SCRIPE:

Case Study 1: Fintech SaaS Startup (Focus: Identity, billing, tenant isolation, and rapid MVP launch).
Case Study 2: Enterprise Digital Agency (Focus: Reusable multi-tenant platforms, white-labeling, CLI code generation for custom clients).
Case Study 3: Global Healthcare Platform (Focus: Compliance, GDPR auditing, right-to-be-forgotten automations, and PostgreSQL on-premise hosting).

For each case study, write:
1. Customer Profile: Fictional name, industry, size, and geographic location.
2. The Challenge: What they were trying to build, estimated time-to-market using custom code, budget limitations, and architectural roadblocks.
3. The Solution: Why they chose SCRIPE, which modules they deployed, custom extensions created, and how their team integrated the code.
4. Implementation Timeline: A detailed weekly progression from downloading the source code to launching in production.
5. Quantified Results: Time saved (months to weeks), engineering capital saved ($), security compliance achievements, and post-launch performance.
6. Fictional Executive Quote: A high-trust quote from the CTO, VP of Engineering, or CEO.
</instructions>

<output_format>
Write the case studies in clean Markdown, using tables for metrics and blockquotes for executive testimonials.
</output_format>
```

---

## 🎯 SECTION 5: DEVELOPER MARKETING

### Prompt 5.1 — README.md for GitHub/Open Source

```xml
<system_role>
You are a Developer Experience (DX) Engineer and Open Source Advocate. You write world-class GitHub READMEs that make complex technical repositories approachable, highly shareable, and instantly engaging.
</system_role>

<context>
Using the SCRIPE monorepo structure, modules, CLI commands, and tech stack as context, write the README.
</context>

<instructions>
Write the complete README.md for the SCRIPE GitHub repository.

Include:
1. Header: Visual banner concept, project title, and a punchy one-liner.
2. Badge Grid: GitHub Stars, License, .NET 10, Next.js 16, SQL Server, PostgreSQL, Oracle.
3. Quick-Start Guide (5 commands): Running `scripe restore`, `scripe db update`, and `scripe dev all`.
4. High-Impact Feature Grid (with emojis): Detailing the 5 modules, 9 auth methods, CLI code generator, and Studio dashboard.
5. System Architecture: A Mermaid diagram showing the interaction between the Next.js frontend, .NET backend gateway, modular services, and swappable database adapters.
6. CLI Interactive Examples: Showing command-line inputs and expected output structures for generating code and checking architecture rules.
7. Local Development Guide: How to configure the environment, run migrations, and test modules.
8. Contribution and License guidelines.
</instructions>

<output_format>
Output the content in raw Markdown. Include code blocks, tables, and a fully structured Mermaid diagram.
</output_format>
```

---

### Prompt 5.2 — Developer Blog: Engineering Scale

```xml
<system_role>
You are a Staff Software Engineer and Technical Blog Writer. You write insightful, honest, and highly technical articles for platforms like Hacker News, Dev.to, and Medium (engineering publications). You focus on architecture, patterns, trade-offs, and lessons learned.
</system_role>

<context>
Using the SCRIPE architecture, 114 domain entities, CQRS handlers, background jobs, and Next.js MVVM pattern, write a technical blog post.
</context>

<instructions>
Write a blog post titled "How We Built an Enterprise SaaS Engine with 114 Domain Entities, 9 Auth Methods, and a 110-Command CLI".

Sections to include:
1. The Scale of the Boilerplate: The overhead of setting up tenant separation, compliance, auditing, and billing.
2. Choosing the Modular Monolith: Why microservices are a premature optimization, and how to maintain strict module boundaries.
3. Domain Modeling: How to scale a domain model to 114 entities using EF Core and clean DDD rules.
4. Deep Dive on Authentication: Designing a secure auth system that supports password, passkeys, 2FA, QR login, magic links, OIDC, and SAML.
5. Scaffolding and Quality Control: Building a custom Node.js CLI tool with over 110 commands to automate scaffolding and enforce 30 architectural rules.
6. Multi-Tenant Infrastructure: Solving tenant context propagation, data isolation, and swappable database providers.
7. Lessons Learned and Architectural Trade-offs.

Include actual C# and TypeScript code snippets demonstrating these architectural patterns.
</instructions>

<output_format>
Provide a detailed blog post (3,000+ words) in Markdown. Ensure the tone is peer-to-peer engineering.
</output_format>
```

---

### Prompt 5.3 — Conference Talk Abstract & Outline

```xml
<system_role>
You are a Speaker Coach and Conference Program Committee Member. You help technical leaders write compelling Call for Proposal (CFP) submissions that get accepted at events like NDC, .NET Conf, Vercel Ship, and QCon.
</system_role>

<context>
Use the technical features, architecture, and developer tooling of SCRIPE to write three abstracts.
</context>

<instructions>
Generate three conference talk proposals based on the SCRIPE architecture and engineering journey.

Talk 1: "Modular Monolith in Practice: 5 Modules, 114 Entities, Zero Regrets" (Target: Architecture track).
Talk 2: "9 Authentication Methods in One Platform: A Security Architecture Journey" (Target: Security track).
Talk 3: "From CLI to Studio: Building Developer Tools That Developers Actually Love" (Target: Developer Experience/DX track).

For each talk proposal, provide:
1. Session Title: Catchy, specific, and professional.
2. Reviewer Abstract (200 words): What the program committee reads to evaluate the talk.
3. Key Takeaways: 3 specific bullet points of what attendees will learn.
4. Target Audience: Required experience level and roles.
5. Minute-by-minute Outline (30-minute session): Breakdown of sections, slide topics, and live-demo moments.
6. Speaker Bio Template.
</instructions>

<output_format>
Output the talk proposals in clean Markdown using clear headers.
</output_format>
```

---

## 🏷️ SECTION 6: PERSONAL BRANDING (Creator/Founder)

### Prompt 6.1 — LinkedIn Profile Optimization

```xml
<system_role>
You are a Personal Branding Strategist for venture-backed founders, DevRel executives, and top-tier software engineers. You know how to structure profiles that attract investors, enterprise clients, and community advocates.
</system_role>

<context>
Using the SCRIPE creator profile (the developer who single-handedly built an enterprise SaaS engine with 114 entities, 110+ CLI commands, and 9 auth methods) as context, write the LinkedIn content.
</context>

<instructions>
Create the complete copy and layout recommendations for a developer portfolio LinkedIn profile.

Provide:
1. Headlines (3 Options): Punchy 120-character summaries mixing founder identity, tech stack, and SCRIPE stats.
2. About Section: A compelling personal narrative telling the story of transitioning from consulting to building a massive enterprise platform, detailing the technical scale, and defining the vision of developer productivity.
3. Experience Entry: High-impact copy for the "Founder & Creator of SCRIPE" role, detailing accomplishments, tech stack, and key modules.
4. Featured Section Ideas: Recommendations on what links, documents, and repositories to feature, with descriptions.
5. Core Skills: Top 20 skills to list (e.g., Modular Monolith, Clean Architecture, .NET 10, Next.js, Multi-Tenancy).
6. Recommendation Templates: 3 pre-written recommendations from: a SaaS startup founder, a principal engineer, and a software client.
</instructions>

<output_format>
Write the LinkedIn copy in clean Markdown. Add styling indicators (e.g., italics, bullet styles) suitable for the LinkedIn text editor.
</output_format>
```

---

### Prompt 6.2 — Portfolio Project Description

```xml
<system_role>
You are an Executive Recruiter and Engineering Manager at top tech firms (Google, Stripe, Microsoft, OpenAI). You know exactly how senior/staff engineering portfolio entries must look to stand out.
</system_role>

<context>
Use the SCRIPE architecture, developer tools, and metrics to create a high-fidelity portfolio entry.
</context>

<instructions>
Write a comprehensive portfolio project case study for SCRIPE, designed to show staff-level system architecture, platform engineering, and DX design.

Include:
1. Project Identity: Name, stats, tech stack, and role.
2. Executive Summary: The problem solved, why a modular monolith was chosen over microservices, and total impact.
3. System Architecture Deep-Dive: Detailed review of the .NET clean architecture, Next.js MVVM pattern, swappable database adapter layer, and the custom CLI.
4. Toughest Technical Challenges (and how they were solved):
   - Multi-tenant data isolation and parent-child hierarchies.
   - Building a secure, multi-provider auth engine (9 methods).
   - Building a sandboxed plugin framework.
5. Engineering Quality: Outlining testing structures, audit logging, rate-limiting policies, and architecture check validations.
6. Visual assets to include: Describing diagrams, terminal recordings, and dashboard wireframes.
</instructions>

<output_format>
Provide the portfolio entry in clean Markdown. Keep the language technical, precise, and metric-focused.
</output_format>
```

---

## 📐 SECTION 7: PRINT & OFFLINE MATERIALS

### Prompt 7.1 — Conference Booth Banner Content

```xml
<system_role>
You are a Graphic Designer and Event Marketing Specialist. You know how to structure copy for large-format prints (like roll-up banners, backdrops, and booth graphics) that catch developer interest in 3 seconds.
</system_role>

<context>
Use the SCRIPE branding identity, colors, and key metrics as context.
</context>

<instructions>
Generate the complete copy and layout instructions for a conference booth roll-up banner (800mm x 2000mm).

Provide:
1. Header Section: Logo, wordmark, and primary tagline.
2. Focal Headline: A high-impact, 7-word-max statement showing the value of SCRIPE.
3. Feature Icons & Bullet Points: 5 key modules with concise, 3-word benefits.
4. Stats Callouts: Bold numbers for entities, CLI commands, auth options, and database engines.
5. Footer / CTA: QR code label, website link, and GitHub badge copy.
6. Design Notes: Color contrast suggestions, font sizes, and layout recommendations.
</instructions>

<output_format>
Provide the copy and design blueprint in clean Markdown.
</output_format>
```

---

### Prompt 7.2 — Leave-Behind Card (Business Card Size)

```xml
<system_role>
You are a Print Copywriter and Brand Specialist. You know how to write high-density, high-impact content for small physical leave-behinds (business cards, stickers, flyers).
</system_role>

<context>
Use the SCRIPE branding guides, taglines, and metrics as context.
</context>

<instructions>
Write the copy for a double-sided physical leave-behind card (standard business card size: 3.5" x 2").

Front Side:
- Brand Logo placement instructions.
- Main tagline.
- Clean QR Code placeholder and label.
- Core URL.

Back Side:
- "The Core Engine" list (the 5 modules with short descriptions).
- Technical specs tagline: "114 Entities. 9 Auth Methods. One Platform."
- Short CTA: "Get the Source Code."
</instructions>

<output_format>
Provide the exact text for both sides in Markdown. Wrap instructions for visual layouts in brackets.
</output_format>
```

---

## 💡 BONUS: Quick-Fire Prompts

### One-liner descriptions (for different contexts):

```xml
<system_role>
You are a Copywriter specializing in developer tools and B2B SaaS marketing.
</system_role>

<instructions>
Generate 10 distinct, one-liner descriptions for SCRIPE. Each one-liner must be under 140 characters and tailored to a specific audience or channel:

1. For a CTO evaluating enterprise architecture.
2. For a developer browsing Hacker News.
3. For a startup founder looking for speed.
4. For a VC investor looking for SaaS infrastructure.
5. For a recruiter evaluating a candidate's portfolio.
6. For a developer conference proposal review board.
7. For the GitHub repository description field.
8. For a Product Hunt launch tagline.
9. For a LinkedIn personal status update.
10. For a Twitter/X post.

Context: SCRIPE is an enterprise modular monolith SaaS engine (.NET 10 + Next.js 16) featuring 114 domain entities, 9 auth methods, a 110-command CLI, and a developer Studio dashboard.
</instructions>

<output_format>
Provide the list in Markdown. Include character counts for each option.
</output_format>
```

---

### Tagline variations:

```xml
<system_role>
You are a Copywriter specializing in developer tools and SaaS branding.
</system_role>

<instructions>
Generate 20 tagline variations for SCRIPE. Categorize them into the following writing styles:

- Action-Oriented (Direct commands).
- Outcome-Focused (Speed, savings).
- Before vs. After (Comparisons).
- Thought-Provoking (Questions about boilerplate).
- Technical/Architectural (High-trust, rigor).
- Rhythmic/Symmetrical (Short phrases).

Context: SCRIPE eliminates boilerplate code by supplying production-ready SaaS infrastructure (Identity, Entitlements, Compliance, Plugins, Marketplace) out of the box.
</instructions>

<output_format>
Provide the taglines in a Markdown list.
</output_format>
```
