// scripe-auth-engine.jsx — the "alive" layer: validation, a mock backend, and the
// auth flow state machine. In-memory + resettable so the design can be TESTED.
// Mirrors the real app's error semantics (TwoFactorRequired, WorkspaceSelectionRequired,
// generic enumeration-safe errors).
//
// KEY MODEL (matches the real platform):
//  • USERNAME is GLOBALLY unique  → resolves to exactly one account → DIRECT login.
//  • EMAIL is unique PER TENANT   → may belong to several workspaces.
//      – Platform login (login.scripe.app): email with >1 workspace → WORKSPACE PICKER;
//        email with exactly 1 → direct; 0 → generic error.
//      – Tenant login (acme.scripe.app): email is resolved WITHIN that tenant only →
//        always direct (no picker; you're already in a workspace).

// ─────────────────────────────────────────────────────────────────────────
// Validators (mirror core/common/validation.ts behavior, generic + safe)
// ─────────────────────────────────────────────────────────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_.-]{3,}$/;
const SUBDOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;
const RESERVED_SUBS = ['www', 'app', 'admin', 'api', 'mail', 'root', 'support', 'scripe', 'login'];
const TAKEN_SUBS = ['acme', 'demo', 'test', 'globex'];

const isEmail = (v) => EMAIL_RE.test((v || '').trim());

const V = {
  required: (v) => (v == null || String(v).trim() === '' ? 'This field is required.' : ''),
  email: (v) => (!v ? '' : EMAIL_RE.test(v.trim()) ? '' : 'Enter a valid email address.'),
  emailOrUsername: (v) =>
    !v ? '' : EMAIL_RE.test(v.trim()) || USERNAME_RE.test(v.trim()) ? '' : 'Enter a valid email or username.',
  name: (v) => (!v ? '' : v.trim().length >= 2 ? '' : 'Must be at least 2 characters.'),
  match: (v, other) => (v === other ? '' : 'Passwords do not match.'),
  passwordStrength: (v, min = 12) => {
    if (!v) return { score: 0, label: '', error: '' };
    let score = 0;
    if (v.length >= min) score++;
    if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++;
    if (/\d/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    const COMMON = ['password', '12345678', 'qwerty', 'letmein', 'password123'];
    const breached = COMMON.includes(v.toLowerCase());
    const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];
    let error = '';
    if (v.length < min) error = `Use at least ${min} characters.`;
    else if (breached) error = 'This password is too common. Choose another.';
    return { score: breached ? 1 : score, label: labels[breached ? 1 : score], error };
  },
};

const SEED_PASSWORD = 'password';

// ─────────────────────────────────────────────────────────────────────────
// Global accounts keyed by USERNAME (globally unique).
// Each membership ties a username to a tenant; an email can appear in many tenants.
// ─────────────────────────────────────────────────────────────────────────
const USERS = {
  amir:    { name: 'Amir Hassan', email: 'amir@acme.com',   tenantId: 't_acme',   tenantName: 'Acme Corp' },
  dana:    { name: 'Dana Reed',   email: 'dana@globex.com', tenantId: 't_globex', tenantName: 'Globex',   totp: '123456', backup: ['ABCD-1234', 'EFGH-5678'] },
  pat:     { name: 'Pat Lee',     email: 'pat@acme.com',    tenantId: 't_acme',   tenantName: 'Acme Corp', locked: true },
  robin:   { name: 'Robin Vey',   email: 'robin@acme.com',  tenantId: 't_acme',   tenantName: 'Acme Corp', mustChange: true },
  // Sam belongs to MULTIPLE workspaces under one shared email → picker on platform login
  sam:     { name: 'Sam Cole',    email: 'sam@example.com', tenantId: 't_acme',   tenantName: 'Acme Corp' },
  sam_gx:  { name: 'Sam Cole',    email: 'sam@example.com', tenantId: 't_globex', tenantName: 'Globex', totp: '123456' },
  sam_in:  { name: 'Sam Cole',    email: 'sam@example.com', tenantId: 't_initech', tenantName: 'Initech', isDisabled: true, disabledReason: 'Suspended' },
};

// Tenant directory (for the workspace picker cards)
const TENANTS = {
  t_acme:    { name: 'Acme Corp', sub: 'acme' },
  t_globex:  { name: 'Globex',    sub: 'globex' },
  t_initech: { name: 'Initech',   sub: 'initech' },
};

// Workspaces for an email = every membership that shares that email.
function workspacesForEmail(email) {
  const e = (email || '').trim().toLowerCase();
  return Object.entries(USERS)
    .filter(([, u]) => u.email.toLowerCase() === e)
    .map(([username, u]) => ({
      username, tenantId: u.tenantId, tenantName: u.tenantName,
      isDisabled: !!u.isDisabled, disabledReason: u.disabledReason, totp: u.totp,
    }));
}

// Resolve a username (global unique) directly.
function userByUsername(username) {
  const u = USERS[(username || '').trim().toLowerCase()];
  return u ? { username: (username || '').trim().toLowerCase(), ...u } : null;
}

// Test-panel hints
const TEST_ACCOUNTS = [
  { id: 'amir', kind: 'username', note: 'Username → direct sign-in (global unique)' },
  { id: 'amir@acme.com', kind: 'email', note: 'Email, 1 workspace → direct' },
  { id: 'sam@example.com', kind: 'email', note: 'Email, 3 workspaces → workspace picker' },
  { id: 'dana', kind: 'username', note: '2FA required (TOTP 123456 · backup ABCD-1234)' },
  { id: 'pat', kind: 'username', note: 'Account locked' },
  { id: 'robin', kind: 'username', note: 'Must change password' },
  { id: 'nope@x.com', kind: 'either', note: 'Unknown → generic error · 5 tries = rate-limited' },
];

// Custom error types (mirror AuthErrors.ts)
class TwoFactorRequiredError extends Error { constructor() { super('2FA required'); this.code = '2fa'; } }
class WorkspaceSelectionRequiredError extends Error {
  constructor(ws, email) { super('Pick a workspace'); this.code = 'workspace'; this.workspaces = ws; this.email = email; }
}
class RateLimitedError extends Error { constructor(s) { super('Rate limited'); this.code = 'rate'; this.seconds = s; } }
class AccountLockedError extends Error { constructor() { super('Locked'); this.code = 'locked'; } }
class TenantStatusError extends Error { constructor(r) { super(r); this.code = 'tenant'; this.reason = r; } }

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const attempts = {};

function resolveAndFinish(u) {
  if (u.locked) throw new AccountLockedError();
  if (u.isDisabled) throw new TenantStatusError(u.disabledReason || 'Unavailable');
  if (u.totp) throw new TwoFactorRequiredError();
  if (u.mustChange) return { user: { name: u.name, username: u.username }, workspace: u.tenantName, mustChangePassword: true };
  return { user: { name: u.name, username: u.username }, workspace: u.tenantName };
}

const mockApi = {
  reset() { for (const k in attempts) delete attempts[k]; },

  // opts.tenantScope = a tenantId string when the page is a tenant subdomain (acme.scripe.org)
  async login(identifier, password, tenantId, opts = {}) {
    await wait(650);
    const id = (identifier || '').trim().toLowerCase();
    attempts[id] = attempts[id] || { n: 0 };
    if (attempts[id].n >= 5) throw new RateLimitedError(60);

    const fail = () => {
      attempts[id].n++;
      if (attempts[id].n >= 5) throw new RateLimitedError(60);
      throw new Error('Incorrect credentials. Please try again.');
    };

    // Wrong password fails generically everywhere.
    if (password !== SEED_PASSWORD) { /* still validate identity below to keep timing uniform */ }

    // ── Tenant-scoped login (acme.scripe.org): resolve WITHIN this tenant only ──
    if (opts.tenantScope) {
      let u = null;
      if (isEmail(id)) {
        const ws = workspacesForEmail(id).filter((w) => w.tenantId === opts.tenantScope);
        if (ws.length) u = userByUsername(ws[0].username);
      } else {
        const cand = userByUsername(id);
        if (cand && cand.tenantId === opts.tenantScope) u = cand;
      }
      if (!u || password !== SEED_PASSWORD) fail();
      attempts[id].n = 0;
      return resolveAndFinish(u);
    }

    // ── Platform login (login.scripe.app) ──
    // A specific workspace was chosen from the picker:
    if (tenantId) {
      const ws = workspacesForEmail(identifier).find((w) => w.tenantId === tenantId)
        || (userByUsername(identifier)?.tenantId === tenantId ? { username: userByUsername(identifier).username } : null);
      if (!ws) throw new Error('Workspace not found.');
      const u = userByUsername(ws.username);
      if (!u || password !== SEED_PASSWORD) fail();
      attempts[id].n = 0;
      return resolveAndFinish(u);
    }

    // USERNAME (global unique) → direct login.
    if (!isEmail(id)) {
      const u = userByUsername(id);
      if (!u || password !== SEED_PASSWORD) fail();
      attempts[id].n = 0;
      return resolveAndFinish(u);
    }

    // EMAIL → discover workspaces.
    const ws = workspacesForEmail(id);
    if (!ws.length || password !== SEED_PASSWORD) fail();
    attempts[id].n = 0;
    if (ws.length > 1) throw new WorkspaceSelectionRequiredError(ws, id);
    return resolveAndFinish(userByUsername(ws[0].username));
  },

  async verify2FA(identifier, code, useBackup) {
    await wait(550);
    // accept the canonical demo code / backup
    const ok = useBackup ? ['ABCD-1234', 'EFGH-5678'].includes((code || '').toUpperCase()) : code === '123456';
    if (!ok) throw new Error(useBackup ? 'Invalid backup code.' : 'Invalid authentication code.');
    return { user: { name: 'Verified User' } };
  },

  async forgotPassword(email) { await wait(700); return { ok: true }; },
  async resetPassword(token, password) { await wait(700); if (token === 'expired') throw new Error('This reset link has expired. Request a new one.'); return { ok: true }; },
  async checkEmailAvailable(email) { await wait(450); return { exists: workspacesForEmail(email).length > 0 }; },
  async checkSubdomain(sub) {
    await wait(450);
    const s = (sub || '').trim().toLowerCase();
    if (!SUBDOMAIN_RE.test(s)) return { ok: false, reason: 'Use 3–30 letters, numbers, or hyphens.' };
    if (RESERVED_SUBS.includes(s)) return { ok: false, reason: 'This name is reserved.' };
    if (TAKEN_SUBS.includes(s)) return { ok: false, reason: 'Already taken — try another.' };
    return { ok: true };
  },
  async validatePromo(code) {
    await wait(400);
    const c = (code || '').trim().toUpperCase();
    if (!c) return { ok: false };
    if (c === 'LAUNCH50') return { ok: true, label: '50% off — applied', percent: 50 };
    if (c === 'EXPIRED') return { ok: false, reason: 'This promo code has expired.' };
    return { ok: false, reason: 'Invalid promo code.' };
  },
  async verifyEmailCode(code) { await wait(500); if (code === '000000') throw new Error('Invalid code.'); return { ok: true }; },

  // ── Alternate sign-in methods (alive sub-flows) ──
  async sendMagic(email) { await wait(700); return { ok: true }; },
  async usePasskey() { await wait(850); return { user: { name: 'Amir Hassan' } }; },
  async sendPhone() { await wait(600); return { ok: true }; },
  async verifyPhone(code) { await wait(500); if (code !== '123456') throw new Error('Invalid code. Try 123456.'); return { user: { name: 'Amir Hassan' } }; },
  async ssoStart(ws) { await wait(750); if (!ws || !ws.trim()) throw new Error('Enter your workspace identifier.'); return { user: { name: 'SSO User', workspace: ws } }; },
  async qrApprove() { await wait(300); return { user: { name: 'Amir Hassan' } }; },

  async provision(onStep) {
    const steps = ['Creating workspace…', 'Seeding defaults…', 'Setting up your admin account…', 'Almost there…'];
    for (let i = 0; i < steps.length; i++) { onStep(steps[i], i, steps.length); await wait(800); }
    return { ok: true };
  },
};

const PLANS = [
  { id: 'free', name: 'Free', tier: 0, tagline: 'Try it out', monthly: 0, annual: 0, trialDays: 0, contactSales: false, features: ['1 workspace', 'Up to 3 users', 'Community support'] },
  { id: 'starter', name: 'Starter', tier: 10, tagline: 'For small teams', monthly: 19, annual: 190, trialDays: 14, contactSales: false, features: ['Up to 25 users', 'Core modules', 'Email support', '14-day trial'] },
  { id: 'pro', name: 'Professional', tier: 30, tagline: 'For growing orgs', monthly: 49, annual: 490, trialDays: 14, contactSales: false, badge: 'Most Popular', features: ['Unlimited users', 'All modules', 'SSO + 2FA', 'Priority support', '14-day trial'] },
  { id: 'ent', name: 'Enterprise', tier: 60, tagline: 'For large / regulated', monthly: null, annual: null, trialDays: 0, contactSales: true, features: ['Everything in Pro', 'SAML / SCIM', 'Data residency', 'Dedicated CSM', 'Custom SLA'] },
];

Object.assign(window, {
  V, isEmail, mockApi, USERS, TENANTS, TEST_ACCOUNTS, PLANS, workspacesForEmail,
  TwoFactorRequiredError, WorkspaceSelectionRequiredError, RateLimitedError, AccountLockedError, TenantStatusError,
});
