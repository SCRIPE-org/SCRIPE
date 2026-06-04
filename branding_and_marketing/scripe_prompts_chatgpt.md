# SCRIPE — Ultimate Prompt Library for ChatGPT

> **Every prompt you need to generate world-class branding, documentation, presentations, and marketing materials for SCRIPE using ChatGPT.**
> For best results: Attach the referenced `.md` files directly to the ChatGPT conversation or upload them to a Custom GPT.

---

## 📋 How to Use with ChatGPT
1. Open **ChatGPT** (GPT-4o or GPT-4 is highly recommended).
2. Click the paperclip icon and attach the following files to your conversation:
   - `scripe_developer_story.md`
   - `scripe_user_stories.md`
   - `scripe_business_model.md`
   - `scripe_showcases.md`
   - `scripe_branding.md`
3. Copy one of the prompts below and paste it.
4. ChatGPT will use the attached context files to generate highly specific, ready-to-use materials.

---

## 🎨 SECTION 1: BRANDING & VISUAL IDENTITY

### Prompt 1.1 — Complete Brand Identity Guide (PDF-Ready)

```
[ROLE]
Act as an Executive Brand Strategist and Lead Visual Designer specializing in enterprise-grade B2B SaaS and developer tools.

[CONTEXT]
We are preparing a Brand Identity Guide for SCRIPE, an enterprise modular monolith SaaS infrastructure platform built with .NET 10 and Next.js 16. Use the attached files (scripe_branding.md, scripe_developer_story.md, scripe_business_model.md, scripe_user_stories.md, scripe_showcases.md) for full context.

[TASK]
Create a comprehensive, investor-ready Brand Identity Guide that details our positioning, tone, and visual guidelines.

[CONSTRAINTS & GUIDELINES]
- Do not use placeholders or generic text; write high-quality copy that is ready for publishing.
- Incorporate specific tech facts from the developer story (e.g., 114 domain entities, 5 modules).
- Provide detailed color specs based on our brand guide.

[OUTPUT STRUCTURE]
Generate the following sections:

1. BRAND STORY & POSITIONING
   - Origin: Why SCRIPE was built (eliminating 3-6 months of SaaS plumbing boilerplate).
   - Core Vision: "Enterprise infrastructure should be accessible, not exclusive."
   - Core Values: Technical Rigor, Developer-First, Enterprise Quality, Transparency.

2. BRAND PERSONALITY
   - Archetype: The Architect (the stable, underlying framework for builders).
   - Tone: Confident, technical, clear, and elegant.
   - Do's and Don'ts of brand communication.
   - Core taglines and sample marketing copy.

3. VISUAL IDENTITY SYSTEM
   - Logo concept: SCRIPE wordmark with custom circuit-node styling.
   - Color Palette Specs:
     * Primary: Deep Navy/Indigo (#1a1a2e)
     * Accent: Electric Purple (#6c5ce7)
     * Secondary: Cyan (#00b4d8)
     * Success: Emerald (#00b894)
     * Warning: Amber (#fdcb6e)
     * Dark Background: #0a0a14
     * Light Background: #f8f9fa
   - Typography: Inter (Headings), JetBrains Mono (Code/Metrics), Source Sans Pro (Body).
   - Iconography guidelines using Lucide Icons styling (2px stroke, 24px grid).

4. BRAND APPLICATIONS
   - Templates for email signatures and business cards.
   - Visual mockups for social media headers (LinkedIn, X, GitHub).
   - Pitch deck slide templates (Title slide, comparison grid, code block layout).

Format this output in clean, professional markdown with clear headers.
```

---

### Prompt 1.2 — Social Media Content Calendar (30 Days)

```
[ROLE]
Act as a Senior Developer Relations (DevRel) Engineer and Tech Marketer. You know how to build hype among software engineers, architects, and CTOs on Twitter/X and LinkedIn. Avoid cheesy corporate marketing terms; speak like an engineer talking to engineers.

[CONTEXT]
We are launching SCRIPE, a .NET 10 + Next.js 16 modular monolith. Use the attached files for all technical details, CLI commands, and database modes.

[TASK]
Create a complete 30-day social media content calendar for launching SCRIPE.

[OUTPUT FORMAT]
For each of the 30 days, output:
- DAY: [1-30]
- PLATFORM: [LinkedIn, Twitter/X, or Both]
- FORMAT: [e.g., Command Line Showcase, Tech Tip, Thread, Poll, Before/After]
- POST COPY: [Ready-to-post text, including hashtags, formatting, and emojis]
- VISUAL DESCRIPTION: [Detailed description of the graphic, chart, or screenshot to accompany the post]
- CALL TO ACTION: [Action link instruction]

[CONTENT THEMES TO MIX]
- Product Capabilities: Explaining modules (Identity, Entitlements, Compliance, etc.).
- Developer Experience: Scaffolding files with the CLI (new-module, new-feature) and running check commands.
- Architecture Showcases: Modular monolith benefits, CQRS, AstraFlow pipeline behaviors.
- Pain Points: Showing how writing custom auth, multi-tenancy, and compliance from scratch takes months.
- DB Flexibility: Explaining out-of-the-box support for SQL Server, PostgreSQL, and Oracle.
```

---

### Prompt 1.3 — Investor Pitch Deck Content

```
[ROLE]
Act as a SaaS Pitch Deck Specialist and Venture Capital Advisor who has helped developer tooling startups secure millions in funding.

[CONTEXT]
Use the attached SCRIPE documentation to convert technical capabilities (114 entities, 5 modules, CLI tools) into investor-friendly business propositions and market projections.

[TASK]
Create a slide-by-slide copy and design outline for a 15-slide investor pitch deck.

[SLIDE CHECKLIST]
Provide the following details for each slide:
1. Slide Title & Category.
2. Core Message (A single sentence summarizing the slide's business impact).
3. Slide Content (3-4 bullet points detailing facts, numbers, and data).
4. Visual Layout (Detailed design instructions, diagrams, or chart mockups).
5. Presenter Script (The exact words the presenter should speak).

[SLIDE OUTLINE]
- Slide 1: Title & Hook
- Slide 2: The Problem (Boilerplate cost and delays)
- Slide 3: The Solution (SCRIPE)
- Slide 4: Market Size (TAM/SAM/SOM)
- Slide 5: Product Demo (CLI & Studio speed)
- Slide 6: Architecture Moat (Modular Monolith, swappable DBs)
- Slide 7: Enterprise Scaling (Multi-tenancy, GDPR, Auth)
- Slide 8: Business Model & Monetization Tiers
- Slide 9: Traction & Platform Metrics
- Slide 10: Competitive Landscape Matrix
- Slide 11: Go-to-Market Strategy
- Slide 12: Financial Projections (3 Years)
- Slide 13: Team (Core engineering and marketing profiles)
- Slide 14: The Ask (Funding amount and use of funds)
- Slide 15: Call to Action / Closing
```

---

## 📑 SECTION 2: SHOWCASES & PRESENTATIONS

### Prompt 2.1 — Interactive Product Showcase Website (HTML)

```
[ROLE]
Act as an award-winning Frontend Engineer and Interactive UI/UX Designer. You write extremely clean, semantic HTML5 and highly polished vanilla CSS.

[CONTEXT]
Use the attached SCRIPE materials (especially scripe_showcases.md and scripe_branding.md) to gather copy, colors, and layout sections.

[TASK]
Write a single-file, production-ready HTML showcase page for SCRIPE.

[DESIGN SPECIFICATIONS]
- Theme: Premium dark mode (#0a0a14 background) with glassmorphism elements.
- Colors: Smooth gradients blending Electric Purple (#6c5ce7) and Cyan (#00b4d8).
- Typography: Inter (Headings), JetBrains Mono (Terminal/Code blocks/Stats).
- Grid: Responsive flexbox and grid layouts.
- Dependencies: Use Google Fonts and Lucide Icons (via CDN). No other libraries, Tailwind, or Bootstrap.

[REQUIRED HTML SECTIONS]
1. NAVIGATION: Floating glass header with logo and primary links.
2. HERO: Big headline ("Build Enterprise SaaS in Days, Not Months"), subheadline, CTAs, and a background gradient glow.
3. STATS: Floating card grid showing: "114 Domain Entities", "110+ CLI Commands", "9 Auth Methods", "5 Core Modules".
4. THE 5 MODULES: Grid of cards displaying details for Identity, Entitlements, Compliance, Plugins, and Marketplace.
5. CLI TERMINAL: CSS-animated command line executing code generation commands (new-module, new-feature, check).
6. ARCHITECTURE: Visual block diagram showing how Backend (.NET 10), Frontend (Next.js 16), CLI, and Studio connect.
7. AUTH GRID: Grid of the 9 authentication options with descriptions.
8. CTA FOOTER: Styled footer with newsletter capture and links.

[OUTPUT]
Provide the code in one single HTML block with the CSS inside a <style> tag. Make it fully responsive and visually breathtaking.
```

---

### Prompt 2.2 — Feature Comparison Matrix

```
[ROLE]
Act as a Solutions Architect and Technical Product Lead who understands the detailed engineering differences between custom SaaS builds, backend-as-a-service (Firebase/Supabase), and platform engines like SCRIPE.

[CONTEXT]
Use the attached SCRIPE files to extract all modules, billing structures, compliance capabilities, database engines, and security practices.

[TASK]
Create a high-density Feature Comparison Matrix suitable for a website pricing page or investor pitch deck.

[COMPARISON MATRIX COLUMNS]
- Feature / Capability
- SCRIPE Out-of-the-Box
- Build From Scratch (Estimate hours & difficulty)
- Firebase + Custom Integrations (Limitations & lock-in)
- Supabase + Custom Integrations (Limitations & setup)

[COMPARE THESE CATEGORIES]
- Multi-Tenancy (Parent-child isolation, settings inheritance)
- Authentication (9 methods, SAML, WebAuthn, Passkeys)
- RBAC Permissions (Tenant-scoped, dynamic database-driven)
- Subscription Billing (Editions, plans, marketplace commissions)
- Compliance (GDPR audit log, data retention, consent manager)
- Extensibility (Sandboxed plugins, marketplace framework)
- Code Generation (CLI generators, architectural rule audits)
- SWAP Database engines (SQL Server, Oracle, PostgreSQL)
- API Security (CSRF, replay protection, ID encryption)

[OUTPUT]
Provide a detailed Markdown table, followed by a written summary explaining the Total Cost of Ownership (TCO) and Time-To-Market savings.
```

---

### Prompt 2.3 — Video Script: Product Demo (5 Minutes)

```
[ROLE]
Act as a Technical Video Scriptwriter and Screencast Producer. You write fast, high-impact scripts in the style of Fireship, Stripe Developer, or Vercel product launches.

[CONTEXT]
Use the attached SCRIPE files to map out a 5-minute video flow demonstrating the CLI, Studio, and enterprise features.

[TASK]
Write the complete script and visual directions for a 5-minute product overview video.

[SCRIPT FORMAT]
Format the output as a table with these columns:
- TIMESTAMP: [e.g., 0:00 - 0:30]
- VISUAL ACTION: What is on screen (terminal typing, browser transitions, graphics).
- VOICEOVER NARRATION: What the narrator says (keep it punchy, clear, and engineering-focused).
- CAPTIONS/OVERLAYS: On-screen text and code highlights.
- SOUND EFFECTS/AUDIO: Keystroke sounds, background music notes.

[VIDEO OUTLINE]
- Section 1: Hook (0:00-0:30) — Wasting months on SaaS infrastructure.
- Section 2: Platform Architecture (0:30-1:15) — .NET 10, Next.js 16, 5 modules.
- Section 3: CLI Demo (1:15-2:30) — Generating a module and database feature in 60 seconds.
- Section 4: Studio & Architecture Check (2:30-3:30) — Visual controls and `scripe check` validations.
- Section 5: Advanced Features (3:30-4:30) — Multi-tenancy, GDPR, and 9 auth methods.
- Section 6: Closing & Call to Action (4:30-5:00) — How to access the source code.
```

---

## 📑 SECTION 3: BUSINESS MODEL & STRATEGY

### Prompt 3.1 — Comprehensive Business Model Document

```
[ROLE]
Act as a Principal B2B SaaS Business Consultant who has worked on monetization and pricing for top developer platforms like Stripe, Auth0, Twilio, or Vercel.

[CONTEXT]
Use the attached SCRIPE business model and marketing briefs to build a comprehensive, corporate business plan.

[TASK]
Generate a complete B2B Business Model and Go-to-Market Strategy Document for SCRIPE.

[REQUIRED SECTIONS]
1. Executive Summary: Core problem, platform value, and revenue framework.
2. Value Proposition Canvas: Pains, gains, jobs-to-be-done, pain relievers, and gain creators.
3. Market Analysis (TAM/SAM/SOM): Target market calculations for developer boilerplates and enterprise SaaS engines.
4. Business Model & Revenue Streams (Detailed):
   - Source Code Licensing (Solo, Startup, Business, Enterprise pricing models).
   - Annual Support & Updates (SLA tiers, maintenance packaging).
   - Marketplace Commissions (App ecosystem cut, sponsored plugins).
   - Custom Professional Services (Implementation, custom module development).
5. Target Customer Segments: detailed personas for CTOs, Startup Founders, and Dev Agency Directors.
6. Go-To-Market (GTM) Strategy: Developer advocate hiring, open-source strategies, agency partnerships, and direct sales.
7. Moats & Defensive Barriers: Architectural rigor (30-rule check), feature depth (114 entities), and security compliance.
```

---

### Prompt 3.2 — Pricing Page Design Content

```
[ROLE]
Act as a SaaS Copywriter and Growth Optimizer. You know how to structure pricing grids, FAQs, and testimonials that convert developers and managers alike.

[CONTEXT]
Use the SCRIPE business model pricing structure (Solo, Startup, Business, Enterprise) as context.

[TASK]
Write all copy and layout instructions for the SCRIPE pricing page.

[REQUIRED CONTENT BLOCKS]
1. Plan Cards Copy: Generate Plan Name, Price, Target Audience, 10-15 bullet points of included features, and CTA button copy for:
   - SOLO plan.
   - STARTUP plan.
   - BUSINESS plan.
   - ENTERPRISE plan.
2. Detailed Feature Matrix: A list comparing the 4 plans across 25+ specific capabilities (modules, support hours, updates, database providers, CLI features, etc.).
3. Developer FAQ (10 Questions): Clear, conversion-oriented answers to questions about licensing terms, source code modifications, update delivery, SLA support, self-hosting options, database switches, and GDPR compliance.
4. High-Trust Testimonials: Fictional but realistic review templates from a Fintech CTO, an agency director, and a lead engineer.
5. Trust & Security Badges: Visual and text direction for security certifications and secure payment gateways.
```

---

## 📖 SECTION 4: DOCUMENTATION & CONTENT

### Prompt 4.1 — Product Overview One-Pager

```
[ROLE]
Act as a Product Marketing Manager specializing in enterprise software. You excel at turning massive, complex platforms into simple, high-impact one-pagers.

[CONTEXT]
Using the SCRIPE architecture, modules, and platform statistics, generate a high-impact overview.

[TASK]
Generate a product overview one-pager. The document must be structured to fit on a single printed sheet (A4 or Letter).

[REQUIRED SECTIONS]
- Header: Platform Name, logo suggestion, and tagline.
- Problem: The high cost and delay of building enterprise infrastructure from scratch.
- Solution: SCRIPE as the out-of-the-box enterprise engine.
- Platform Stats: 114 domain entities, 110+ CLI commands, 9 auth methods, 5 modules, 3 DB engines.
- 6 Core Capabilities: High-impact summaries for: Identity, Tenancy, Billing, Compliance, Plugins, and DX Tools.
- Tech Stack: .NET 10, Next.js 16, SQL Server, PostgreSQL, Oracle, Redis, Zustand.
- Call to Action.

Format in clean Markdown and add design layout ideas at the bottom.
```

---

### Prompt 4.2 — Technical White Paper: Architecture

```
[ROLE]
Act as a Principal Software Architect and Solutions Engineer. You write academic-grade, highly rigorous technical white papers that can withstand review by enterprise CTOs, VP of Engineering, and Platform Architects.

[CONTEXT]
Use the attached files to explain the modular monolith, DDD, CQRS, AstraFlow pipelines, multi-tenancy, and swappable DB provider design of SCRIPE.

[TASK]
Write a comprehensive technical white paper titled "Modular Monolith Architecture for Enterprise SaaS: The SCRIPE Approach".

[REQUIRED SECTIONS]
1. Abstract: 200-word summary of modular monolith viability for enterprise SaaS.
2. Introduction: Microservice overhead vs. modular monolith benefits.
3. Modular Monolith Design: 3-project structure (.Domain, .Application, .Infrastructure), strict boundaries, and dependency rule checks.
4. CQRS & AstraFlow: Complete breakdown of pipeline behaviors, cache invalidation, and custom handlers.
5. Multi-Tenancy: Context propagation, parent-child hierarchies, and isolation.
6. Enterprise Security: Replay attack prevention, CSRF double-submit token validations, and AES ID encryption.
7. Database Provider Swapping: SQL Server, PostgreSQL, and Oracle support using EF Core configurations.
8. DX Tooling: CLI code generators, Studio panel details, and architecture check validations.

Include actual C# and TypeScript code examples demonstrating key patterns (e.g., custom repository, AstraFlow handler, or mapper configurations).
```

---

### Prompt 4.3 — Case Study Template

```
[ROLE]
Act as a B2B Case Study Copywriter and Technical Storyteller. You write detailed customer success stories showing clear business pains, technical solutions, and quantified results.

[CONTEXT]
Use the SCRIPE module features and business use cases to write three case studies.

[TASK]
Write 3 comprehensive case studies detailing how different companies use SCRIPE to accelerate development.

[CASE STUDY PORTFOLIO]
- Case Study 1: Fintech Startup (Focus: Rapid MVP launch, multi-tenant billing, and strict tenant isolation).
- Case Study 2: Digital Dev Agency (Focus: Reusable platforms, white-labeling, and CLI generators).
- Case Study 3: Global Healthcare platform (Focus: PostgreSQL migration, GDPR compliance, and audit log tracking).

[FOR EACH CASE STUDY, PROVIDE]
1. Customer Profile (Name, industry, size).
2. The Challenge (Boilerplate overhead, security requirements, timeline constraints).
3. The Solution (Deployment of SCRIPE modules, custom modules generated, integrations).
4. Timeline (Weekly milestones from codebase download to release).
5. Results (Months to weeks speedup, development savings in $, security achievements).
6. Executive Quote (CTO or VP of Engineering).
```

---

## 🎯 SECTION 5: DEVELOPER MARKETING

### Prompt 5.1 — README.md for GitHub/Open Source

```
[ROLE]
Act as an Open Source Advocate and Developer Experience (DX) Lead. You know how to make a GitHub repository look professional, engaging, and worthy of thousands of stars.

[CONTEXT]
Use the attached SCRIPE developer story, showcases, and monorepo structure as context.

[TASK]
Create the complete, professional README.md file for the SCRIPE GitHub repository.

[REQUIRED DETAILS]
1. Header: Platform Name, logo idea, and main value proposition.
2. Badge Matrix: .NET 10, Next.js 16, SQL Server, PostgreSQL, Oracle, License, and Build Status.
3. Quick-Start Command Guide: 5 lines to install dependencies, run migrations, and start the development servers.
4. Feature Grid: Structured grid highlighting the 5 modules, 9 auth methods, CLI code generator, and Studio dashboard.
5. System Architecture: A Mermaid diagram mapping the client, API gateway, modular services, and database providers.
6. CLI Scaffold Demonstrations: Terminal inputs and outputs showing how to create a module and database entity.
7. Local Development instructions.
8. Contribution & License guidelines.
```

---

### Prompt 5.2 — Developer Blog: Engineering Scale

```
[ROLE]
Act as a Principal Platform Engineer and Technical Writer. You write authentic engineering articles that perform well on Hacker News, Dev.to, and Medium's engineering blogs. Avoid marketing language; focus on concrete patterns, decisions, and trade-offs.

[CONTEXT]
Use the SCRIPE architecture, 114 domain entities, CQRS, AstraFlow behaviors, and Next.js MVVM pattern to write the article.

[TASK]
Write a technical blog post titled "How We Built an Enterprise SaaS Engine with 114 Domain Entities, 9 Auth Methods, and a 110-Command CLI".

[BLOG SECTIONS]
1. The SaaS Plumbing overhead (Why we are tired of rebuilding auth, billing, and GDPR).
2. The Case for the Modular Monolith (microservices are a premature optimization; strict modularity is better).
3. Modeling 114 Domain Entities (Clean architecture, domain-driven design, and EF Core configurations).
4. Auth System Design: Designing a single engine supporting passkeys, password, 2FA, SAML, QR login, and magic links.
5. Building the Scaffold CLI: Node.js tooling for custom scaffolding and validating 30 architectural rules.
6. Multi-Tenant isolation and database provider switches (SQL Server, PostgreSQL, Oracle).
7. Engineering Lessons and Architectural Trade-offs.

Include actual C# and TypeScript code examples demonstrating key patterns (e.g., custom repository, AstraFlow handler, or mapper configurations).
```

---

### Prompt 5.3 — Conference Talk Abstract & Outline

```
[ROLE]
Act as a Speaker Coach and Tech Conference Organizer. You help technical leaders write compelling Call for Proposal (CFP) submissions that get accepted at events like NDC, .NET Conf, Vercel Ship, and QCon.

[CONTEXT]
Use the engineering stats, CLI tools, and architecture choices of SCRIPE to write three abstracts.

[TASK]
Generate three technical conference talk submissions based on SCRIPE.

[TALK PROPOSALS]
- Talk 1: "Modular Monolith in Practice: 5 Modules, 114 Entities, Zero Regrets" (Architecture track).
- Talk 2: "9 Authentication Methods in One Platform: A Security Architecture Journey" (Security track).
- Talk 3: "From CLI to Studio: Building Developer Tools That Developers Actually Love" (Developer Experience track).

[FOR EACH TALK, INCLUDE]
1. Catchy Session Title.
2. Abstract (200 words max — for the review board).
3. 3 Key Takeaways (What the attendees will learn).
4. Target Audience (Role, tech stack, and background).
5. Slide-by-slide 30-minute Talk Outline.
6. Speaker Bio Template.
```

---

## 🏷️ SECTION 6: PERSONAL BRANDING (Creator/Founder)

### Prompt 6.1 — LinkedIn Profile Optimization

```
[ROLE]
Act as a Personal Branding Expert and Executive Recruiter for tech founders, CTOs, and platform engineers.

[CONTEXT]
We are optimizing the LinkedIn profile of the developer who built SCRIPE (114 entities, 110+ CLI commands, 9 auth methods, modular monolith). Use the attached files for technical details.

[TASK]
Generate the complete copy and layout recommendations for a developer portfolio LinkedIn profile.

[REQUIRED DETAILS]
1. Headlines (3 Options): 120-character summaries mixing founder status, tech stack, and SCRIPE scale.
2. About Section: A personal narrative showing the journey from consulting/freelancing to building a massive enterprise SaaS engine, technical choices, and platform engineering vision.
3. Experience Entry: High-impact copy for the "Founder & Creator of SCRIPE" role, detailing accomplishments, tech stack, and modules.
4. Featured Section Recommendations: What links, repositories, and decks to feature, with descriptions.
5. Core Skills: Top 20 skills to list.
6. Recommendation Templates: 3 pre-written recommendation templates from colleagues/clients.
```

---

### Prompt 6.2 — Portfolio Project Description

```
[ROLE]
Act as an Engineering Manager at a top tech company (Google, Stripe, Microsoft, OpenAI). You know how to write project descriptions that prove staff-level software engineering and system design capabilities.

[CONTEXT]
Use the attached files to explain the technical complexity, metrics, and architecture choices of building SCRIPE.

[TASK]
Write a detailed portfolio project description for SCRIPE to show staff-level platform engineering.

[REQUIRED SECTIONS]
1. Project Overview: One-liner, metrics, role, and technologies.
2. The Engineering Challenge: Building an enterprise SaaS skeleton with 5 modules, 114 entities, and high-performance requirements.
3. Architecture Deep-Dive: System design, DDD rules, CQRS with AstraFlow, and frontend MVVM structure.
4. Toughest Technical Obstacles (and how they were solved):
   * Hierarchical tenant isolation.
   * Multi-provider swappable database adapter layer.
   * Scaffolding CLI with 30-rule compliance checker.
5. Code Quality: Visual validations, audit logging, and testing.
```

---

## 📐 SECTION 7: PRINT & OFFLINE MATERIALS

### Prompt 7.1 — Conference Booth Banner Content

```
[ROLE]
Act as a Graphic Designer and Event Marketing Specialist. You know how to structure copy for large banners that catch developers' attention in 3 seconds at tech conferences.

[CONTEXT]
Use the SCRIPE brand identity, color schemes, and statistics as context.

[TASK]
Generate all copy and layout blueprint details for a conference booth roll-up banner (800mm x 2000mm).

[REQUIRED DETAILS]
- Header Section: Logo placement and tagline.
- Main Headline: A punchy 7-word headline demonstrating the platform's value.
- Feature Pillars: 5 modules with 3-word benefit descriptions.
- Stats Callout: Bold statistics for entities, CLI commands, auth methods, and database engines.
- Footer Section: QR code label, URL, and GitHub info.
- Design Notes: Layout, visual accents, and color recommendations.
```

---

### Prompt 7.2 — Leave-Behind Card (Business Card Size)

```
[ROLE]
Act as a Print Copywriter and Brand Specialist. You know how to write high-impact copy for business cards, stickers, and other small print media.

[CONTEXT]
Use the SCRIPE taglines, metrics, and branding as context.

[TASK]
Write the copy for a double-sided physical leave-behind card (standard business card size: 3.5" x 2").

[REQUIRED COPY]
- Front Side: Logo, primary tagline, URL, and QR code placement description.
- Back Side: "The Core Engine" list (the 5 modules), specs tagline ("114 Entities. 9 Auth Methods. One Platform."), and CTA ("Get the Source Code").
```

---

## 💡 BONUS: Quick-Fire Prompts

### One-liner descriptions (for different contexts):

```
Act as a Copywriter specializing in developer tools. Using the attached SCRIPE documentation, generate 10 distinct, one-liner descriptions (under 140 characters each) tailored to the following audiences/channels:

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
```

---

### Tagline variations:

```
Act as a Copywriter specializing in developer tools. Generate 20 tagline variations for SCRIPE categorized into the following writing styles:
- Action-Oriented (Direct commands).
- Outcome-Focused (Speed, savings).
- Before vs. After (Comparisons).
- Thought-Provoking (Questions about boilerplate).
- Technical/Architectural (High-trust, rigor).
- Rhythmic/Symmetrical (Short phrases).
```
