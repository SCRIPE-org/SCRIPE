(() => {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const direction = ["a", "b", "c"].includes(params.get("direction"))
    ? params.get("direction")
    : "a";
  const screen = params.get("screen") || "overview";
  const theme = params.get("theme") === "light" ? "light" : "dark";
  const locale = params.get("locale") === "ar" ? "ar" : "en";
  const state = ["loading", "empty", "error"].includes(params.get("state"))
    ? params.get("state")
    : "default";

  const root = document.documentElement;
  root.dataset.direction = direction;
  root.dataset.theme = theme;
  root.lang = locale;
  root.dir = locale === "ar" ? "rtl" : "ltr";

  const logoPath =
    "../../../../../SCRIPE_Visual_Design_Workbench_DropIn_2026-07-18_v2/assets/brand/logo.png";

  const names = {
    a: {
      title: "Operational Ledger",
      thesis: "Compact control with explicit status and ownership",
    },
    b: {
      title: "Command Canvas",
      thesis: "Action and exception queues with contextual inspection",
    },
    c: {
      title: "Structured Atlas",
      thesis: "Stable workspace hierarchy with progressive disclosure",
    },
  };

  const i18n = {
    en: {
      overview: "Operations overview",
      overviewDescription:
        "Monitor venue, academy, and finance operations from one accountable workspace.",
      admins: "Administrators",
      adminsDescription:
        "Manage privileged access, tenant scope, and account status.",
      createTenant: "Create tenant",
      createTenantDescription:
        "Set the commercial and security boundary before activating product capabilities.",
      apiKeys: "API keys",
      apiKeysDescription:
        "Issue scoped machine credentials and retain a clear revocation trail.",
      billing: "Billing operations",
      billingDescription:
        "Track receivables, payments, and risk without merging finance truth into booking.",
      edition: "Edition configuration",
      editionDescription:
        "Compose capability packs, feature gates, and enforceable tenant quotas.",
      addAdmin: "Add administrator",
      export: "Export",
      create: "Create",
      saveContinue: "Save and continue",
      cancel: "Cancel",
      previous: "Previous",
      retry: "Retry",
    },
    ar: {
      overview: "نظرة عامة على العمليات",
      overviewDescription:
        "راقب عمليات المنشآت والأكاديمية والمالية من مساحة عمل موحّدة وواضحة المسؤولية.",
      admins: "المسؤولون",
      adminsDescription: "إدارة صلاحيات الوصول ونطاق المستأجر وحالة الحساب.",
      createTenant: "إنشاء مستأجر",
      createTenantDescription:
        "حدّد الحدود التجارية والأمنية قبل تفعيل إمكانات المنتج.",
      apiKeys: "مفاتيح API",
      apiKeysDescription:
        "إصدار بيانات اعتماد آلية محددة النطاق مع سجل واضح للإلغاء.",
      billing: "عمليات الفوترة",
      billingDescription:
        "تابع المستحقات والمدفوعات والمخاطر مع إبقاء الحقيقة المالية مستقلة عن الحجز.",
      edition: "إعداد الإصدار",
      editionDescription:
        "كوّن حزم الإمكانات وميزات المنتج وحدود الاستخدام القابلة للتنفيذ.",
      addAdmin: "إضافة مسؤول",
      export: "تصدير",
      create: "إنشاء",
      saveContinue: "حفظ ومتابعة",
      cancel: "إلغاء",
      previous: "السابق",
      retry: "إعادة المحاولة",
    },
  };

  const t = i18n[locale];

  const escapeHtml = (value) =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const logo = (small = false) => `
    <span class="logo${small ? " small" : ""}" aria-hidden="true">
      <img src="${logoPath}" alt="" onerror="this.parentElement.textContent='S'" />
    </span>`;

  const navLink = (id, glyph, label, count = "") => `
    <a class="nav-link ${screen === id ? "is-active" : ""}" href="?direction=${direction}&screen=${id}&theme=${theme}&locale=${locale}">
      <span class="nav-glyph" aria-hidden="true">${glyph}</span>
      <span>${label}</span>
      ${count ? `<span class="nav-count">${count}</span>` : ""}
    </a>`;

  const shell = (content, options = {}) => `
    <div class="app-shell">
      <aside class="brand-rail" aria-label="Product areas">
        ${logo()}
        <button class="rail-action is-active" type="button" aria-label="Platform administration">PA</button>
        <button class="rail-action" type="button" aria-label="Venue operations">VE</button>
        <button class="rail-action" type="button" aria-label="Academy operations">AC</button>
        <button class="rail-action" type="button" aria-label="Football intelligence">FI</button>
        <span class="rail-spacer"></span>
        <button class="rail-action" type="button" aria-label="Help">?</button>
        <button class="avatar" type="button" aria-label="Open profile for Lina Hassan">LH</button>
      </aside>
      <header class="topbar">
        <div class="workspace-switcher">
          <span>
            <small>Workspace</small>
            Nile Sports Group
          </span>
          <span aria-hidden="true">⌄</span>
        </div>
        <div class="search" role="search" aria-label="Global search">
          <span aria-hidden="true">⌕</span>
          <span>${locale === "ar" ? "بحث عن أشخاص أو حجوزات أو فواتير" : "Search people, reservations, invoices"}</span>
          <kbd>⌘ K</kbd>
        </div>
        <div class="top-actions">
          <button class="icon-button" type="button" aria-label="Notifications">●</button>
          <button class="icon-button" type="button" aria-label="Open command menu">+</button>
        </div>
      </header>
      <nav class="sidebar" aria-label="Administration navigation">
        <div class="direction-tag">${names[direction].title}</div>
        <section class="nav-section" aria-labelledby="nav-operate">
          <h2 class="nav-label" id="nav-operate">Operate</h2>
          ${navLink("overview", "01", locale === "ar" ? "نظرة عامة" : "Overview")}
          ${navLink("billing", "02", locale === "ar" ? "الفوترة" : "Billing", "18")}
        </section>
        <section class="nav-section" aria-labelledby="nav-govern">
          <h2 class="nav-label" id="nav-govern">Govern</h2>
          ${navLink("admins", "03", locale === "ar" ? "المسؤولون" : "Administrators", "24")}
          ${navLink("tenant", "04", locale === "ar" ? "المستأجرون" : "Tenants", "8")}
          ${navLink("apikey", "05", locale === "ar" ? "مفاتيح API" : "API keys", "6")}
          ${navLink("edition", "06", locale === "ar" ? "الإصدارات" : "Editions", "4")}
        </section>
        <section class="nav-section" aria-labelledby="nav-products">
          <h2 class="nav-label" id="nav-products">Product packs</h2>
          ${navLink("venue", "V", "Venue")}
          ${navLink("academy", "A", "Academy")}
          ${navLink("football", "F", "Football Intelligence")}
        </section>
      </nav>
      <main class="page ${options.inspector ? "has-inspector" : ""}" id="prototype-content">
        ${content}
      </main>
    </div>`;

  const pageHeader = (title, description, actions = "") => `
    <div class="breadcrumb"><span>SCRIPE</span><span aria-hidden="true">/</span><span>Platform administration</span></div>
    <header class="page-header">
      <div>
        <h1>${title}</h1>
        <p>${description}</p>
      </div>
      ${actions ? `<div class="header-actions">${actions}</div>` : ""}
    </header>`;

  const metrics = () => `
    <section class="metric-strip" aria-label="Operational metrics">
      <div class="metric"><span class="metric-label">Today's reservations</span><strong>148</strong><small>+12% from last Saturday</small></div>
      <div class="metric"><span class="metric-label">Active athletes</span><strong>1,284</strong><small>32 new this month</small></div>
      <div class="metric"><span class="metric-label">Open receivables</span><strong>EGP 184k</strong><small class="warning">18 invoices overdue</small></div>
      <div class="metric"><span class="metric-label">Facility utilization</span><strong>76%</strong><small>+4.8 points</small></div>
    </section>`;

  const standardState = () => {
    if (state === "loading") {
      return `<section class="state-panel" aria-busy="true" aria-live="polite">
        <div class="skeleton-stack"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div><span class="muted">Loading current tenant scope…</span></div>
      </section>`;
    }
    if (state === "empty") {
      return `<section class="state-panel">
        <div><span class="state-symbol" aria-hidden="true">0</span><h2>No administrators match this view</h2><p>Clear the filters or add a scoped administrator. No permissions are granted automatically.</p><button class="button primary" type="button">${t.addAdmin}</button></div>
      </section>`;
    }
    if (state === "error") {
      return `<section class="state-panel" role="alert">
        <div><span class="state-symbol" aria-hidden="true">!</span><h2>Administrator data could not be loaded</h2><p>The request failed before any changes were made. Reference: ADM-LOAD-7F21.</p><div class="button-row" style="justify-content:center"><button class="button primary" type="button">${t.retry}</button><button class="button" type="button">View system status</button></div></div>
      </section>`;
    }
    return "";
  };

  const overview = () => {
    const stateView = standardState();
    const body = stateView || `
      ${metrics()}
      <div class="workspace-grid">
        <section class="surface">
          <header class="surface-header"><div><h2>Operational activity</h2><p>Events that changed customer or resource state</p></div><button class="button small" type="button">View audit</button></header>
          <ol class="activity-list">
            <li class="activity-item"><span class="event-code">BK</span><div><strong>Reservation confirmed · Court 2</strong><p>Mariam Adel · Saturday 18:00–19:30 · EGP 1,250 snapshot</p></div><time class="activity-time">4 min</time></li>
            <li class="activity-item"><span class="event-code">AT</span><div><strong>Attendance locked · U14 Swimming</strong><p>Coach Omar · 21 present · 2 corrected before lock</p></div><time class="activity-time">18 min</time></li>
            <li class="activity-item"><span class="event-code">PY</span><div><strong>Payment allocated · INV-2026-01842</strong><p>EGP 6,400 applied · receivable closed</p></div><time class="activity-time">31 min</time></li>
            <li class="activity-item"><span class="event-code">FI</span><div><strong>Position Trial submitted for review</strong><p>Youssef Samir · U16 · evidence set v3</p></div><time class="activity-time">52 min</time></li>
          </ol>
        </section>
        <section class="surface">
          <header class="surface-header"><div><h2>Exceptions requiring action</h2><p>Ordered by operational consequence</p></div><span class="status warning">7 open</span></header>
          <ul class="exception-list">
            <li class="exception-item"><span class="event-code">01</span><div><strong>Reservation conflict</strong><p>Partition A overlaps full hall hold</p></div><span class="status critical">Now</span></li>
            <li class="exception-item"><span class="event-code">02</span><div><strong>Overdue receivables</strong><p>18 invoices · EGP 184,200</p></div><span class="status warning">Today</span></li>
            <li class="exception-item"><span class="event-code">03</span><div><strong>Consent expires soon</strong><p>12 athlete media consents</p></div><span class="status info">7 days</span></li>
          </ul>
        </section>
        <section class="surface">
          <header class="surface-header"><div><h2>Venue utilization</h2><p>Confirmed occupancy for today</p></div><button class="button small" type="button">Open schedule</button></header>
          <div class="occupancy">
            <div class="occupancy-row"><span>Main pitch</span><div class="track"><span style="--value:82%"></span></div><strong>82%</strong></div>
            <div class="occupancy-row"><span>Courts 1–4</span><div class="track"><span style="--value:74%"></span></div><strong>74%</strong></div>
            <div class="occupancy-row"><span>Swimming pool</span><div class="track"><span style="--value:68%"></span></div><strong>68%</strong></div>
            <div class="occupancy-row"><span>Studio rooms</span><div class="track"><span style="--value:51%"></span></div><strong>51%</strong></div>
          </div>
        </section>
        <section class="surface">
          <header class="surface-header"><div><h2>Today's coverage</h2><p>Operational readiness by product pack</p></div></header>
          <ul class="definition-list" style="padding: 4px 14px 12px">
            <li><span>Venue</span><strong class="status positive">Operational</strong></li>
            <li><span>Academy</span><strong class="status positive">Operational</strong></li>
            <li><span>Football Intelligence</span><strong class="status warning">2 reviews due</strong></li>
            <li><span>Finance</span><strong class="status warning">18 overdue</strong></li>
          </ul>
        </section>
      </div>`;

    const content = `<div class="content-column">${pageHeader(
      t.overview,
      t.overviewDescription,
      `<button class="button" type="button">Last 7 days</button><button class="button primary" type="button">Open command menu</button>`,
    )}${body}</div>${
      direction === "b"
        ? `<aside class="inspector" aria-label="Current operational focus"><div class="inspector-head"><span class="status critical">Immediate</span><h2 style="margin-top:10px">Resolve Court 2 conflict</h2><p class="muted">The full hall hold owns the resource hierarchy.</p></div><div class="inspector-body"><ul class="definition-list"><li><span>Occurrence</span><strong>RSV-004182</strong></li><li><span>Starts</span><strong>18:00</strong></li><li><span>Impact</span><strong>14 athletes</strong></li><li><span>Owner</span><strong>Venue desk</strong></li></ul><div class="button-row" style="margin-top:14px"><button class="button primary" type="button">Review options</button></div></div></aside>`
        : ""
    }`;
    return shell(content, { inspector: direction === "b" });
  };

  const adminRows = [
    ["LH", "Lina Hassan", "lina.hassan@scripe.org", "Platform owner", "All tenants", "Active", "2 min ago"],
    ["OA", "Omar Ashraf", "omar.ashraf@nilesports.eg", "Tenant admin", "Nile Academy", "Active", "Today 09:42"],
    ["MN", "Maha Nabil", "maha.nabil@nilesports.eg", "Finance admin", "Nile Sports Group", "Invited", "Never"],
    ["YK", "Youssef Kamal", "y.kamal@stadiumone.eg", "Venue admin", "Stadium One", "Active", "Yesterday"],
    ["SR", "Salma Ragab", "salma.ragab@nilesports.eg", "Support auditor", "Read-only", "Suspended", "12 Jul 2026"],
  ];

  const adminsTable = () => `
    <section class="table-shell">
      <header class="table-header"><div><h2>24 administrators</h2><span class="muted">Across 8 tenant boundaries</span></div><div class="inline-group"><button class="button small" type="button">Columns</button><button class="button small" type="button">Density: compact</button></div></header>
      <div class="table-scroll">
        <table><caption>Platform administrators and their current access status</caption><thead><tr><th scope="col">Administrator</th><th scope="col">Role</th><th scope="col">Scope</th><th scope="col">Status</th><th scope="col">Last activity</th><th scope="col"><span class="visually-hidden">Actions</span></th></tr></thead>
        <tbody>${adminRows
          .map(
            (row) => `<tr><td><div class="person"><span class="avatar">${row[0]}</span><span><b>${row[1]}</b><small>${row[2]}</small></span></div></td><td>${row[3]}</td><td>${row[4]}</td><td><span class="status ${row[5] === "Active" ? "positive" : row[5] === "Invited" ? "info" : "critical"}">${row[5]}</span></td><td class="muted">${row[6]}</td><td><button class="icon-button" type="button" aria-label="Actions for ${escapeHtml(row[1])}">•••</button></td></tr>`,
          )
          .join("")}</tbody></table>
      </div>
      <footer class="table-footer"><span>1–5 of 24</span><div class="button-row"><button class="button small" type="button" disabled>Previous</button><button class="button small" type="button">Next</button></div></footer>
    </section>`;

  const admins = () => {
    const stateView = standardState();
    const body = stateView || `${
      direction === "b"
        ? `<section class="surface" style="margin-bottom:12px"><header class="surface-header"><div><h2>Access review queue</h2><p>Privilege changes requiring a second reviewer</p></div><span class="status warning">3 pending</span></header><ul class="activity-list"><li class="activity-item"><span class="event-code">AR</span><div><strong>Finance administrator request</strong><p>Nile Academy · requested by Ahmed Nour</p></div><button class="button small" type="button">Review</button></li></ul></section>`
        : ""
    }<div class="filter-bar"><div class="field compact"><label for="admin-search">Search administrators</label><input id="admin-search" value="" placeholder="Name or email" /></div><div class="field"><label for="admin-status">Status</label><select id="admin-status"><option>All statuses</option><option>Active</option><option>Invited</option><option>Suspended</option></select></div><div class="field"><label for="admin-scope">Tenant scope</label><select id="admin-scope"><option>All tenant scopes</option><option>Nile Academy</option><option>Stadium One</option></select></div></div>${adminsTable()}`;
    return shell(
      `${pageHeader(t.admins, t.adminsDescription, `<button class="button" type="button">${t.export}</button><button class="button primary" type="button">${t.addAdmin}</button>`)}${body}`,
    );
  };

  const tenant = () => shell(`
    ${pageHeader(t.createTenant, t.createTenantDescription)}
    <section class="wizard-shell">
      <nav class="wizard-steps" aria-label="Tenant creation progress">
        <div class="step is-complete"><span class="step-index">✓</span><span><strong>Organization</strong><small style="display:block">Identity and region</small></span></div>
        <div class="step is-active" aria-current="step"><span class="step-index">2</span><span><strong>Capability packs</strong><small style="display:block">Products to activate</small></span></div>
        <div class="step"><span class="step-index">3</span><span><strong>Administrator</strong><small style="display:block">Initial accountable actor</small></span></div>
        <div class="step"><span class="step-index">4</span><span><strong>Review</strong><small style="display:block">Confirm security boundary</small></span></div>
      </nav>
      <form class="wizard-content">
        <h2>Activate capability packs</h2>
        <p>A tenant can combine products. This does not classify the tenant as a rigid business type.</p>
        <fieldset style="border:0;padding:0;margin:0"><legend class="field-label">Available products</legend><div class="choice-grid">
          <label class="choice is-selected"><input type="checkbox" checked /><span><strong>Venue</strong><small>Facility operations, resources, and operator-assisted booking</small></span></label>
          <label class="choice is-selected"><input type="checkbox" checked /><span><strong>Academy</strong><small>Multi-sport programs, enrollments, groups, and attendance</small></span></label>
          <label class="choice"><input type="checkbox" /><span><strong>Football Intelligence</strong><small>Football-specific evidence, trials, fit, and review</small></span></label>
        </div></fieldset>
        <div class="form-grid" style="margin-top:20px">
          <div class="field"><label for="edition-select">Commercial edition</label><select id="edition-select"><option>Growth · Venue + Academy</option><option>Enterprise · Full product family</option></select><small class="field-hint">Controls default gates and quotas; overrides remain explicit.</small></div>
          <div class="field"><label for="activation-date">Activation date</label><input id="activation-date" type="date" value="2026-08-01" /></div>
          <div class="field full"><label for="activation-note">Internal activation note</label><textarea id="activation-note">Pilot tenant for Cairo venue and academy operations.</textarea></div>
        </div>
        <div class="notice" style="margin-top:18px"><span aria-hidden="true">i</span><span>Tenant isolation, product permissions, and quota enforcement remain server-side. This step does not grant administrator access.</span></div>
        <footer class="wizard-footer"><button class="button" type="button">${t.previous}</button><div class="button-row"><button class="button" type="button">Save draft</button><button class="button primary" type="submit">${t.saveContinue}</button></div></footer>
      </form>
    </section>`);

  const apiKey = () => shell(`
    ${pageHeader(t.apiKeys, t.apiKeysDescription, `<button class="button primary" type="button">Create API key</button>`)}
    <section class="table-shell"><header class="table-header"><div><h2>Machine credentials</h2><span class="muted">6 active · 1 expires soon</span></div></header><div class="table-scroll"><table><caption>Existing API keys</caption><thead><tr><th>Name</th><th>Prefix</th><th>Scope</th><th>Last used</th><th>Status</th></tr></thead><tbody><tr><td><strong>Booking partner sync</strong></td><td><code>scr_live_8JW…</code></td><td>reservations:write</td><td>4 minutes ago</td><td><span class="status positive">Active</span></td></tr><tr><td><strong>Finance export</strong></td><td><code>scr_live_21M…</code></td><td>invoices:read</td><td>Yesterday</td><td><span class="status warning">Expires in 9 days</span></td></tr></tbody></table></div></section>
    <div class="dialog-backdrop">
      <section class="dialog" role="dialog" aria-modal="true" aria-labelledby="key-dialog-title" aria-describedby="key-dialog-description">
        <header class="dialog-header"><div><h2 id="key-dialog-title">Create API key</h2><p id="key-dialog-description">The secret will be displayed once after creation.</p></div><button class="icon-button" type="button" aria-label="Close create API key dialog">×</button></header>
        <div class="dialog-body"><div class="field"><label for="key-name">Key name</label><input id="key-name" value="Venue booking partner" /></div><fieldset style="border:0;padding:0;margin:0"><legend class="field-label">Allowed scopes</legend><div class="scope-list"><label class="scope-option"><input type="checkbox" checked /> reservations:read</label><label class="scope-option"><input type="checkbox" checked /> reservations:write</label><label class="scope-option"><input type="checkbox" /> resources:read</label><label class="scope-option"><input type="checkbox" /> invoices:read</label></div></fieldset><div class="form-grid"><div class="field"><label for="key-tenant">Tenant scope</label><select id="key-tenant"><option>Nile Sports Group</option></select></div><div class="field"><label for="key-expiry">Expires</label><select id="key-expiry"><option>90 days</option><option>30 days</option></select></div></div><div class="notice"><span aria-hidden="true">i</span><span>Keys are tenant-scoped, revocable, and never shown again after creation.</span></div></div>
        <footer class="dialog-footer"><button class="button" type="button">${t.cancel}</button><button class="button primary" type="button">Create key</button></footer>
      </section>
    </div>`);

  const billing = () => {
    const heights = [34, 45, 39, 58, 66, 61, 74, 72, 86, 78, 91, 83];
    return shell(`
      ${pageHeader(t.billing, t.billingDescription, `<button class="button" type="button">July 2026</button><button class="button primary" type="button">Record payment</button>`)}
      ${metrics()}
      <div class="billing-grid">
        <section class="surface"><header class="surface-header"><div><h2>Collected revenue</h2><p>Posted payments only · EGP</p></div><strong>EGP 1.42m</strong></header><div class="chart" role="img" aria-label="Monthly collected revenue increased from January to December">${heights.map((h, i) => `<div class="bar-group"><div class="bar" style="--height:${h}%"></div><span>${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i]}</span></div>`).join("")}</div><div class="chart-legend"><span>■ Collected</span><span>Data through 18 July 2026</span></div></section>
        <section class="surface"><header class="surface-header"><div><h2>Receivable risk</h2><p>Ordered by aging</p></div></header><ul class="exception-list"><li class="exception-item"><span class="event-code">60+</span><div><strong>EGP 42,800</strong><p>4 invoices · 60+ days</p></div><span class="status critical">High</span></li><li class="exception-item"><span class="event-code">30</span><div><strong>EGP 67,200</strong><p>6 invoices · 30–59 days</p></div><span class="status warning">Medium</span></li><li class="exception-item"><span class="event-code">01</span><div><strong>EGP 74,200</strong><p>8 invoices · 1–29 days</p></div><span class="status info">Watch</span></li></ul></section>
      </div>
      <section class="table-shell" style="margin-top:16px"><header class="table-header"><div><h2>Receivables requiring follow-up</h2><span class="muted">Finance remains the source of payment truth</span></div><button class="button small" type="button">Open all invoices</button></header><div class="table-scroll"><table><caption>Overdue receivables requiring follow-up</caption><thead><tr><th>Invoice</th><th>Customer</th><th>Source</th><th>Due</th><th>Outstanding</th><th>Status</th></tr></thead><tbody><tr><td><strong>INV-2026-01842</strong></td><td>Cairo Juniors Club</td><td>Block booking</td><td>8 Jul 2026</td><td>EGP 28,600</td><td><span class="status critical">10 days overdue</span></td></tr><tr><td><strong>INV-2026-01901</strong></td><td>Hassan Family</td><td>Academy enrollment</td><td>14 Jul 2026</td><td>EGP 6,400</td><td><span class="status warning">4 days overdue</span></td></tr></tbody></table></div></section>`);
  };

  const edition = () => shell(`
    ${pageHeader(t.edition, t.editionDescription, `<button class="button" type="button">Discard</button><button class="button primary" type="button">Publish version</button>`)}
    <div class="config-layout">
      <nav class="config-nav" aria-label="Edition configuration sections"><a class="is-active" href="#capabilities">Capabilities <span>12</span></a><a href="#quotas">Quotas <span>8</span></a><a href="#permissions">Permission sets <span>6</span></a><a href="#localization">Markets <span>2</span></a><a href="#history">Version history <span>14</span></a></nav>
      <div class="config-stack">
        <div class="detail-tabs" role="tablist" aria-label="Edition detail views"><button class="detail-tab" role="tab" aria-selected="true" type="button">Configuration</button><button class="detail-tab" role="tab" aria-selected="false" type="button">Assigned tenants</button><button class="detail-tab" role="tab" aria-selected="false" type="button">Change history</button></div>
        <details class="config-section" open><summary class="config-header"><div><h2>Publishing controls</h2><p>Lifecycle actions remain explicit and auditable</p></div><span class="status warning">Draft</span></summary><div class="config-body"><div class="notice" style="border-inline-start-color:var(--critical);background:var(--critical-soft);color:var(--critical)"><span>Archiving prevents new tenant assignment but preserves version history.</span><button class="button danger small" type="button" style="margin-inline-start:auto">Archive edition</button></div></div></details>
        <section class="config-section" id="capabilities"><header class="config-header"><div><h2>Growth edition · capability packs</h2><p>Version 7 draft · last published 12 July 2026</p></div><span class="status warning">Draft changes</span></header><div class="config-body"><div class="switch-row"><span><strong>Venue</strong><small>Facility operations and resource scheduling</small></span><button class="switch on" type="button" role="switch" aria-checked="true" aria-label="Venue enabled"></button></div><div class="switch-row"><span><strong>Academy</strong><small>Programs, enrollments, training groups, and attendance</small></span><button class="switch on" type="button" role="switch" aria-checked="true" aria-label="Academy enabled"></button></div><div class="switch-row"><span><strong>Football Intelligence</strong><small>Specialized football evidence and review pack</small></span><button class="switch" type="button" role="switch" aria-checked="false" aria-label="Football Intelligence disabled"></button></div></div></section>
        <section class="config-section" id="quotas"><header class="config-header"><div><h2>Enforced quotas</h2><p>Server-side limits with explicit tenant override policy</p></div></header><div class="config-body"><div class="quota-row"><span><strong>Active bookable resources</strong><small>Venue resource capacity</small></span><input class="input-like" aria-label="Active bookable resources quota" value="50" /><span class="status positive">Enforced</span></div><div class="quota-row"><span><strong>Active athletes</strong><small>Across all academy programs</small></span><input class="input-like" aria-label="Active athletes quota" value="2,500" /><span class="status positive">Enforced</span></div><div class="quota-row"><span><strong>Administrators</strong><small>Privileged tenant actors</small></span><input class="input-like" aria-label="Administrators quota" value="25" /><span class="status positive">Enforced</span></div><div class="quota-row"><span><strong>Monthly API operations</strong><small>Machine connection allowance</small></span><input class="input-like" aria-label="Monthly API operations quota" value="100,000" /><span class="status info">Metered</span></div></div></section>
      </div>
    </div>`);

  const login = () => `
    <main class="login-page" id="prototype-content">
      <section class="login-story" aria-labelledby="login-story-title">
        <div>${`<div class="login-brand">${logo()}<span>SCRIPE</span></div>`}<div class="login-copy"><div class="direction-tag" style="margin-inline:0">${names[direction].title}</div><h1 id="login-story-title">Operate sport with one accountable system.</h1><p>${names[direction].thesis}. Venue, academy, and football workflows stay connected without collapsing their domain boundaries.</p></div></div>
        <ul class="proof-list"><li><span class="event-code">V</span><span><strong>Venue</strong>Resources, availability, and booking integrity</span><span class="status positive">Ready</span></li><li><span class="event-code">A</span><span><strong>Academy</strong>Programs, groups, sessions, and attendance</span><span class="status positive">Ready</span></li><li><span class="event-code">F</span><span><strong>Football Intelligence</strong>Evidence, trials, fit, and human review</span><span class="status info">Pack</span></li></ul>
      </section>
      <section class="login-form-area" aria-label="Sign in">
        <form class="login-card"><h2>Welcome back</h2><p>Sign in to your assigned SCRIPE workspace.</p><div class="field"><label for="login-email">Work email</label><input id="login-email" type="email" autocomplete="username" value="lina.hassan@scripe.org" /></div><div class="field"><label for="login-password">Password</label><input id="login-password" type="password" autocomplete="current-password" value="prototype-password" /></div><div class="login-meta"><label><input type="checkbox" /> Keep me signed in</label><a href="#">Forgot password?</a></div><button class="button primary" type="submit">Sign in securely</button><p class="security-note">Protected by tenant-scoped authorization, session controls, and device audit. Contact your administrator if your workspace is not listed.</p></form>
      </section>
    </main>`;

  const renderers = { login, overview, admins, tenant, apikey: apiKey, billing, edition };
  const render = renderers[screen] || overview;
  document.getElementById("prototype-root").innerHTML = render();

  document.querySelectorAll("form").forEach((form) => {
    form.addEventListener("submit", (event) => event.preventDefault());
  });
})();
