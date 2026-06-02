// scripe-vault.jsx — "The Vault" login. Cinematic dark stage with full theme + i18n.
// Layout: left hero (giant 3D S, tagline, features) — right glassmorphic auth card.
// Top-right: theme + language toggles.

// ───────── Field ─────────
function SxField({ label, type = 'text', value, onChange, placeholder, trailing, autoFocus, dir, error, onKeyDown, inputMode, autoComplete, status }) {
  const { tokens } = useScripeTheme();
  const [focus, setFocus] = React.useState(false);
  const borderColor = error ? '#F87171' : focus ? tokens.fieldBorderFocus : tokens.fieldBorder;
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 7, position: 'relative' }}>
      {label && <span
        className="sx-mono"
        style={{
          fontSize: 11,
          fontFamily: 'var(--sx-mono)',
          letterSpacing: '.15em',
          color: error ? '#F87171' : focus ? tokens.accentText : tokens.textMute,
          textTransform: 'uppercase',
          transition: 'color .15s',
        }}
      >
        {label}
      </span>}
      <div
        style={{
          position: 'relative',
          background: focus ? tokens.fieldBgFocus : tokens.fieldBg,
          border: `1px solid ${borderColor}`,
          borderRadius: 12,
          boxShadow: focus && !error ? `${tokens.fieldRing}, ${tokens.fieldInnerHi}` : tokens.fieldInnerHi,
          transition: 'all .15s',
        }}
      >
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          dir={dir || 'auto'}
          onKeyDown={onKeyDown}
          inputMode={inputMode}
          autoComplete={autoComplete}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            background: 'transparent',
            border: 0,
            outline: 0,
            padding: '14px 16px',
            paddingInlineEnd: trailing ? 64 : (status ? 40 : 16),
            color: tokens.text,
            fontSize: 15,
            fontFamily: 'inherit',
          }}
        />
        {trailing && (
          <div style={{ position: 'absolute', insetInlineEnd: 8, top: '50%', transform: 'translateY(-50%)' }}>
            {trailing}
          </div>
        )}
        {status === 'ok' && <span style={{ position: 'absolute', insetInlineEnd: 14, top: '50%', transform: 'translateY(-50%)', color: tokens.successDot }}>✓</span>}
        {status === 'checking' && <span className="sx-spin-slow" style={{ position: 'absolute', insetInlineEnd: 14, top: '50%', transform: 'translateY(-50%)', color: tokens.textFaint, fontSize: 12 }}>◠</span>}
      </div>
      {error && <span style={{ fontSize: 12, color: '#F87171', lineHeight: 1.4 }}>{error}</span>}
    </label>
  );
}

// ───────── Method chip ─────────
function SxMethodChip({ label, icon, active, onClick }) {
  const { tokens } = useScripeTheme();
  return (
    <button
      onClick={onClick}
      type="button"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '7px 11px',
        background: active ? tokens.chipBgActive : tokens.chipBg,
        border: `1px solid ${active ? tokens.chipBorderActive : tokens.chipBorder}`,
        borderRadius: 999,
        cursor: 'pointer',
        color: active ? tokens.text : tokens.textMute,
        fontSize: 12,
        fontFamily: 'inherit',
        fontWeight: 500,
        transition: 'all .15s',
      }}
    >
      <SxIcon kind={icon} size={13} />
      <span>{label}</span>
    </button>
  );
}

// ───────── SSO button ─────────
function SxSSOButton({ kind, label }) {
  const { tokens } = useScripeTheme();
  const [hover, setHover] = React.useState(false);
  return (
    <button
      type="button"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: '11px 14px',
        background: hover ? tokens.fieldBgFocus : tokens.chipBg,
        border: `1px solid ${hover ? tokens.fieldBorderFocus : tokens.chipBorder}`,
        borderRadius: 10,
        color: tokens.text,
        fontSize: 13,
        fontFamily: 'inherit',
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'all .15s',
      }}
    >
      <SxIcon kind={kind} size={18} />
      <span>{label}</span>
    </button>
  );
}

// ───────── Ambient background ─────────
function VaultBackground() {
  const { tokens, theme } = useScripeTheme();
  const particles = React.useMemo(() => {
    return Array.from({ length: 28 }).map((_, i) => {
      const seed = (i * 7919) % 100;
      return {
        i,
        left: (seed * 11) % 100,
        top: (seed * 13) % 100,
        kind: i % 3,
        opacity: 0.35 + (seed % 50) / 100,
        dur: 6 + (seed % 8),
        delay: seed % 5,
      };
    });
  }, []);

  return (
    <>
      <div
        style={{
          position: 'absolute', inset: 0,
          backgroundImage: `linear-gradient(${tokens.gridStroke} 1px, transparent 1px), linear-gradient(90deg, ${tokens.gridStroke} 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse at 50% 50%, black 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, black 30%, transparent 80%)',
        }}
      />
      <div
        style={{
          position: 'absolute', insetInlineStart: '5%', top: '20%',
          width: 600, height: 600,
          background: `radial-gradient(circle, ${tokens.auroraA} 0%, transparent 60%)`,
          filter: 'blur(40px)',
          animation: 'sxDrift 18s ease-in-out infinite',
        }}
      />
      <div
        style={{
          position: 'absolute', insetInlineEnd: '8%', bottom: '8%',
          width: 500, height: 500,
          background: `radial-gradient(circle, ${tokens.auroraB} 0%, transparent 60%)`,
          filter: 'blur(40px)',
          animation: 'sxDrift 22s ease-in-out infinite reverse',
        }}
      />
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: 0,
          height: '40%',
          background: tokens.scanLine,
          animation: 'sxScan 9s linear infinite',
        }}
      />
      {particles.map((p) => (
        <div
          key={p.i}
          style={{
            position: 'absolute',
            left: `${p.left}%`, top: `${p.top}%`,
            width: 2, height: 2, borderRadius: '50%',
            background:
              p.kind === 0 ? tokens.particleDot : p.kind === 1 ? tokens.particleDot2 : tokens.particleDot3,
            opacity: p.opacity,
            boxShadow: '0 0 6px currentColor',
            color:
              p.kind === 0 ? tokens.particleDot : p.kind === 1 ? tokens.particleDot2 : tokens.particleDot3,
            animation: `sxFloat ${p.dur}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </>
  );
}

// ───────── Giant logo block (uses the real 3D PNG, blended for theme) ─────────
function VaultLogoBlock() {
  const { tokens, theme } = useScripeTheme();
  return (
    <div
      style={{
        position: 'relative',
        width: 280,
        height: 280,
        animation: 'sxFloat 7s ease-in-out infinite',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Outer ring */}
      <div
        style={{
          position: 'absolute', inset: '-10%',
          borderRadius: '50%',
          border: `1px solid ${tokens.accentSoftBorder}`,
          animation: 'sxBreathe 4s ease-in-out infinite',
        }}
      />
      {/* Wider ring */}
      <div
        style={{
          position: 'absolute', inset: '-25%',
          borderRadius: '50%',
          border: `1px solid ${tokens.cardBorder}`,
          animation: 'sxBreathe 5s ease-in-out infinite',
          animationDelay: '1s',
        }}
      />
      {/* Aurora glow under the mark */}
      <div
        style={{
          position: 'absolute', inset: '-20%',
          background: `radial-gradient(circle, ${tokens.auroraA} 0%, transparent 65%)`,
          filter: 'blur(40px)',
        }}
      />
      {/* On light theme, sit the logo on a dark glass orb so it reads */}
      {theme === 'light' && (
        <div
          style={{
            position: 'absolute',
            width: 260, height: 260,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 30% 25%, #1A0F3D 0%, #06060E 80%)',
            boxShadow:
              '0 30px 80px rgba(76,29,149,.35), inset 0 1px 0 rgba(255,255,255,.10), 0 0 0 1px rgba(124,58,237,.30)',
          }}
        />
      )}
      {/* The 3D S — the real PNG asset */}
      <img
        src="assets/scripe-icon-3d.png"
        alt="Scripe"
        style={{
          position: 'relative',
          width: theme === 'light' ? 200 : 280,
          height: theme === 'light' ? 200 : 280,
          objectFit: 'contain',
          mixBlendMode: tokens.logoBlend,
          filter: tokens.logoFilter,
          // Radial mask so the PNG's dark background fades out
          WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 38%, transparent 62%)',
          maskImage: 'radial-gradient(circle at 50% 50%, #000 38%, transparent 62%)',
          zIndex: 1,
        }}
      />
      {/* Sub-floor reflection */}
      <div
        style={{
          position: 'absolute', bottom: '-2%', left: '20%', right: '20%',
          height: 14,
          background: `radial-gradient(ellipse, ${tokens.auroraA} 0%, transparent 70%)`,
          filter: 'blur(6px)',
          opacity: 0.9,
        }}
      />
    </div>
  );
}

// ───────── Hero (left column) ─────────
function VaultHero() {
  const { tokens } = useScripeTheme();
  const { t } = useScripeLang();
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 32,
        padding: '56px 36px 48px 48px',
        height: '100%',
        justifyContent: 'center',
        minWidth: 0,
      }}
    >
      {/* Top lockup */}
      <ScripeLockup size={30} color={tokens.text} glow />

      {/* Giant logo */}
      <div style={{ alignSelf: 'center' }}>
        <VaultLogoBlock />
      </div>

      {/* Headline + sub */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 500 }}>
        <div
          className="sx-mono"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 10px',
            background: tokens.accentSoft,
            border: `1px solid ${tokens.accentSoftBorder}`,
            borderRadius: 999,
            width: 'fit-content',
            fontSize: 11,
            fontFamily: 'var(--sx-mono)',
            letterSpacing: '.15em',
            color: tokens.accentText,
            textTransform: 'uppercase',
          }}
        >
          <span
            style={{
              width: 6, height: 6, borderRadius: '50%',
              background: tokens.accent,
              boxShadow: `0 0 8px ${tokens.accent}`,
            }}
          />
          {t('secureBadge')}
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 'clamp(40px, 4.6vw, 56px)',
            fontWeight: 600,
            lineHeight: 1.05,
            letterSpacing: '-0.025em',
            background: tokens.textHeading,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {(window.SCRIPE_CONFIG && window.SCRIPE_CONFIG.mode === 'tenant') ? (
            <>
              {t('signInTo')}
              <br />
              {window.SCRIPE_CONFIG.tenantName}
            </>
          ) : (
            <>
              {t('headline1')}
              <br />
              {t('headline2')}
            </>
          )}
        </h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: tokens.textMute, maxWidth: 460 }}>
          {(window.SCRIPE_CONFIG && window.SCRIPE_CONFIG.mode === 'tenant')
            ? `${window.SCRIPE_CONFIG.tenantSub}.scripe.app`
            : t('subtitle')}
        </p>
      </div>

      {/* Feature mini-row */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {[
          { icon: 'shield', label: t('featureSecurity') },
          { icon: 'building', label: t('featureMultiTenant') },
          { icon: 'bolt', label: t('featureRealtime') },
        ].map((f) => (
          <div
            key={f.icon}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 11px',
              background: tokens.chipBg,
              border: `1px solid ${tokens.chipBorder}`,
              borderRadius: 8,
              fontSize: 12,
              color: tokens.textMute,
            }}
          >
            <span style={{ color: tokens.accentText, display: 'inline-flex' }}>
              <SxIcon kind={f.icon} size={14} />
            </span>
            <span>{f.label}</span>
          </div>
        ))}
      </div>

      {/* Compliance footer */}
      <div
        className="sx-mono"
        style={{
          display: 'flex', alignItems: 'center', gap: 16,
          fontSize: 11,
          fontFamily: 'var(--sx-mono)',
          color: tokens.textFaint,
          letterSpacing: '.1em',
          textTransform: 'uppercase',
          flexWrap: 'wrap',
        }}
      >
        <span>{t('soc2')}</span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span>{t('hipaa')}</span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span>{t('iso')}</span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span>{t('gdpr')}</span>
      </div>
    </div>
  );
}

// ───────── Auth card (right column) ─────────
function VaultCard({ flow }) {
  const { tokens } = useScripeTheme();
  const { t, dir } = useScripeLang();
  const methods = useScripeMethods();
  const s = useScripeLoginState();
  const [errs, setErrs] = React.useState({});
  const arrow = dir === 'rtl' ? '←' : '→';

  const [ssoWs, setSsoWs] = React.useState('');

  const submit = () => {
    setErrs({});
    if (s.method === 'magic') {
      const e = V.required(s.email) || V.email(s.email);
      if (e) return setErrs({ email: e });
      flow.sendMagic(s.email); return;
    }
    if (s.method === 'passkey') { flow.usePasskey(s.email); return; }
    if (s.method === 'phone') {
      const e = V.required(s.email) || V.email(s.email);
      if (e) return setErrs({ email: e });
      flow.sendPhone(s.email); return;
    }
    if (s.method === 'sso') {
      const e = V.required(ssoWs);
      if (e) return setErrs({ sso: e });
      flow.ssoStart(ssoWs); return;
    }
    if (s.method === 'qr') { return; }
    const e = {};
    e.email = V.required(s.email) || V.emailOrUsername(s.email);
    e.password = V.required(s.password);
    const clean = Object.fromEntries(Object.entries(e).filter(([, v]) => v));
    setErrs(clean);
    if (Object.keys(clean).length) return;
    flow.login(s.email, s.password);
  };

  const cta =
    s.method === 'magic'   ? t('sendMagicLink')
    : s.method === 'passkey' ? t('usePasskey')
    : s.method === 'phone' ? 'Send code'
    : s.method === 'qr'    ? t('refreshCode')
    : s.method === 'sso'   ? t('continueWithSso')
    : t('signIn');

  return (
    <div
      style={{
        width: 430,
        maxWidth: '100%',
        padding: 34,
        background: tokens.cardBg,
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: `1px solid ${tokens.cardBorder}`,
        borderRadius: 20,
        boxShadow: tokens.cardShadow,
        position: 'relative',
      }}
    >
      {/* Top accent line */}
      <div
        style={{
          position: 'absolute', top: 0, left: '20%', right: '20%',
          height: 1,
          background: `linear-gradient(90deg, transparent, ${tokens.accent}, transparent)`,
          opacity: 0.7,
        }}
      />

      <div style={{ marginBottom: 24 }}>
        <div
          className="sx-mono"
          style={{
            fontSize: 11,
            fontFamily: 'var(--sx-mono)',
            letterSpacing: '.2em',
            color: tokens.accentText,
            textTransform: 'uppercase',
            marginBottom: 10,
          }}
        >
          {t('stepLabel')}
        </div>
        <h2 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em', color: tokens.text }}>
          {t('welcomeBack')}
        </h2>
        <p style={{ margin: '6px 0 0', fontSize: 14, color: tokens.textMute }}>{t('pleaseLogin')}</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); submit(); }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {(flow.error || flow.info) && (
          <div key={(flow.error || '') + (flow.info || '')} role={flow.error ? 'alert' : 'status'} className={flow.error ? 'sx-shake' : 'sx-rise'} style={{
            padding: '12px 14px', borderRadius: 12, fontSize: 13, lineHeight: 1.5,
            display: 'flex', gap: 10, alignItems: 'flex-start',
            background: flow.error ? 'rgba(248,113,113,.10)' : tokens.accentSoft,
            border: `1px solid ${flow.error ? 'rgba(248,113,113,.30)' : tokens.accentSoftBorder}`,
            color: flow.error ? '#FCA5A5' : tokens.accentText,
          }}>
            <span>{flow.error ? '⚠' : '✉'}</span>
            <span>{flow.error ? `${flow.error}${flow.lockSeconds ? ` (${flow.lockSeconds}s)` : ''}` : flow.info}</span>
          </div>
        )}
        <SxField
          label={t('username')}
          type="text"
          inputMode="email"
          value={s.email}
          onChange={(v) => { s.setEmail(v); if (errs.email) setErrs({ ...errs, email: '' }); }}
          placeholder={t('usernamePlaceholder')}
          dir="ltr"
          error={errs.email}
          autoComplete="username"
        />

        {s.method === 'password' && (
          <SxField
            label={t('password')}
            type={s.showPwd ? 'text' : 'password'}
            value={s.password}
            onChange={(v) => { s.setPassword(v); if (errs.password) setErrs({ ...errs, password: '' }); }}
            placeholder={t('passwordPlaceholder')}
            dir="ltr"
            error={errs.password}
            autoComplete="current-password"
            trailing={
              <button
                type="button"
                onClick={() => s.setShowPwd(!s.showPwd)}
                className="sx-mono"
                style={{
                  padding: '6px 10px',
                  fontSize: 11,
                  fontFamily: 'var(--sx-mono)',
                  background: 'transparent',
                  border: 0,
                  color: tokens.accentText,
                  cursor: 'pointer',
                  letterSpacing: '.1em',
                  textTransform: 'uppercase',
                }}
              >
                {s.showPwd ? t('hide') : t('show')}
              </button>
            }
          />
        )}
        {s.method === 'phone' && (
          <SxField
            label={t('code6')}
            value={s.otp}
            onChange={s.setOtp}
            placeholder={t('codePlaceholder')}
            dir="ltr"
          />
        )}
        {s.method === 'magic' && (
          <div
            style={{
              padding: '14px 16px', borderRadius: 12,
              background: tokens.accentSoft,
              border: `1px solid ${tokens.accentSoftBorder}`,
              fontSize: 13, color: tokens.textMute,
              display: 'flex', alignItems: 'center', gap: 10,
            }}
          >
            <span style={{ color: tokens.accentText, display: 'inline-flex' }}>
              <SxIcon kind="magic" size={16} />
            </span>
            <span>{t('magicHint')}</span>
          </div>
        )}
        {s.method === 'passkey' && (
          <div
            style={{
              padding: '14px 16px', borderRadius: 12,
              background: tokens.accentSoft,
              border: `1px solid ${tokens.accentSoftBorder}`,
              fontSize: 13, color: tokens.textMute,
              display: 'flex', alignItems: 'center', gap: 10,
            }}
          >
            <span style={{ color: tokens.accentText, display: 'inline-flex' }}>
              <SxIcon kind="passkey" size={16} />
            </span>
            <span>{t('passkeyHint')}</span>
          </div>
        )}
        {s.method === 'qr' && (
          <div
            style={{
              padding: 16, borderRadius: 12,
              background: tokens.chipBg,
              border: `1px solid ${tokens.chipBorder}`,
              display: 'flex', gap: 14, alignItems: 'center',
            }}
          >
            <div
              style={{
                width: 78, height: 78,
                background: '#fff', borderRadius: 8, padding: 6,
                display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 1,
                flexShrink: 0,
              }}
            >
              {Array.from({ length: 49 }).map((_, i) => (
                <div key={i} style={{ background: (i * 7 + 3) % 5 < 2 ? '#06060E' : 'transparent' }} />
              ))}
            </div>
            <div style={{ fontSize: 12, color: tokens.textMute, lineHeight: 1.5 }}>
              <div style={{ fontWeight: 600, color: tokens.text, marginBottom: 4 }}>{t('qrTitle')}</div>
              {t('qrHint')}
              <div style={{ marginTop: 8 }}>
                <button type="button" onClick={() => flow.qrApprove()} style={{ background: 'transparent', border: 0, padding: 0, color: tokens.accentText, cursor: 'pointer', fontFamily: 'inherit', fontSize: 12 }}>Simulate scan →</button>
              </div>
            </div>
          </div>
        )}
        {s.method === 'sso' && (
          <SxField
            label={t('workspaceIdent')}
            value={ssoWs}
            onChange={(v) => { setSsoWs(v); if (errs.sso) setErrs({ ...errs, sso: '' }); }}
            placeholder={t('workspacePlaceholder')}
            dir="ltr"
            error={errs.sso}
          />
        )}

        {/* Remember + forgot */}
        {s.method === 'password' && (
          <div
            style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              fontSize: 12, color: tokens.textMute,
            }}
          >
            <label
              style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: tokens.textMute }}
            >
              <div
                onClick={() => s.setRemember(!s.remember)}
                style={{
                  width: 16, height: 16, borderRadius: 4,
                  background: s.remember
                    ? `linear-gradient(135deg, ${SCRIPE_BRAND.purple}, ${SCRIPE_BRAND.blue})`
                    : 'transparent',
                  border: `1px solid ${s.remember ? 'transparent' : tokens.fieldBorder}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {s.remember && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5l2 2 4-4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                )}
              </div>
              <span>{t('staySignedIn')}</span>
            </label>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); flow.go('forgot'); }}
              style={{ color: tokens.accentText, textDecoration: 'none' }}
            >
              {t('forgotPassword')}
            </a>
          </div>
        )}

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={flow.loading}
          style={{
            padding: '14px 16px',
            borderRadius: 12,
            background: tokens.primaryBtnBg,
            border: 0,
            color: '#fff',
            fontSize: 15,
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: flow.loading ? 'default' : 'pointer',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: tokens.primaryBtnShadow,
          }}
        >
          <span
            style={{
              position: 'absolute', inset: 0,
              background: tokens.primaryBtnShine,
              pointerEvents: 'none',
            }}
          />
          <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {flow.loading && <span className="sx-spin1" style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%' }} />}
            {cta} {!flow.loading && <span style={{ marginInlineStart: 4, opacity: 0.85 }}>{arrow}</span>}
          </span>
        </button>

        {/* Method chips */}
        <div>
          <div
            className="sx-mono"
            style={{
              fontSize: 11, fontFamily: 'var(--sx-mono)',
              letterSpacing: '.15em', color: tokens.textFaint,
              textTransform: 'uppercase', marginBottom: 10,
            }}
          >
            {t('orDifferentMethod')}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {methods
              .filter((m) => m.id !== s.method)
              .map((m) => (
                <SxMethodChip
                  key={m.id}
                  label={m.label}
                  icon={m.icon}
                  onClick={() => s.setMethod(m.id)}
                />
              ))}
          </div>
        </div>

        {/* SSO divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '4px 0' }}>
          <div style={{ flex: 1, height: 1, background: tokens.divider }} />
          <span
            className="sx-mono"
            style={{
              fontSize: 11, fontFamily: 'var(--sx-mono)',
              color: tokens.textFaint, letterSpacing: '.15em',
            }}
          >
            {t('orContinueWith')}
          </span>
          <div style={{ flex: 1, height: 1, background: tokens.divider }} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <SxSSOButton kind="google" label={t('google')} />
          <SxSSOButton kind="microsoft" label={t('microsoft')} />
          <SxSSOButton kind="apple" label={t('apple')} />
        </div>
      </form>

      {/* Footer */}
      <div
        style={{
          marginTop: 22, paddingTop: 18,
          borderTop: `1px solid ${tokens.divider}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8,
          fontSize: 12, color: tokens.textMute,
        }}
      >
        <span>
          {(window.SCRIPE_CONFIG && window.SCRIPE_CONFIG.mode === 'tenant') ? (
            <span style={{ color: tokens.textFaint }}>{t('needAccount')}</span>
          ) : (
            <>
              {t('newHere')}{' '}
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); flow.go('signup'); }}
                style={{ color: tokens.text, textDecoration: 'none', fontWeight: 500 }}
              >
                {t('createWorkspace')} {arrow}
              </a>
            </>
          )}
        </span>
        <span
          className="sx-mono"
          style={{
            fontFamily: 'var(--sx-mono)',
            fontSize: 10, letterSpacing: '.1em', textTransform: 'uppercase',
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: tokens.textFaint,
          }}
        >
          <span
            style={{
              width: 6, height: 6, borderRadius: '50%',
              background: tokens.successDot,
              boxShadow: `0 0 6px ${tokens.successDot}`,
            }}
          />
          {t('systemsOperational')}
        </span>
      </div>
    </div>
  );
}

// ───────── Top toolbar (theme + lang) ─────────
function SxToolbar() {
  const { theme, tokens, toggle: toggleTheme } = useScripeTheme();
  const { lang, t, toggle: toggleLang } = useScripeLang();
  const btnStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 7,
    padding: '8px 12px',
    background: tokens.chipBg,
    border: `1px solid ${tokens.chipBorder}`,
    borderRadius: 10,
    color: tokens.text,
    fontSize: 12,
    fontFamily: 'inherit',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all .15s',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
  };
  return (
    <div
      style={{
        position: 'absolute',
        top: 24,
        insetInlineEnd: 24,
        zIndex: 20,
        display: 'flex',
        gap: 8,
        alignItems: 'center',
      }}
    >
      <button onClick={toggleLang} style={btnStyle} aria-label="Toggle language">
        <SxIcon kind="globe" size={14} />
        <span style={{ fontFamily: lang === 'ar' ? "'Geist', sans-serif" : "'Cairo', sans-serif" }}>
          {t('languageToggle')}
        </span>
      </button>
      <button onClick={toggleTheme} style={btnStyle} aria-label="Toggle theme">
        <SxIcon kind={theme === 'dark' ? 'sun' : 'moon'} size={14} />
        <span>{theme === 'dark' ? t('themeLight') : t('themeDark')}</span>
      </button>
    </div>
  );
}

// ───────── Card shell (reused by the non-login screens) ─────────
function VaultCardShell({ children, label }) {
  const { tokens } = useScripeTheme();
  return (
    <div
      data-screen-label={label}
      style={{
        width: 430, maxWidth: '100%', padding: 34,
        background: tokens.cardBg, backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
        border: `1px solid ${tokens.cardBorder}`, borderRadius: 20, boxShadow: tokens.cardShadow, position: 'relative',
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: '20%', right: '20%', height: 1, background: `linear-gradient(90deg, transparent, ${tokens.accent}, transparent)`, opacity: 0.7 }} />
      {children}
    </div>
  );
}

// ───────── Flow state machine (alive logic over the mock backend) ─────────
function useVaultFlow() {
  const { t } = useScripeLang();
  const [screen, setScreen] = React.useState('login');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [info, setInfo] = React.useState('');
  const [workspaces, setWorkspaces] = React.useState([]);
  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [user, setUser] = React.useState(null);
  const [lockSeconds, setLockSeconds] = React.useState(0);

  React.useEffect(() => {
    if (lockSeconds <= 0) return;
    const id = setInterval(() => setLockSeconds((sx) => {
      if (sx <= 1) { mockApi.reset(); setError(''); return 0; }
      return sx - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [lockSeconds]);

  const go = (s) => { setScreen(s); setError(''); setInfo(''); };

  const handleErr = (ex) => {
    if (ex instanceof TwoFactorRequiredError) { setScreen('twofactor'); setError(''); return; }
    if (ex instanceof WorkspaceSelectionRequiredError) { setWorkspaces(ex.workspaces); setScreen('workspace'); setError(''); return; }
    if (ex instanceof RateLimitedError) { setError('Too many attempts. Please wait'); setLockSeconds(ex.seconds); return; }
    if (ex instanceof AccountLockedError) { setError('This account is locked. Contact your administrator.'); return; }
    if (ex instanceof TenantStatusError) { setError(`Workspace unavailable: ${ex.reason}.`); return; }
    setError(ex.message || 'Something went wrong.');
  };

  const finish = (result) => {
    if (result.mustChangePassword) { setUser(result.user); setScreen('changepw'); return; }
    setUser({ ...result.user, workspace: result.workspace }); setScreen('done');
  };

  const login = async (id, pw) => {
    setIdentifier(id); setPassword(pw); setLoading(true); setError(''); setInfo('');
    const cfg = window.SCRIPE_CONFIG || { mode: 'platform' };
    const opts = cfg.mode === 'tenant' ? { tenantScope: cfg.tenantId } : {};
    try { finish(await mockApi.login(id, pw, undefined, opts)); } catch (ex) { handleErr(ex); } finally { setLoading(false); }
  };
  const selectWorkspace = async (tenantId) => {
    setLoading(true); setError('');
    try { finish(await mockApi.login(identifier, password, tenantId)); } catch (ex) { handleErr(ex); } finally { setLoading(false); }
  };
  const verify2FA = async (code, useBackup) => {
    setLoading(true); setError('');
    try { finish(await mockApi.verify2FA(identifier, code, useBackup)); } catch (ex) { setError(ex.message); } finally { setLoading(false); }
  };
  const forgot = async (email) => {
    setLoading(true); setError('');
    try { await mockApi.forgotPassword(email); setInfo(`If an account exists for ${email}, we've sent reset instructions.`); } catch (ex) { setError(ex.message); } finally { setLoading(false); }
  };
  const reset = async (pw) => {
    setLoading(true); setError('');
    try { await mockApi.resetPassword('ok', pw); setScreen('login'); setInfo(''); } catch (ex) { setError(ex.message); } finally { setLoading(false); }
  };
  const changePw = async (pw) => {
    setLoading(true); setError('');
    try { await mockApi.resetPassword('ok', pw); setScreen('done'); } catch (ex) { setError(ex.message); } finally { setLoading(false); }
  };
  const altMethod = (method, email) => {
    const map = {
      magic: `We've sent a one-tap sign-in link to ${email || 'your email'}.`,
      passkey: 'Touch ID / passkey prompt would appear here.',
      phone: 'We sent a 6-digit code to your phone.',
      qr: 'Scan the code above with the Scripe mobile app.',
      sso: 'Enter your workspace identifier to continue with SSO.',
    };
    setError(''); setInfo(map[method] || '');
  };
  const sendMagic = async (email) => {
    setLoading(true); setError('');
    try { await mockApi.sendMagic(email); setIdentifier(email); setScreen('magic-sent'); } catch (ex) { setError(ex.message); } finally { setLoading(false); }
  };
  const usePasskey = async (email) => {
    setLoading(true); setError('');
    try { finish(await mockApi.usePasskey(email)); } catch (ex) { setError(ex.message); } finally { setLoading(false); }
  };
  const sendPhone = async (email) => {
    setLoading(true); setError('');
    try { await mockApi.sendPhone(email); setIdentifier(email); setScreen('phone-otp'); } catch (ex) { setError(ex.message); } finally { setLoading(false); }
  };
  const verifyPhone = async (code) => {
    setLoading(true); setError('');
    try { finish(await mockApi.verifyPhone(code)); } catch (ex) { setError(ex.message); } finally { setLoading(false); }
  };
  const ssoStart = async (ws) => {
    setLoading(true); setError('');
    try { finish(await mockApi.ssoStart(ws)); } catch (ex) { setError(ex.message); } finally { setLoading(false); }
  };
  const qrApprove = async () => {
    setLoading(true); setError('');
    try { finish(await mockApi.qrApprove()); } catch (ex) { setError(ex.message); } finally { setLoading(false); }
  };
  const signOut = () => { mockApi.reset(); setUser(null); setIdentifier(''); setPassword(''); go('login'); };

  return { screen, loading, error, info, workspaces, identifier, user, lockSeconds, go, login, selectWorkspace, verify2FA, forgot, reset, changePw, altMethod, sendMagic, usePasskey, sendPhone, verifyPhone, ssoStart, qrApprove, signOut };
}

// ───────── Stage ─────────
function VaultStage() {
  const { tokens } = useScripeTheme();
  const { dir } = useScripeLang();
  const flow = useVaultFlow();
  const [narrow, setNarrow] = React.useState(
    typeof window !== 'undefined' ? window.innerWidth < 880 : false
  );
  React.useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 880);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const rightColumn =
    flow.screen === 'login' ? <VaultCard flow={flow} /> :
    flow.screen === 'twofactor' ? <VaultCardShell label="2FA"><TwoFactorScreen flow={flow} /></VaultCardShell> :
    flow.screen === 'workspace' ? <VaultCardShell label="Workspace"><WorkspaceScreen flow={flow} /></VaultCardShell> :
    flow.screen === 'forgot' ? <VaultCardShell label="Forgot"><ForgotScreen flow={flow} /></VaultCardShell> :
    flow.screen === 'magic-sent' ? <VaultCardShell label="Magic link"><MagicSentScreen flow={flow} /></VaultCardShell> :
    flow.screen === 'phone-otp' ? <VaultCardShell label="Phone OTP"><PhoneOtpScreen flow={flow} /></VaultCardShell> :
    flow.screen === 'reset' ? <VaultCardShell label="Reset"><NewPasswordScreen flow={flow} mode="reset" /></VaultCardShell> :
    flow.screen === 'changepw' ? <VaultCardShell label="Change password"><NewPasswordScreen flow={flow} mode="changepw" /></VaultCardShell> :
    flow.screen === 'done' ? <VaultCardShell label="Done"><DoneScreen flow={flow} /></VaultCardShell> : null;

  return (
    <div
      data-screen-label="Scripe Auth"
      dir={dir}
      style={{
        width: '100%',
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
        background: tokens.bgGrad,
        color: tokens.text,
        fontFamily: 'var(--sx-font)',
        transition: 'background .35s ease, color .35s ease',
      }}
    >
      <VaultBackground />
      <SxToolbar />

      {flow.screen === 'signup' ? (
        <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '88px 20px 40px' }}>
          <SignupWizard flow={flow} />
        </div>
      ) : (
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            minHeight: '100vh',
            display: 'grid',
            gridTemplateColumns: narrow ? '1fr' : 'minmax(0, 1fr) min(500px, 48%)',
            gap: 0,
          }}
        >
          {!narrow && <VaultHero />}
          {narrow && (
            <div style={{ padding: '88px 20px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
              <ScripeLockup size={28} color={tokens.text} glow />
              <div style={{ transform: 'scale(.55)', transformOrigin: 'center' }}>
                <VaultLogoBlock />
              </div>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: narrow ? '0 20px 40px' : '56px 40px 56px 0' }}>
            <div key={flow.screen} className="sx-screen" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
              {rightColumn}
            </div>
          </div>
        </div>
      )}
      <VaultTestPanel />
    </div>
  );
}

// ───────── Dev test panel — exercise every scenario by hand ─────────
function VaultTestPanel() {
  const { tokens } = useScripeTheme();
  const [open, setOpen] = React.useState(false);
  const cfg = window.SCRIPE_CONFIG || { mode: 'platform' };

  // In tenant mode, compute whether each identifier resolves WITHIN this tenant.
  const resolvesInTenant = (id) => {
    if (cfg.mode !== 'tenant') return null;
    const v = (id || '').toLowerCase();
    if (window.isEmail(v)) return window.workspacesForEmail(v).some((w) => w.tenantId === cfg.tenantId);
    const u = (window.USERS || {})[v];
    return !!u && u.tenantId === cfg.tenantId;
  };

  return (
    <div style={{ position: 'absolute', bottom: 18, insetInlineStart: 18, zIndex: 40, fontFamily: 'var(--sx-mono)' }}>
      <button onClick={() => setOpen(!open)} style={{
        display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 12px',
        background: tokens.chipBg, border: `1px solid ${tokens.chipBorder}`, borderRadius: 10,
        color: tokens.textMute, fontSize: 11, letterSpacing: '.1em', textTransform: 'uppercase',
        cursor: 'pointer', backdropFilter: 'blur(12px)', fontFamily: 'inherit',
      }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: tokens.successDot, boxShadow: `0 0 6px ${tokens.successDot}` }} />
        Test accounts {open ? '▾' : '▸'}
      </button>
      {open && (
        <div className="sx-rise" style={{ marginTop: 8, width: 332, maxWidth: '86vw', padding: 14, background: tokens.cardBg, border: `1px solid ${tokens.cardBorder}`, borderRadius: 14, boxShadow: tokens.cardShadow, backdropFilter: 'blur(24px)' }}>
          <div style={{ fontSize: 11, color: tokens.textMute, marginBottom: 10, lineHeight: 1.5 }}>
            Surface: <strong style={{ color: tokens.accentText }}>{cfg.mode === 'tenant' ? `tenant · ${cfg.tenantName}` : 'platform'}</strong><br />
            Password for all: <strong style={{ color: tokens.text }}>password</strong>
          </div>
          {cfg.mode === 'tenant' && (
            <div style={{ fontSize: 10, color: tokens.textFaint, lineHeight: 1.5, marginBottom: 10, paddingBottom: 10, borderBottom: `1px solid ${tokens.divider}` }}>
              This page validates <strong style={{ color: tokens.textMute }}>only {cfg.tenantName} users</strong>. Accounts from other workspaces return “Incorrect credentials”.
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, maxHeight: 240, overflowY: 'auto' }}>
            {TEST_ACCOUNTS.map((a) => {
              const inT = resolvesInTenant(a.id);
              return (
                <div key={a.id} style={{ fontSize: 11, lineHeight: 1.45 }}>
                  <div style={{ color: tokens.accentText, display: 'flex', gap: 6, alignItems: 'baseline' }}>
                    {cfg.mode === 'tenant' && a.kind !== 'either' && (
                      <span title={inT ? 'works in this tenant' : 'other tenant → invalid'} style={{ color: inT ? tokens.successDot : '#FCA5A5' }}>{inT ? '✓' : '✗'}</span>
                    )}
                    <span style={{ fontSize: 9, color: tokens.textFaint, textTransform: 'uppercase' }}>{a.kind}</span>
                    <span>{a.id}</span>
                  </div>
                  <div style={{ color: tokens.textFaint }}>
                    {cfg.mode === 'tenant' && a.kind !== 'either'
                      ? (inT ? `Signs into ${cfg.tenantName}` : 'Belongs to another workspace → invalid credentials')
                      : a.note}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 12, fontSize: 10, color: tokens.textFaint, lineHeight: 1.5 }}>
            2FA code <strong style={{ color: tokens.textMute }}>123456</strong> · backup <strong style={{ color: tokens.textMute }}>ABCD-1234</strong> · phone <strong style={{ color: tokens.textMute }}>123456</strong> · promo <strong style={{ color: tokens.textMute }}>LAUNCH50</strong>
          </div>
        </div>
      )}
    </div>
  );
}

function ScripeVaultApp() {
  return (
    <ScripeProvider>
      <VaultStage />
    </ScripeProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<ScripeVaultApp />);
