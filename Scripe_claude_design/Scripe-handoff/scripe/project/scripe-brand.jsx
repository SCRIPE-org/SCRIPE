// scripe-brand.jsx — Scripe brand primitives.
// ScripeMark   : SVG hexagonal angular-S monogram with brand gradient
// ScripeWordmark: tracking-tight wordmark
// ScripeLockup : mark + wordmark
// SxIcon       : utility icons used in the auth UI

// One-time font + keyframes
if (typeof document !== 'undefined' && !document.getElementById('scripe-brand-css')) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href =
    'https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Cairo:wght@400;500;600;700;800&display=swap';
  document.head.appendChild(link);

  const s = document.createElement('style');
  s.id = 'scripe-brand-css';
  s.textContent = `
    :root {
      --sx-font: 'Geist', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
      --sx-mono: 'Geist Mono', 'JetBrains Mono', ui-monospace, monospace;
    }
    html[lang="ar"] body, html[dir="rtl"] body {
      font-family: 'Cairo', 'Geist', sans-serif;
    }
    html[lang="ar"] .sx-mono, html[dir="rtl"] .sx-mono {
      font-family: 'Cairo', 'Geist Mono', monospace;
      letter-spacing: 0 !important;
    }
    @keyframes sxBreathe { 0%,100% { opacity:.55; transform:scale(1) } 50% { opacity:1; transform:scale(1.05) } }
    @keyframes sxFloat   { 0%,100% { transform:translateY(0) }      50% { transform:translateY(-8px) } }
    @keyframes sxDrift   { 0%,100% { transform:translate(0,0) }
                           33%     { transform:translate(22px,-18px) }
                           66%     { transform:translate(-18px,22px) } }
    @keyframes sxScan    { 0% { transform:translateY(-100%) } 100% { transform:translateY(100%) } }
    @keyframes sxSpin    { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }
    .sx-spin-slow { animation: sxSpin 120s linear infinite; }

    /* ── Motion system (see motion.md) ── */
    @keyframes sxScreenIn { from { opacity:0; transform:translateY(10px) scale(.985) } to { opacity:1; transform:none } }
    @keyframes sxScreenInRTL { from { opacity:0; transform:translateY(10px) scale(.985) } to { opacity:1; transform:none } }
    @keyframes sxRise     { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:none } }
    @keyframes sxFadeIn   { from { opacity:0 } to { opacity:1 } }
    @keyframes sxShake    { 10%,90% { transform:translateX(-1px) } 20%,80% { transform:translateX(2px) } 30%,50%,70% { transform:translateX(-4px) } 40%,60% { transform:translateX(4px) } }
    @keyframes sxPop      { 0% { transform:scale(.6); opacity:.4 } 60% { transform:scale(1.12) } 100% { transform:scale(1); opacity:1 } }
    @keyframes sxCheck    { from { stroke-dashoffset:48 } to { stroke-dashoffset:0 } }
    @keyframes sxRingPop  { 0% { transform:scale(.4); opacity:0 } 60% { transform:scale(1.08); opacity:1 } 100% { transform:scale(1) } }
    @keyframes sxBtnSheen { 0% { transform:translateX(-130%) } 100% { transform:translateX(130%) } }
    @keyframes sxSpin1    { from { transform:rotate(0) } to { transform:rotate(360deg) } }
    .sx-spin1 { animation: sxSpin1 .8s linear infinite; }
    .sx-screen { animation: sxScreenIn .42s cubic-bezier(.22,.61,.36,1) both; }
    .sx-rise   { animation: sxRise .5s cubic-bezier(.22,.61,.36,1) both; }
    .sx-shake  { animation: sxShake .5s cubic-bezier(.36,.07,.19,.97) both; }
    .sx-pop    { animation: sxPop .32s cubic-bezier(.22,1.2,.36,1) both; }
    .sx-stagger > * { animation: sxRise .5s cubic-bezier(.22,.61,.36,1) both; }
    .sx-stagger > *:nth-child(1) { animation-delay:.04s }
    .sx-stagger > *:nth-child(2) { animation-delay:.10s }
    .sx-stagger > *:nth-child(3) { animation-delay:.16s }
    .sx-stagger > *:nth-child(4) { animation-delay:.22s }
    .sx-stagger > *:nth-child(5) { animation-delay:.28s }
    .sx-stagger > *:nth-child(6) { animation-delay:.34s }
    .sx-stagger > *:nth-child(7) { animation-delay:.40s }
    @media (prefers-reduced-motion: reduce) {
      .sx-screen, .sx-rise, .sx-shake, .sx-pop, .sx-stagger > *, .sx-spin-slow, .sx-spin1 { animation: none !important; }
      [style*="sxDrift"], [style*="sxFloat"], [style*="sxBreathe"], [style*="sxScan"] { animation: none !important; }
    }
  `;
  document.head.appendChild(s);
}

// === ScripeMark =============================================================
// Angular hexagonal "S" with the brand gradient.
// Hexagon: flat top/bottom, pointed left/right; viewBox 120x140.
// The S is built as three hooks (top, middle, bottom) inside the hex.
function ScripeMark({ size = 64, glow = false, style, variant = 'gradient' }) {
  const uid = React.useId().replace(/:/g, '');
  const gFill = `sx-g-${uid}`;
  const gDepth = `sx-gd-${uid}`;
  const gShine = `sx-gs-${uid}`;

  // Hexagon outer (viewBox 120 x 140; hex extends 6→114 x, 10→130 y)
  const hexOuter =
    'M 60 6 L 114 36 L 114 104 L 60 134 L 6 104 L 6 36 Z';

  // The "S" — built as a single filled compound path.
  // Top hook: a chunky ⌐ shape that runs along the top of the hex.
  // Mid bar : a horizontal slice across the middle.
  // Bottom  : ⌐-mirrored along the bottom.
  // Drawn in coords matching the hex bounds.
  const sPath = `
    M 28 36
    L 92 36
    L 92 56
    L 78 56
    L 78 50
    L 42 50
    L 42 64
    L 92 64
    L 92 104
    L 28 104
    L 28 84
    L 42 84
    L 42 90
    L 78 90
    L 78 76
    L 28 76
    Z
  `;

  // Depth side (offset down-right, darker shade) — creates 3D illusion
  const depthOffset = 3;
  const sPathDepth = `
    M ${28 + depthOffset} ${36 + depthOffset}
    L ${92 + depthOffset} ${36 + depthOffset}
    L ${92 + depthOffset} ${56 + depthOffset}
    L ${78 + depthOffset} ${56 + depthOffset}
    L ${78 + depthOffset} ${50 + depthOffset}
    L ${42 + depthOffset} ${50 + depthOffset}
    L ${42 + depthOffset} ${64 + depthOffset}
    L ${92 + depthOffset} ${64 + depthOffset}
    L ${92 + depthOffset} ${104 + depthOffset}
    L ${28 + depthOffset} ${104 + depthOffset}
    L ${28 + depthOffset} ${84 + depthOffset}
    L ${42 + depthOffset} ${84 + depthOffset}
    L ${42 + depthOffset} ${90 + depthOffset}
    L ${78 + depthOffset} ${90 + depthOffset}
    L ${78 + depthOffset} ${76 + depthOffset}
    L ${28 + depthOffset} ${76 + depthOffset}
    Z
  `;

  const filter = glow
    ? 'drop-shadow(0 0 16px rgba(168,85,247,.55)) drop-shadow(0 0 36px rgba(59,130,246,.40))'
    : undefined;

  return (
    <svg
      width={size}
      height={(size * 140) / 120}
      viewBox="0 0 120 140"
      style={{ display: 'block', filter, ...style }}
      aria-label="Scripe"
    >
      <defs>
        <linearGradient id={gFill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="35%" stopColor="#A855F7" />
          <stop offset="65%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
        <linearGradient id={gDepth} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4C1D95" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={gShine} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,.55)" />
          <stop offset="40%" stopColor="rgba(255,255,255,.10)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>

      {/* Hex frame: thin gradient stroke for the cage feel */}
      <path
        d={hexOuter}
        fill="none"
        stroke={variant === 'mono' ? 'currentColor' : `url(#${gFill})`}
        strokeWidth="2.5"
        strokeLinejoin="round"
        opacity="0.55"
      />
      {/* Inner hex echo for depth */}
      <path
        d={hexOuter}
        fill="none"
        stroke={variant === 'mono' ? 'currentColor' : `url(#${gFill})`}
        strokeWidth="1"
        strokeLinejoin="round"
        opacity="0.18"
        transform="scale(.94) translate(3.8 4.4)"
      />

      {/* Depth layer behind */}
      <path
        d={sPathDepth}
        fill={variant === 'mono' ? 'currentColor' : `url(#${gDepth})`}
        opacity={variant === 'mono' ? 0.35 : 0.85}
      />
      {/* Main S */}
      <path
        d={sPath}
        fill={variant === 'mono' ? 'currentColor' : `url(#${gFill})`}
      />
      {/* Top-edge shine */}
      <path d={sPath} fill={`url(#${gShine})`} opacity="0.6" />
    </svg>
  );
}

// === Wordmark =============================================================
function ScripeWordmark({ size = 22, color, tracking = '-0.02em', style }) {
  return (
    <span
      style={{
        fontFamily: 'var(--sx-font)',
        fontSize: size,
        fontWeight: 700,
        color: color || 'currentColor',
        letterSpacing: tracking,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      Scripe
    </span>
  );
}

function ScripeLockup({ size = 28, color, glow = false, gap = 10, style }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap, ...style }}>
      <ScripeMark size={size} glow={glow} />
      <ScripeWordmark size={size * 0.95} color={color} />
    </div>
  );
}

// === Utility icons ========================================================
function SxIcon({ kind, size = 18, style }) {
  const s = { width: size, height: size, display: 'block', ...style };
  switch (kind) {
    case 'google':
      return (
        <svg {...s} viewBox="0 0 24 24">
          <path fill="#FFC107" d="M21.8 10.2H12v3.9h5.6c-.5 2.6-2.7 4-5.6 4-3.4 0-6.1-2.7-6.1-6.1S8.6 5.9 12 5.9c1.5 0 2.9.5 4 1.5l2.9-2.9C17 2.8 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4 9.6-9.7 0-.7-.1-1.4-.2-2.1z"/>
          <path fill="#FF3D00" d="M3.2 7.3l3.2 2.3C7.3 7.7 9.5 6 12 6c1.5 0 2.9.5 4 1.4l2.9-2.9C17 2.8 14.6 2 12 2 8.1 2 4.8 4.1 3.2 7.3z"/>
          <path fill="#4CAF50" d="M12 22c2.5 0 4.8-.9 6.6-2.5l-3-2.5c-.9.7-2.1 1.1-3.6 1.1-2.8 0-5.2-1.8-6-4.3l-3.2 2.5C4.6 19.8 8 22 12 22z"/>
          <path fill="#1976D2" d="M21.8 10.2H12v3.9h5.6c-.3 1.3-1 2.3-2.1 3l3 2.5c1.7-1.6 2.7-4 2.7-7.3 0-.7-.1-1.4-.4-2.1z"/>
        </svg>
      );
    case 'microsoft':
      return (
        <svg {...s} viewBox="0 0 24 24">
          <path fill="#F25022" d="M2 2h9.5v9.5H2z"/>
          <path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z"/>
          <path fill="#00A4EF" d="M2 12.5h9.5V22H2z"/>
          <path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z"/>
        </svg>
      );
    case 'apple':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.05 12.51c0-2.27 1.85-3.35 1.94-3.4-1.06-1.55-2.7-1.76-3.29-1.79-1.4-.14-2.74.83-3.45.83-.72 0-1.81-.81-2.99-.79-1.53.02-2.96.9-3.74 2.27-1.6 2.78-.41 6.88 1.14 9.13.76 1.1 1.66 2.34 2.84 2.3 1.15-.05 1.58-.74 2.97-.74 1.39 0 1.78.74 2.99.71 1.24-.02 2.02-1.12 2.78-2.22.88-1.27 1.24-2.51 1.26-2.58-.03-.01-2.41-.93-2.45-3.67zM14.91 6.07c.62-.75 1.04-1.79.92-2.84-.89.04-1.97.6-2.61 1.34-.57.66-1.08 1.73-.94 2.75 1 .07 2.01-.51 2.63-1.25z"/>
        </svg>
      );
    case 'saml':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-4z"/>
          <path d="M9 12l2 2 4-4"/>
        </svg>
      );
    case 'passkey':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="8" cy="10" r="3"/>
          <path d="M11 13l8-8M15 9l3-3M17 11l2-2"/>
          <path d="M14 14a4 4 0 0 1-8 0"/>
        </svg>
      );
    case 'phone':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="7" y="2" width="10" height="20" rx="2"/>
          <path d="M11 18h2"/>
        </svg>
      );
    case 'qr':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7"/>
          <rect x="14" y="3" width="7" height="7"/>
          <rect x="3" y="14" width="7" height="7"/>
          <path d="M14 14h3v3h-3zM20 14v3M14 20h3M17 17v4M20 20v1"/>
        </svg>
      );
    case 'magic':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M14 4l-9 9 3 3 9-9-3-3z"/>
          <path d="M18 8l2 2M3 17l4 4M17 3l1 1M21 13l1 1"/>
        </svg>
      );
    case 'sun':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
        </svg>
      );
    case 'moon':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>
        </svg>
      );
    case 'shield':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="M9 12l2 2 4-4"/>
        </svg>
      );
    case 'building':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M3 9h18M9 21V9M15 21V9"/>
        </svg>
      );
    case 'bolt':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/>
        </svg>
      );
    case 'globe':
      return (
        <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9"/>
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>
        </svg>
      );
    default:
      return null;
  }
}

Object.assign(window, { ScripeMark, ScripeWordmark, ScripeLockup, SxIcon });
