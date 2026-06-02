// scripe-signup.jsx — self-service "Create a workspace" wizard.
// Plan → Account → Verify → Workspace → Payment/Trial → Provisioning → Welcome.
// Fully interactive against the mock backend so it can be tested.

function Stepper({ steps, current }) {
  const { tokens } = useScripeTheme();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      {steps.map((s, i) => (
        <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 600, flexShrink: 0,
              background: i < current ? `linear-gradient(135deg, ${SCRIPE_BRAND.purple}, ${SCRIPE_BRAND.blue})` : i === current ? tokens.accentSoft : 'transparent',
              border: `1px solid ${i <= current ? tokens.accentSoftBorder : tokens.divider}`,
              color: i < current ? '#fff' : i === current ? tokens.accentText : tokens.textFaint,
            }}>{i < current ? '✓' : i + 1}</div>
            <span className="sx-mono" style={{ fontSize: 10, letterSpacing: '.12em', textTransform: 'uppercase', color: i === current ? tokens.text : tokens.textFaint }}>{s}</span>
          </div>
          {i < steps.length - 1 && <div style={{ width: 20, height: 1, background: tokens.divider }} />}
        </div>
      ))}
    </div>
  );
}

function PlanCard({ plan, cycle, selected, onSelect }) {
  const { tokens } = useScripeTheme();
  const [hover, setHover] = React.useState(false);
  const price = plan.contactSales ? 'Custom' : cycle === 'annual' ? `$${plan.annual}` : `$${plan.monthly}`;
  const unit = plan.contactSales ? '' : cycle === 'annual' ? '/yr' : '/mo';
  const active = selected || hover;
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{
      position: 'relative', display: 'flex', flexDirection: 'column', gap: 12, padding: 18, borderRadius: 16,
      background: selected ? tokens.chipBgActive : tokens.chipBg,
      border: `1.5px solid ${selected ? tokens.chipBorderActive : active ? tokens.fieldBorderFocus : tokens.chipBorder}`,
      transition: 'all .15s', minWidth: 0,
    }}>
      {plan.badge && <div className="sx-mono" style={{ position: 'absolute', top: -10, insetInlineEnd: 14, fontSize: 9, letterSpacing: '.1em', textTransform: 'uppercase', padding: '3px 8px', borderRadius: 999, background: `linear-gradient(135deg, ${SCRIPE_BRAND.purple}, ${SCRIPE_BRAND.blue})`, color: '#fff' }}>{plan.badge}</div>}
      <div>
        <div style={{ fontSize: 16, fontWeight: 700, color: tokens.text }}>{plan.name}</div>
        <div style={{ fontSize: 12, color: tokens.textMute }}>{plan.tagline}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
        <span style={{ fontSize: 26, fontWeight: 700, color: tokens.text }}>{price}</span>
        <span style={{ fontSize: 12, color: tokens.textFaint }}>{unit}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {plan.features.map((f) => (
          <div key={f} style={{ display: 'flex', gap: 8, fontSize: 12, color: tokens.textMute }}>
            <span style={{ color: tokens.accentText }}>✓</span><span>{f}</span>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onSelect(plan)} style={{
        marginTop: 'auto', padding: '10px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer',
        background: plan.contactSales ? 'transparent' : tokens.primaryBtnBg,
        border: plan.contactSales ? `1px solid ${tokens.chipBorderActive}` : 0,
        color: plan.contactSales ? tokens.text : '#fff',
        boxShadow: plan.contactSales ? 'none' : tokens.primaryBtnShadow,
      }}>{plan.contactSales ? 'Contact sales' : plan.tier === 0 ? 'Start free' : `Choose ${plan.name}`}</button>
    </div>
  );
}

function SignupWizard({ flow }) {
  const { tokens } = useScripeTheme();
  const [step, setStep] = React.useState(0);
  const [cycle, setCycle] = React.useState('annual');
  const [plan, setPlan] = React.useState(null);
  const [acct, setAcct] = React.useState({ name: '', email: '', password: '' });
  const [emailStatus, setEmailStatus] = React.useState(''); // '', 'checking', 'ok', 'exists'
  const [errs, setErrs] = React.useState({});
  const [terms, setTerms] = React.useState(false);
  const [code, setCode] = React.useState('');
  const [org, setOrg] = React.useState({ name: '', sub: '' });
  const [subStatus, setSubStatus] = React.useState({ state: '', reason: '' });
  const [promo, setPromo] = React.useState('');
  const [promoRes, setPromoRes] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState('');
  const [prov, setProv] = React.useState({ label: '', pct: 0 });
  const subTimer = React.useRef(null);

  const STEPS = ['Plan', 'Account', 'Verify', 'Workspace', 'Payment'];

  const choosePlan = (p) => {
    if (p.contactSales) { alert('Enterprise — routing to sales lead form.'); return; }
    setPlan(p); setStep(1);
  };

  const checkEmail = async () => {
    const e = V.required(acct.email) || V.email(acct.email);
    if (e) { setErrs((x) => ({ ...x, email: e })); return; }
    setEmailStatus('checking');
    const r = await mockApi.checkEmailAvailable(acct.email);
    setEmailStatus(r.exists ? 'exists' : 'ok');
  };

  const submitAccount = () => {
    const st = V.passwordStrength(acct.password);
    const e = {};
    e.name = V.required(acct.name) || V.name(acct.name);
    e.email = V.required(acct.email) || V.email(acct.email);
    e.password = V.required(acct.password) || st.error;
    if (!terms) e.terms = 'You must accept the terms.';
    if (emailStatus === 'exists') e.email = 'An account with this email exists. Sign in instead.';
    const clean = Object.fromEntries(Object.entries(e).filter(([, v]) => v));
    setErrs(clean); if (Object.keys(clean).length) return;
    setStep(2);
  };

  const verifyCode = async () => {
    setBusy(true); setErr('');
    try { await mockApi.verifyEmailCode(code); setStep(3); setCode(''); }
    catch (ex) { setErr(ex.message); }
    finally { setBusy(false); }
  };

  const onSub = (v) => {
    setOrg({ ...org, sub: v }); setSubStatus({ state: 'checking', reason: '' });
    clearTimeout(subTimer.current);
    subTimer.current = setTimeout(async () => {
      const r = await mockApi.checkSubdomain(v);
      setSubStatus({ state: r.ok ? 'ok' : 'bad', reason: r.reason || '' });
    }, 500);
  };

  const submitWorkspace = () => {
    const e = {};
    e.orgName = V.required(org.name);
    if (subStatus.state !== 'ok') e.sub = subStatus.reason || 'Choose an available subdomain.';
    const clean = Object.fromEntries(Object.entries(e).filter(([, v]) => v));
    setErrs(clean); if (Object.keys(clean).length) return;
    if (plan.tier === 0) startProvision(); else setStep(4);
  };

  const applyPromo = async () => {
    const r = await mockApi.validatePromo(promo); setPromoRes(r);
  };

  const startProvision = async () => {
    setStep(5); setProv({ label: 'Starting…', pct: 0 });
    await mockApi.provision((label, i, total) => setProv({ label, pct: Math.round(((i + 1) / total) * 100) }));
    setStep(6);
  };

  // Card shell
  const panelWidth = step === 0 ? 'min(880px, 94vw)' : 'min(440px, 94vw)';
  return (
    <div style={{
      width: panelWidth, padding: 32, background: tokens.cardBg, backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
      border: `1px solid ${tokens.cardBorder}`, borderRadius: 20, boxShadow: tokens.cardShadow, transition: 'width .25s',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, gap: 16, flexWrap: 'wrap' }}>
        <ScripeLockup size={24} color={tokens.text} />
        {step < 5 && <Stepper steps={STEPS} current={Math.min(step, 4)} />}
      </div>

      {/* STEP 0 — Plan */}
      {step === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
            <div><h2 style={{ margin: 0, fontSize: 24, fontWeight: 600, color: tokens.text }}>Choose your plan</h2>
              <p style={{ margin: '6px 0 0', fontSize: 14, color: tokens.textMute }}>Start free or pick a plan. Change anytime.</p></div>
            <div style={{ display: 'inline-flex', padding: 4, borderRadius: 999, background: tokens.chipBg, border: `1px solid ${tokens.chipBorder}` }}>
              {['monthly', 'annual'].map((c) => (
                <button key={c} type="button" onClick={() => setCycle(c)} style={{
                  padding: '6px 14px', borderRadius: 999, border: 0, cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                  background: cycle === c ? `linear-gradient(135deg, ${SCRIPE_BRAND.purple}, ${SCRIPE_BRAND.blue})` : 'transparent',
                  color: cycle === c ? '#fff' : tokens.textMute,
                }}>{c === 'monthly' ? 'Monthly' : 'Annual · save 17%'}</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
            {PLANS.map((p) => <PlanCard key={p.id} plan={p} cycle={cycle} selected={plan?.id === p.id} onSelect={choosePlan} />)}
          </div>
          <LinkBtn color={tokens.textMute} onClick={() => flow.go('login')}>← Back to login</LinkBtn>
        </div>
      )}

      {/* STEP 1 — Account */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <CardHead eyebrow={`${plan.name} plan`} title="Create your account" />
          {emailStatus === 'exists' && <Banner kind="info"><span>ℹ</span><span>An account with this email already exists. <LinkBtn color={tokens.text} onClick={() => flow.go('login')}>Sign in →</LinkBtn></span></Banner>}
          <Field label="Full name" value={acct.name} onChange={(v) => { setAcct({ ...acct, name: v }); setErrs((x) => ({ ...x, name: '' })); }} placeholder="Jane Doe" error={errs.name} autoFocus />
          <Field label="Work email" type="email" value={acct.email} onChange={(v) => { setAcct({ ...acct, email: v }); setEmailStatus(''); setErrs((x) => ({ ...x, email: '' })); }} onKeyDown={(e) => e.key === 'Enter' && checkEmail()} placeholder="jane@company.com" dir="ltr" error={errs.email} status={emailStatus === 'checking' ? 'checking' : emailStatus === 'ok' ? 'ok' : undefined} autoComplete="email" />
          <div style={{ marginTop: -8 }}><LinkBtn color={tokens.textFaint} onClick={checkEmail}>Check availability</LinkBtn></div>
          <PasswordField label="Password" value={acct.password} onChange={(v) => { setAcct({ ...acct, password: v }); setErrs((x) => ({ ...x, password: '' })); }} error={errs.password} autoComplete="new-password" showStrength />
          <Checkbox checked={terms} onChange={(v) => { setTerms(v); setErrs((x) => ({ ...x, terms: '' })); }}>I agree to the Terms & Privacy Policy</Checkbox>
          {errs.terms && <span style={{ fontSize: 12, color: '#F87171', marginTop: -8 }}>{errs.terms}</span>}
          <PrimaryButton onClick={submitAccount}>Continue →</PrimaryButton>
          <LinkBtn color={tokens.textMute} onClick={() => setStep(0)}>← Back to plans</LinkBtn>
        </div>
      )}

      {/* STEP 2 — Verify email */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'center' }}>
          <CardHead title="Verify your email" sub={`We sent a 6-digit code to ${acct.email}. (Try 000000 to see an error.)`} />
          {err && <Banner kind="error"><span>⚠</span><span>{err}</span></Banner>}
          <OtpInput value={code} onChange={setCode} onComplete={verifyCode} disabled={busy} />
          <PrimaryButton loading={busy} disabled={code.replace(/\D/g, '').length !== 6} onClick={verifyCode}>Verify email</PrimaryButton>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
            <LinkBtn color={tokens.textMute} onClick={() => alert('Code resent (cooldown applies).')}>Resend code</LinkBtn>
            <LinkBtn color={tokens.textMute} onClick={() => setStep(1)}>← Back</LinkBtn>
          </div>
        </div>
      )}

      {/* STEP 3 — Workspace */}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <CardHead eyebrow="WORKSPACE" title="Name your workspace" />
          <Field label="Organization name" value={org.name} onChange={(v) => { setOrg({ ...org, name: v }); setErrs((x) => ({ ...x, orgName: '' })); }} placeholder="Acme Corporation" error={errs.orgName} autoFocus />
          <div>
            <Field label="Workspace URL" value={org.sub} onChange={onSub} placeholder="acme" dir="ltr" error={errs.sub || (subStatus.state === 'bad' ? subStatus.reason : '')}
              status={subStatus.state === 'checking' ? 'checking' : subStatus.state === 'ok' ? 'ok' : undefined} />
            <div style={{ marginTop: 6, fontSize: 12, color: subStatus.state === 'ok' ? tokens.successDot : tokens.textFaint }} className="sx-mono">
              {org.sub ? `${org.sub}.scripe.app` : 'your-team.scripe.app'} {subStatus.state === 'ok' && '· available'}
            </div>
            <div style={{ marginTop: 6, fontSize: 11, color: tokens.textFaint }}>Try “acme”, “demo”, or “admin” to see taken/reserved handling.</div>
          </div>
          <PrimaryButton onClick={submitWorkspace}>{plan.tier === 0 ? 'Create workspace →' : 'Continue to payment →'}</PrimaryButton>
          <LinkBtn color={tokens.textMute} onClick={() => setStep(2)}>← Back</LinkBtn>
        </div>
      )}

      {/* STEP 4 — Payment / Trial */}
      {step === 4 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <CardHead eyebrow="PAYMENT" title={`Start your ${plan.trialDays}-day trial`} sub={`${plan.name} · billed ${cycle}. You won't be charged until the trial ends.`} />
          <div style={{ padding: 16, borderRadius: 14, background: tokens.chipBg, border: `1px solid ${tokens.chipBorder}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: tokens.text }}>
              <span>{plan.name} ({cycle})</span>
              <span style={{ fontWeight: 600 }}>${cycle === 'annual' ? plan.annual : plan.monthly}{cycle === 'annual' ? '/yr' : '/mo'}</span>
            </div>
            {promoRes?.ok && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: tokens.successDot }}><span>{promoRes.label}</span><span>−{promoRes.percent}%</span></div>}
            <div style={{ height: 1, background: tokens.divider }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: tokens.textMute }}><span>Due today</span><span style={{ fontWeight: 600, color: tokens.text }}>$0.00</span></div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}><Field label="Promo code" value={promo} onChange={(v) => { setPromo(v); setPromoRes(null); }} placeholder="LAUNCH50" dir="ltr" error={promoRes && !promoRes.ok ? promoRes.reason : ''} status={promoRes?.ok ? 'ok' : undefined} /></div>
            <button type="button" onClick={applyPromo} style={{ marginTop: 26, padding: '14px 16px', borderRadius: 12, background: tokens.chipBg, border: `1px solid ${tokens.chipBorder}`, color: tokens.text, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13 }}>Apply</button>
          </div>
          <PrimaryButton onClick={startProvision}>Start free trial →</PrimaryButton>
          <LinkBtn color={tokens.textMute} onClick={() => setStep(3)}>← Back</LinkBtn>
        </div>
      )}

      {/* STEP 5 — Provisioning */}
      {step === 5 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'center', padding: '20px 0' }}>
          <div style={{ margin: '0 auto', width: 56, height: 56 }}><ScripeMark size={56} glow /></div>
          <div><h2 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: tokens.text }}>Setting up your workspace</h2>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: tokens.textMute }}>{prov.label}</p></div>
          <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,.08)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${prov.pct}%`, background: tokens.primaryBtnBg, transition: 'width .4s' }} />
          </div>
        </div>
      )}

      {/* STEP 6 — Welcome */}
      {step === 6 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, textAlign: 'center' }}>
          <div style={{ margin: '0 auto', width: 64, height: 64, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${SCRIPE_BRAND.purple}, ${SCRIPE_BRAND.blue})`, color: '#fff', fontSize: 30 }}>✓</div>
          <div><h2 style={{ margin: 0, fontSize: 24, fontWeight: 600, color: tokens.text }}>Welcome to Scripe!</h2>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: tokens.textMute }}>{org.name || 'Your workspace'} is ready at <span className="sx-mono">{org.sub || 'your-team'}.scripe.app</span></p></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'start' }}>
            {['Invite your team', 'Customize your branding', 'Connect SSO / identity provider', 'Explore modules'].map((t) => (
              <div key={t} style={{ display: 'flex', gap: 10, padding: '12px 14px', borderRadius: 12, background: tokens.chipBg, border: `1px solid ${tokens.chipBorder}`, fontSize: 13, color: tokens.text }}>
                <span style={{ color: tokens.accentText }}>○</span><span>{t}</span>
              </div>
            ))}
          </div>
          <PrimaryButton onClick={() => flow.go('login')}>Go to dashboard →</PrimaryButton>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { SignupWizard });
