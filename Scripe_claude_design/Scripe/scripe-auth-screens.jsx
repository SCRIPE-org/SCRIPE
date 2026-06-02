// scripe-auth-screens.jsx — the auth screens. Presentational; consume `flow`.
// Each returns the inner content of the glass card.

function SsoRow() {
  const { tokens } = useScripeTheme();
  const [hover, setHover] = React.useState('');
  const btn = (kind, label) => (
    <button key={kind} type="button" onMouseEnter={() => setHover(kind)} onMouseLeave={() => setHover('')}
      onClick={() => alert(`SSO with ${label} — wire to IdP (OIDC/SAML).`)} style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px 12px',
        background: hover === kind ? tokens.fieldBgFocus : tokens.chipBg,
        border: `1px solid ${hover === kind ? tokens.fieldBorderFocus : tokens.chipBorder}`,
        borderRadius: 10, color: tokens.text, fontSize: 13, fontFamily: 'inherit', fontWeight: 500, cursor: 'pointer', transition: 'all .15s',
      }}>
      <SxIcon kind={kind} size={18} /><span>{label}</span>
    </button>
  );
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '2px 0' }}>
        <div style={{ flex: 1, height: 1, background: tokens.divider }} />
        <span className="sx-mono" style={{ fontSize: 11, fontFamily: 'var(--sx-mono)', color: tokens.textFaint, letterSpacing: '.15em' }}>OR CONTINUE WITH</span>
        <div style={{ flex: 1, height: 1, background: tokens.divider }} />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>{btn('google', 'Google')}{btn('microsoft', 'Microsoft')}{btn('apple', 'Apple')}</div>
    </>
  );
}

function CardHead({ eyebrow, title, sub }) {
  const { tokens } = useScripeTheme();
  return (
    <div style={{ marginBottom: 4 }}>
      {eyebrow && <div style={{ marginBottom: 10 }}><Eyebrow>{eyebrow}</Eyebrow></div>}
      <h2 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em', color: tokens.text }}>{title}</h2>
      {sub && <p style={{ margin: '6px 0 0', fontSize: 14, color: tokens.textMute, lineHeight: 1.5 }}>{sub}</p>}
    </div>
  );
}

// ───────── Login ─────────
function LoginScreen({ flow }) {
  const { tokens } = useScripeTheme();
  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [remember, setRemember] = React.useState(true);
  const [errs, setErrs] = React.useState({});

  const submit = () => {
    const e = {};
    e.identifier = V.required(identifier) || V.emailOrUsername(identifier);
    e.password = V.required(password);
    const clean = Object.fromEntries(Object.entries(e).filter(([, v]) => v));
    setErrs(clean);
    if (Object.keys(clean).length) return;
    flow.login(identifier, password, remember);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CardHead eyebrow="STEP 01 · IDENTIFY" title="Welcome back!" sub="Please sign in to continue" />
      {flow.error && <Banner kind="error"><span>⚠</span><span>{flow.error}{flow.lockSeconds ? ` (${flow.lockSeconds}s)` : ''}</span></Banner>}
      <Field label="Username or Email" type="email" value={identifier} onChange={(v) => { setIdentifier(v); if (errs.identifier) setErrs({ ...errs, identifier: '' }); }}
        placeholder="name@company.com" dir="ltr" error={errs.identifier} autoComplete="username"
        onKeyDown={(e) => e.key === 'Enter' && submit()} autoFocus />
      <PasswordField label="Password" value={password} onChange={(v) => { setPassword(v); if (errs.password) setErrs({ ...errs, password: '' }); }} error={errs.password} autoComplete="current-password" />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Checkbox checked={remember} onChange={setRemember}>Stay signed in</Checkbox>
        <LinkBtn onClick={() => flow.go('forgot')}>Forgot password?</LinkBtn>
      </div>
      <PrimaryButton loading={flow.loading} onClick={submit}>Sign In →</PrimaryButton>
      <SsoRow />
      <div style={{ paddingTop: 16, borderTop: `1px solid ${tokens.divider}`, fontSize: 13, color: tokens.textMute }}>
        New here? <LinkBtn color={tokens.text} onClick={() => flow.go('signup')}><strong>Create a workspace →</strong></LinkBtn>
      </div>
    </div>
  );
}

// ───────── Two-factor ─────────
function TwoFactorScreen({ flow }) {
  const { tokens } = useScripeTheme();
  const [code, setCode] = React.useState('');
  const [useBackup, setUseBackup] = React.useState(false);
  const verify = () => flow.verify2FA(code, useBackup);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ margin: '0 auto 16px', width: 56, height: 56, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${tokens.accentSoftBorder}`, background: tokens.accentSoft, color: tokens.accentText }}>
          <SxIcon kind="shield" size={28} />
        </div>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600, color: tokens.text }}>Two-factor authentication</h2>
        <p style={{ margin: '8px 0 0', fontSize: 14, color: tokens.textMute }}>{useBackup ? 'Enter one of your backup codes' : 'Enter the 6-digit code from your authenticator app'}</p>
      </div>
      {flow.error && <Banner kind="error"><span>⚠</span><span>{flow.error}</span></Banner>}
      {useBackup ? (
        <Field value={code} onChange={setCode} placeholder="XXXX-XXXX" dir="ltr" autoFocus onKeyDown={(e) => e.key === 'Enter' && verify()} />
      ) : (
        <OtpInput value={code} onChange={setCode} onComplete={(c) => flow.verify2FA(c, false)} disabled={flow.loading} />
      )}
      <PrimaryButton loading={flow.loading} disabled={!code.trim()} onClick={verify}>Verify</PrimaryButton>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingTop: 8, borderTop: `1px solid ${tokens.divider}` }}>
        <LinkBtn onClick={() => { setUseBackup(!useBackup); setCode(''); }}>🔑 {useBackup ? 'Use authenticator app' : 'Use a backup code'}</LinkBtn>
        <LinkBtn color={tokens.textMute} onClick={() => flow.go('login')}>← Back to login</LinkBtn>
      </div>
    </div>
  );
}

// ───────── Workspace selection ─────────
function WorkspaceScreen({ flow }) {
  const { tokens } = useScripeTheme();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CardHead eyebrow="CHOOSE WORKSPACE" title="Pick a workspace" sub={`${flow.identifier} belongs to ${flow.workspaces.length} workspaces. Choose one to continue.`} />
      {flow.error && <Banner kind="error"><span>⚠</span><span>{flow.error}</span></Banner>}
      <div className="sx-stagger" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {flow.workspaces.map((w) => {
          const sub = (TENANTS[w.tenantId] || {}).sub;
          return (
            <button key={w.tenantId} type="button" disabled={w.isDisabled || flow.loading}
              onClick={() => flow.selectWorkspace(w.tenantId)} style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', textAlign: 'start',
                background: w.isDisabled ? 'transparent' : tokens.chipBg, border: `1px solid ${tokens.chipBorder}`,
                borderRadius: 14, cursor: w.isDisabled ? 'not-allowed' : 'pointer', opacity: w.isDisabled ? 0.55 : 1,
                color: tokens.text, fontFamily: 'inherit', transition: 'all .15s',
              }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, flexShrink: 0, background: `linear-gradient(135deg, ${SCRIPE_BRAND.purple}, ${SCRIPE_BRAND.blue})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff', fontSize: 17 }}>{w.tenantName[0]}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{w.tenantName}</div>
                <div className="sx-mono" style={{ fontSize: 11, color: w.isDisabled ? '#FCA5A5' : tokens.textFaint, fontFamily: 'var(--sx-mono)' }}>{w.isDisabled ? w.disabledReason : `${sub || w.tenantId}.scripe.app`}</div>
              </div>
              {w.isDisabled ? <span style={{ fontSize: 11, color: '#FCA5A5' }}>●</span> : <span style={{ color: tokens.textFaint }}>→</span>}
            </button>
          );
        })}
      </div>
      <LinkBtn color={tokens.textMute} onClick={() => flow.go('login')}>← Back to login</LinkBtn>
    </div>
  );
}

// ───────── Forgot password ─────────
function ForgotScreen({ flow }) {
  const { tokens } = useScripeTheme();
  const [email, setEmail] = React.useState('');
  const [err, setErr] = React.useState('');
  const submit = () => {
    const e = V.required(email) || V.email(email);
    setErr(e); if (e) return; flow.forgot(email);
  };
  if (flow.info) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CardHead title="Check your email" />
      <Banner kind="success"><span>✓</span><span>{flow.info}</span></Banner>
      <PrimaryButton onClick={() => flow.go('login')}>Back to login</PrimaryButton>
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CardHead eyebrow="RECOVERY" title="Forgot password?" sub="Enter your email and we'll send reset instructions." />
      {flow.error && <Banner kind="error"><span>⚠</span><span>{flow.error}</span></Banner>}
      <Field label="Email" type="email" value={email} onChange={(v) => { setEmail(v); setErr(''); }} placeholder="name@company.com" dir="ltr" error={err} autoFocus onKeyDown={(e) => e.key === 'Enter' && submit()} />
      <PrimaryButton loading={flow.loading} onClick={submit}>Send reset link</PrimaryButton>
      <LinkBtn color={tokens.textMute} onClick={() => flow.go('login')}>← Back to login</LinkBtn>
    </div>
  );
}

// ───────── Reset / Change password ─────────
function NewPasswordScreen({ flow, mode }) {
  const { tokens } = useScripeTheme();
  const [pw, setPw] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [errs, setErrs] = React.useState({});
  const submit = () => {
    const st = V.passwordStrength(pw);
    const e = {};
    e.pw = V.required(pw) || st.error;
    e.confirm = V.required(confirm) || V.match(pw, confirm);
    const clean = Object.fromEntries(Object.entries(e).filter(([, v]) => v));
    setErrs(clean); if (Object.keys(clean).length) return;
    mode === 'reset' ? flow.reset(pw) : flow.changePw(pw);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CardHead eyebrow={mode === 'reset' ? 'RECOVERY' : 'SECURITY'} title={mode === 'reset' ? 'Set a new password' : 'Update your password'} sub={mode === 'changepw' ? 'You must set a new password before continuing.' : undefined} />
      {flow.error && <Banner kind="error"><span>⚠</span><span>{flow.error}</span></Banner>}
      <PasswordField label="New password" value={pw} onChange={(v) => { setPw(v); if (errs.pw) setErrs({ ...errs, pw: '' }); }} error={errs.pw} autoComplete="new-password" autoFocus showStrength />
      <PasswordField label="Confirm password" value={confirm} onChange={(v) => { setConfirm(v); if (errs.confirm) setErrs({ ...errs, confirm: '' }); }} error={errs.confirm} autoComplete="new-password" />
      <PrimaryButton loading={flow.loading} onClick={submit}>{mode === 'reset' ? 'Reset password' : 'Save & continue'}</PrimaryButton>
      {mode === 'reset' && <LinkBtn color={tokens.textMute} onClick={() => flow.go('login')}>← Back to login</LinkBtn>}
    </div>
  );
}

// ───────── Done ─────────
function DoneScreen({ flow }) {
  const { tokens } = useScripeTheme();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'center', padding: '12px 0' }}>
      <div className="sx-pop" style={{ margin: '0 auto', width: 64, height: 64, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${SCRIPE_BRAND.purple}, ${SCRIPE_BRAND.blue})`, color: '#fff' }}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: 48, animation: 'sxCheck .5s .15s cubic-bezier(.65,0,.35,1) both' }} /></svg>
      </div>
      <div>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600, color: tokens.text }}>You're signed in</h2>
        <p style={{ margin: '8px 0 0', fontSize: 14, color: tokens.textMute }}>Welcome, {flow.user?.name}{flow.user?.workspace ? ` · ${flow.user.workspace}` : ''}. Redirecting to your dashboard…</p>
      </div>
      <PrimaryButton onClick={() => flow.signOut()}>Sign out & restart</PrimaryButton>
    </div>
  );
}

// ───────── Magic link sent ─────────
function MagicSentScreen({ flow }) {
  const { tokens } = useScripeTheme();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'center' }}>
      <div style={{ margin: '0 auto', width: 56, height: 56, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${tokens.accentSoftBorder}`, background: tokens.accentSoft, color: tokens.accentText }}>
        <SxIcon kind="magic" size={26} />
      </div>
      <CardHead title="Check your email" sub={`We sent a one-tap sign-in link to ${flow.identifier || 'your inbox'}. It expires in 10 minutes.`} />
      <Banner kind="info"><span>✉</span><span>Didn't get it? Check spam, or resend below.</span></Banner>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <LinkBtn onClick={() => flow.sendMagic(flow.identifier)}>Resend link</LinkBtn>
        <LinkBtn color={tokens.textMute} onClick={() => flow.go('login')}>← Back to login</LinkBtn>
      </div>
    </div>
  );
}

// ───────── Phone OTP ─────────
function PhoneOtpScreen({ flow }) {
  const { tokens } = useScripeTheme();
  const [code, setCode] = React.useState('');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ margin: '0 auto 16px', width: 56, height: 56, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${tokens.accentSoftBorder}`, background: tokens.accentSoft, color: tokens.accentText }}>
          <SxIcon kind="phone" size={26} />
        </div>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600, color: tokens.text }}>Enter the code</h2>
        <p style={{ margin: '8px 0 0', fontSize: 14, color: tokens.textMute }}>We sent a 6-digit code to your phone. (Try 123456.)</p>
      </div>
      {flow.error && <Banner kind="error"><span>⚠</span><span>{flow.error}</span></Banner>}
      <OtpInput value={code} onChange={setCode} onComplete={(c) => flow.verifyPhone(c)} disabled={flow.loading} />
      <PrimaryButton loading={flow.loading} disabled={code.replace(/\D/g, '').length !== 6} onClick={() => flow.verifyPhone(code)}>Verify</PrimaryButton>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingTop: 8, borderTop: `1px solid ${tokens.divider}` }}>
        <LinkBtn onClick={() => flow.sendPhone(flow.identifier)}>Resend code</LinkBtn>
        <LinkBtn color={tokens.textMute} onClick={() => flow.go('login')}>← Back to login</LinkBtn>
      </div>
    </div>
  );
}

Object.assign(window, { LoginScreen, TwoFactorScreen, WorkspaceScreen, ForgotScreen, NewPasswordScreen, DoneScreen, CardHead, SsoRow, MagicSentScreen, PhoneOtpScreen });
