// scripe-auth-forms.jsx — shared form primitives + the auth screens.
// Primitives bake in the RTL fix (box-sizing:border-box, logical padding).
// Screens are presentational; they receive a `flow` object for actions/state.

// ───────── Primitives ─────────
function Eyebrow({ children, color }) {
  const { tokens } = useScripeTheme();
  return (
    <div className="sx-mono" style={{
      fontSize: 11, fontFamily: 'var(--sx-mono)', letterSpacing: '.2em',
      color: color || tokens.accentText, textTransform: 'uppercase',
    }}>{children}</div>
  );
}

function Field({ label, type = 'text', value, onChange, placeholder, error, trailing, autoFocus, dir, onKeyDown, inputMode, autoComplete, status }) {
  const { tokens } = useScripeTheme();
  const [focus, setFocus] = React.useState(false);
  const borderColor = error ? '#F87171' : focus ? tokens.fieldBorderFocus : tokens.fieldBorder;
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 7, position: 'relative' }}>
      {label && <span className="sx-mono" style={{
        fontSize: 11, fontFamily: 'var(--sx-mono)', letterSpacing: '.15em',
        color: error ? '#F87171' : focus ? tokens.accentText : tokens.textMute,
        textTransform: 'uppercase', transition: 'color .15s',
      }}>{label}</span>}
      <div style={{
        position: 'relative', background: focus ? tokens.fieldBgFocus : tokens.fieldBg,
        border: `1px solid ${borderColor}`, borderRadius: 12,
        boxShadow: focus && !error ? `${tokens.fieldRing}, ${tokens.fieldInnerHi}` : tokens.fieldInnerHi,
        transition: 'all .15s',
      }}>
        <input
          type={type} value={value} onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          placeholder={placeholder} autoFocus={autoFocus} dir={dir || 'auto'}
          onKeyDown={onKeyDown} inputMode={inputMode} autoComplete={autoComplete}
          style={{
            width: '100%', boxSizing: 'border-box', background: 'transparent', border: 0, outline: 0,
            padding: '14px 16px', paddingInlineEnd: trailing ? 64 : 16,
            color: tokens.text, fontSize: 15, fontFamily: 'inherit',
          }}
        />
        {trailing && <div style={{ position: 'absolute', insetInlineEnd: 8, top: '50%', transform: 'translateY(-50%)' }}>{trailing}</div>}
        {status === 'ok' && <span style={{ position: 'absolute', insetInlineEnd: 14, top: '50%', transform: 'translateY(-50%)', color: tokens.successDot }}>✓</span>}
        {status === 'checking' && <span style={{ position: 'absolute', insetInlineEnd: 14, top: '50%', transform: 'translateY(-50%)', color: tokens.textFaint, fontSize: 12 }} className="sx-spin-slow">◠</span>}
      </div>
      {error && <span style={{ fontSize: 12, color: '#F87171', lineHeight: 1.4 }}>{error}</span>}
    </label>
  );
}

function PwToggle({ show, onClick }) {
  const { tokens } = useScripeTheme();
  return (
    <button type="button" onClick={onClick} className="sx-mono" style={{
      padding: '6px 10px', fontSize: 11, fontFamily: 'var(--sx-mono)', background: 'transparent',
      border: 0, color: tokens.accentText, cursor: 'pointer', letterSpacing: '.1em', textTransform: 'uppercase',
    }}>{show ? 'hide' : 'show'}</button>
  );
}

function PasswordField({ label, value, onChange, error, autoComplete, autoFocus, showStrength }) {
  const { tokens } = useScripeTheme();
  const [show, setShow] = React.useState(false);
  const st = showStrength ? V.passwordStrength(value) : null;
  const colors = ['#52525B', '#F87171', '#FBBF24', '#A3E635', tokens.successDot];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      <Field label={label} type={show ? 'text' : 'password'} value={value} onChange={onChange}
        placeholder="••••••••••••" dir="ltr" error={error} autoComplete={autoComplete} autoFocus={autoFocus}
        trailing={<PwToggle show={show} onClick={() => setShow(!show)} />} />
      {showStrength && value && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, display: 'flex', gap: 4 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < st.score ? colors[st.score] : 'rgba(255,255,255,.10)', transition: 'background .2s' }} />
            ))}
          </div>
          <span className="sx-mono" style={{ fontSize: 10, color: colors[st.score], letterSpacing: '.1em', minWidth: 64, textAlign: 'end' }}>{st.label}</span>
        </div>
      )}
    </div>
  );
}

function OtpInput({ value, onChange, length = 6, onComplete, disabled }) {
  const { tokens } = useScripeTheme();
  const refs = React.useRef([]);
  const chars = value.padEnd(length).split('').slice(0, length);
  const setChar = (i, c) => {
    const arr = value.padEnd(length).split('').slice(0, length);
    arr[i] = c.replace(/\D/g, '').slice(-1) || ' ';
    const next = arr.join('').replace(/\s+$/, '');
    onChange(next.trimEnd());
    if (c && i < length - 1) refs.current[i + 1]?.focus();
    if (next.replace(/\s/g, '').length === length) onComplete && onComplete(next);
  };
  return (
    <div dir="ltr" style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
      {Array.from({ length }).map((_, i) => (
        <React.Fragment key={i}>
          <input
            ref={(el) => (refs.current[i] = el)}
            value={chars[i].trim()} disabled={disabled}
            onChange={(e) => setChar(i, e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Backspace' && !chars[i].trim() && i > 0) refs.current[i - 1]?.focus(); }}
            inputMode="numeric" maxLength={1} autoFocus={i === 0}
            className={chars[i].trim() ? 'sx-pop' : ''}
            style={{
              width: 46, height: 56, textAlign: 'center', fontSize: 22, fontWeight: 600, boxSizing: 'border-box',
              color: tokens.text, background: tokens.fieldBg,
              border: `1px solid ${chars[i].trim() ? tokens.fieldBorderFocus : tokens.fieldBorder}`,
              borderRadius: 12, outline: 'none', fontFamily: 'var(--sx-mono)', transition: 'border-color .15s',
            }}
          />
          {i === 2 && <span style={{ alignSelf: 'center', color: tokens.textFaint, fontSize: 20 }}>–</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

function Checkbox({ checked, onChange, children }) {
  const { tokens } = useScripeTheme();
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: tokens.textMute, fontSize: 13 }}>
      <span onClick={() => onChange(!checked)} style={{
        width: 18, height: 18, borderRadius: 5, flexShrink: 0,
        background: checked ? `linear-gradient(135deg, ${SCRIPE_BRAND.purple}, ${SCRIPE_BRAND.blue})` : 'transparent',
        border: `1px solid ${checked ? 'transparent' : tokens.fieldBorder}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {checked && <svg width="11" height="11" viewBox="0 0 10 10" fill="none"><path d="M2 5l2 2 4-4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></svg>}
      </span>
      <span>{children}</span>
    </label>
  );
}

function Banner({ kind = 'error', children }) {
  const { tokens } = useScripeTheme();
  const map = {
    error: { bg: 'rgba(248,113,113,.10)', border: 'rgba(248,113,113,.30)', color: '#FCA5A5' },
    info: { bg: tokens.accentSoft, border: tokens.accentSoftBorder, color: tokens.accentText },
    success: { bg: 'rgba(16,185,129,.10)', border: 'rgba(16,185,129,.30)', color: '#6EE7B7' },
  };
  const c = map[kind];
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} style={{
      padding: '12px 14px', borderRadius: 12, background: c.bg, border: `1px solid ${c.border}`,
      color: c.color, fontSize: 13, lineHeight: 1.5, display: 'flex', gap: 10, alignItems: 'flex-start',
    }}>{children}</div>
  );
}

function PrimaryButton({ loading, disabled, children, onClick, type = 'button' }) {
  const { tokens } = useScripeTheme();
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} style={{
      padding: '14px 16px', borderRadius: 12, background: tokens.primaryBtnBg, border: 0, color: '#fff',
      fontSize: 15, fontWeight: 600, fontFamily: 'inherit', cursor: disabled || loading ? 'default' : 'pointer',
      position: 'relative', overflow: 'hidden', boxShadow: tokens.primaryBtnShadow,
      opacity: disabled && !loading ? 0.5 : 1, transition: 'opacity .15s, transform .1s',
    }}
      onMouseDown={(e) => { if (!disabled && !loading) e.currentTarget.style.transform = 'scale(.985)'; }}
      onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}>
      <span style={{ position: 'absolute', inset: 0, background: tokens.primaryBtnShine, pointerEvents: 'none' }} />
      <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        {loading && <span className="sx-spin1" style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%' }} />}
        {children}
      </span>
    </button>
  );
}

function LinkBtn({ children, onClick, color }) {
  const { tokens } = useScripeTheme();
  return <button type="button" onClick={onClick} style={{ background: 'transparent', border: 0, color: color || tokens.accentText, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit', padding: 0 }}>{children}</button>;
}

Object.assign(window, { Eyebrow, Field, PasswordField, OtpInput, Checkbox, Banner, PrimaryButton, LinkBtn });
