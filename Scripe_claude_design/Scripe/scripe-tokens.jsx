// scripe-tokens.jsx — Theme tokens, i18n, and login state.
// Brand: Scripe — purple (#7C3AED) → indigo → blue (#3B82F6), cyan accent.

// === Translations =========================================================
// Source-of-truth strings copied from NEXORA-Frontend/src/modules/auth/locales
// (auth.en.ts + auth.ar.ts), with a few login-shell-only additions.

const SCRIPE_I18N = {
  en: {
    // chrome
    languageToggle: 'العربية',
    themeLight: 'Light',
    themeDark: 'Dark',
    // brand
    brandName: 'Scripe',
    tagline: 'Unify. Manage. Grow.',
    // hero
    secureBadge: 'Secure access · v4.2',
    signInTo: 'Sign in to',
    headline1: 'Manage. Secure.',
    headline2: 'Scale.',
    subtitle:
      'The enterprise platform trusted by industry leaders to manage operations, secure data, and scale organizations effortlessly.',
    featureSecurity: 'Enterprise security',
    featureMultiTenant: 'Multi-tenant',
    featureRealtime: 'Real-time analytics',
    soc2: 'SOC 2 Type II',
    hipaa: 'HIPAA',
    iso: 'ISO 27001',
    gdpr: 'GDPR',
    // card
    stepLabel: 'STEP 01 · IDENTIFY',
    welcomeBack: 'Welcome back!',
    pleaseLogin: 'Please sign in to continue',
    username: 'Username or Email',
    usernamePlaceholder: 'name@company.com or username',
    password: 'Password',
    passwordPlaceholder: '••••••••••••',
    show: 'show',
    hide: 'hide',
    staySignedIn: 'Stay signed in',
    forgotPassword: 'Forgot password?',
    signIn: 'Sign In',
    sendMagicLink: 'Send magic link',
    usePasskey: 'Use passkey',
    refreshCode: 'Refresh code',
    continueWithSso: 'Continue with SSO',
    orDifferentMethod: 'or use a different method',
    orContinueWith: 'OR CONTINUE WITH',
    newHere: 'New here?',
    createWorkspace: 'Create a workspace',
    needAccount: 'Contact your workspace admin for access.',
    systemsOperational: 'systems · operational',
    // methods
    methodPassword: 'Password',
    methodPasskey: 'Passkey',
    methodMagic: 'Magic link',
    methodPhone: 'Phone OTP',
    methodQr: 'QR code',
    methodSso: 'Enterprise SSO',
    // method panels
    code6: '6-digit code',
    codePlaceholder: '• • • • • •',
    magicHint: "We'll email you a one-tap sign-in link. Expires in 10 minutes.",
    passkeyHint: 'Use your device passkey · Touch / Face ID. No password needed.',
    qrTitle: 'Scan from the Scripe app',
    qrHint: 'Open Scripe Mobile → Profile → Sign in another device.',
    workspaceIdent: 'Workspace identifier',
    workspacePlaceholder: 'acme.scripe.app',
    // sso
    google: 'Google',
    microsoft: 'Microsoft',
    apple: 'Apple',
  },
  ar: {
    languageToggle: 'English',
    themeLight: 'فاتح',
    themeDark: 'داكن',
    brandName: 'Scripe',
    tagline: 'وحّد. أدِر. نمِّ.',
    secureBadge: 'وصول آمن · الإصدار 4.2',
    signInTo: 'سجّل الدخول إلى',
    headline1: 'أدِر. أمّن.',
    headline2: 'وسّع.',
    subtitle:
      'المنصة المؤسسية التي يثق بها قادة الصناعة لإدارة العمليات وتأمين البيانات وتوسيع نطاق المؤسسات بسهولة.',
    featureSecurity: 'أمان مؤسسي',
    featureMultiTenant: 'متعدد المستأجرين',
    featureRealtime: 'تحليلات فورية',
    soc2: 'SOC 2 Type II',
    hipaa: 'HIPAA',
    iso: 'ISO 27001',
    gdpr: 'GDPR',
    stepLabel: 'الخطوة 01 · التعريف',
    welcomeBack: 'أهلاً بعودتك!',
    pleaseLogin: 'يرجى تسجيل الدخول للمتابعة',
    username: 'اسم المستخدم أو البريد الإلكتروني',
    usernamePlaceholder: 'name@company.com أو اسم المستخدم',
    password: 'كلمة المرور',
    passwordPlaceholder: '••••••••••••',
    show: 'إظهار',
    hide: 'إخفاء',
    staySignedIn: 'أبقني مسجلاً',
    forgotPassword: 'نسيت كلمة المرور؟',
    signIn: 'دخول',
    sendMagicLink: 'إرسال الرابط السحري',
    usePasskey: 'استخدام مفتاح المرور',
    refreshCode: 'تحديث الرمز',
    continueWithSso: 'متابعة عبر SSO',
    orDifferentMethod: 'أو استخدم طريقة أخرى',
    orContinueWith: 'أو تابع عبر',
    newHere: 'جديد هنا؟',
    createWorkspace: 'أنشئ مساحة عمل',
    needAccount: 'تواصل مع مسؤول مساحة العمل للحصول على صلاحية الوصول.',
    systemsOperational: 'الأنظمة · تعمل',
    methodPassword: 'كلمة المرور',
    methodPasskey: 'مفتاح المرور',
    methodMagic: 'رابط سحري',
    methodPhone: 'رمز عبر الهاتف',
    methodQr: 'رمز QR',
    methodSso: 'دخول مؤسسي',
    code6: 'رمز من 6 أرقام',
    codePlaceholder: '• • • • • •',
    magicHint: 'سنرسل لك رابط تسجيل دخول بنقرة واحدة. صالح لمدة 10 دقائق.',
    passkeyHint: 'استخدم مفتاح جهازك · Touch / Face ID. دون كلمة مرور.',
    qrTitle: 'امسح الرمز من تطبيق Scripe',
    qrHint: 'افتح تطبيق Scripe ← الملف الشخصي ← تسجيل الدخول من جهاز آخر.',
    workspaceIdent: 'معرّف مساحة العمل',
    workspacePlaceholder: 'acme.scripe.app',
    google: 'جوجل',
    microsoft: 'مايكروسوفت',
    apple: 'آبل',
  },
};

// === Brand palette ========================================================
const SCRIPE_BRAND = {
  purple: '#A855F7',    // top of gradient
  violet: '#7C3AED',    // brand primary
  indigo: '#6366F1',
  blue: '#3B82F6',
  blueDeep: '#1D4ED8',
  cyan: '#22D3EE',      // accent / glow bottom
  cyanSoft: '#67E8F9',
};

// === Theme tokens =========================================================
const SCRIPE_THEMES = {
  dark: {
    // surfaces
    bg: '#06060E',
    bgGrad:
      'radial-gradient(140% 90% at 25% 25%, #1A1140 0%, #0A0820 40%, #06060E 80%, #04040A 100%)',
    cardBg:
      'linear-gradient(180deg, rgba(20,12,46,.78), rgba(10,8,28,.85))',
    cardBorder: 'rgba(168,85,247,.22)',
    cardShadow:
      '0 30px 80px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.02), inset 0 1px 0 rgba(255,255,255,.07)',
    // fields
    fieldBg: 'rgba(255,255,255,.03)',
    fieldBgFocus: 'rgba(124,58,237,.06)',
    fieldBorder: 'rgba(255,255,255,.08)',
    fieldBorderFocus: 'rgba(168,85,247,.55)',
    fieldRing: '0 0 0 4px rgba(124,58,237,.18)',
    fieldInnerHi: 'inset 0 1px 0 rgba(255,255,255,.04)',
    // chips / sso
    chipBg: 'rgba(255,255,255,.03)',
    chipBgActive:
      'linear-gradient(180deg, rgba(168,85,247,.20), rgba(59,130,246,.10))',
    chipBorder: 'rgba(255,255,255,.08)',
    chipBorderActive: 'rgba(168,85,247,.55)',
    // text
    text: '#F5F2FF',
    textHeading: 'linear-gradient(180deg, #F5F2FF 0%, #C7B8F0 100%)',
    textMute: 'rgba(245,242,255,.62)',
    textFaint: 'rgba(245,242,255,.40)',
    textGhost: 'rgba(245,242,255,.30)',
    divider: 'rgba(255,255,255,.08)',
    // accents
    accent: SCRIPE_BRAND.purple,
    accentSoft: 'rgba(168,85,247,.10)',
    accentSoftBorder: 'rgba(168,85,247,.30)',
    accentText: '#C4B5FD',
    successDot: '#10B981',
    // primary cta — the brand gradient
    primaryBtnBg:
      'linear-gradient(180deg, #A855F7 0%, #7C3AED 40%, #4F46E5 75%, #3B82F6 100%)',
    primaryBtnShadow:
      '0 10px 30px rgba(124,58,237,.55), inset 0 1px 0 rgba(255,255,255,.28)',
    primaryBtnShine:
      'linear-gradient(180deg, rgba(255,255,255,.35), transparent 50%)',
    // ambient
    gridStroke: 'rgba(168,85,247,.05)',
    auroraA: 'rgba(168,85,247,.35)',
    auroraB: 'rgba(59,130,246,.30)',
    scanLine:
      'linear-gradient(180deg, transparent, rgba(168,85,247,.05), transparent)',
    particleDot: '#A855F7',
    particleDot2: '#3B82F6',
    particleDot3: '#F5F2FF',
    // The 3D logo PNG sits on the page; on dark it just shows.
    logoBlend: 'screen', // black BG of the PNG disappears via screen blend
    logoFilter: 'drop-shadow(0 0 60px rgba(168,85,247,.45)) drop-shadow(0 0 30px rgba(59,130,246,.30))',
  },
  light: {
    bg: '#F4F1FB',
    bgGrad:
      'radial-gradient(140% 90% at 25% 25%, #FFFFFF 0%, #F1ECFB 45%, #E4DAF6 80%, #D6C8EF 100%)',
    cardBg:
      'linear-gradient(180deg, rgba(255,255,255,.98), rgba(250,248,255,.96))',
    cardBorder: 'rgba(124,58,237,.18)',
    cardShadow:
      '0 30px 80px rgba(76,29,149,.12), 0 0 0 1px rgba(124,58,237,.04), inset 0 1px 0 rgba(255,255,255,.9)',
    fieldBg: 'rgba(124,58,237,.04)',
    fieldBgFocus: 'rgba(124,58,237,.08)',
    fieldBorder: 'rgba(76,29,149,.12)',
    fieldBorderFocus: SCRIPE_BRAND.violet,
    fieldRing: '0 0 0 4px rgba(124,58,237,.18)',
    fieldInnerHi: 'inset 0 1px 0 rgba(255,255,255,.7)',
    chipBg: 'rgba(124,58,237,.05)',
    chipBgActive:
      'linear-gradient(180deg, rgba(168,85,247,.18), rgba(59,130,246,.10))',
    chipBorder: 'rgba(76,29,149,.10)',
    chipBorderActive: SCRIPE_BRAND.violet,
    text: '#1A0F3D',
    textHeading: 'linear-gradient(180deg, #1A0F3D 0%, #4C1D95 100%)',
    textMute: 'rgba(26,15,61,.66)',
    textFaint: 'rgba(26,15,61,.42)',
    textGhost: 'rgba(26,15,61,.30)',
    divider: 'rgba(76,29,149,.10)',
    accent: SCRIPE_BRAND.violet,
    accentSoft: 'rgba(124,58,237,.08)',
    accentSoftBorder: 'rgba(124,58,237,.25)',
    accentText: '#6D28D9',
    successDot: '#059669',
    primaryBtnBg:
      'linear-gradient(180deg, #A855F7 0%, #7C3AED 40%, #4F46E5 75%, #3B82F6 100%)',
    primaryBtnShadow:
      '0 12px 30px rgba(124,58,237,.40), inset 0 1px 0 rgba(255,255,255,.45)',
    primaryBtnShine:
      'linear-gradient(180deg, rgba(255,255,255,.5), transparent 50%)',
    gridStroke: 'rgba(124,58,237,.06)',
    auroraA: 'rgba(168,85,247,.22)',
    auroraB: 'rgba(59,130,246,.18)',
    scanLine:
      'linear-gradient(180deg, transparent, rgba(124,58,237,.05), transparent)',
    particleDot: '#7C3AED',
    particleDot2: '#3B82F6',
    particleDot3: '#A855F7',
    // On light bg we cannot use screen blend (would erase the dark glass);
    // instead we pin the 3D logo to a dark glass orb behind it.
    logoBlend: 'normal',
    logoFilter:
      'drop-shadow(0 0 50px rgba(124,58,237,.45)) drop-shadow(0 20px 40px rgba(76,29,149,.30))',
  },
};

// === Contexts =============================================================
const ScripeThemeCtx = React.createContext({
  theme: 'dark',
  tokens: SCRIPE_THEMES.dark,
  toggle: () => {},
});
const ScripeLangCtx = React.createContext({
  lang: 'en',
  dir: 'ltr',
  t: (k) => k,
  toggle: () => {},
});

function ScripeProvider({ children }) {
  const [theme, setTheme] = React.useState(() => {
    try { return localStorage.getItem('scripe-theme') || 'dark'; } catch (_) { return 'dark'; }
  });
  const [lang, setLang] = React.useState(() => {
    try { return localStorage.getItem('scripe-lang') || 'en'; } catch (_) { return 'en'; }
  });

  React.useEffect(() => {
    try { localStorage.setItem('scripe-theme', theme); } catch (_) {}
  }, [theme]);
  React.useEffect(() => {
    try { localStorage.setItem('scripe-lang', lang); } catch (_) {}
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  const tokens = SCRIPE_THEMES[theme];
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const dict = SCRIPE_I18N[lang];
  const t = React.useCallback(
    (key) => (dict && dict[key] != null ? dict[key] : key),
    [dict]
  );

  const themeValue = React.useMemo(
    () => ({ theme, tokens, toggle: () => setTheme((s) => (s === 'dark' ? 'light' : 'dark')) }),
    [theme, tokens]
  );
  const langValue = React.useMemo(
    () => ({ lang, dir, t, toggle: () => setLang((s) => (s === 'en' ? 'ar' : 'en')) }),
    [lang, dir, t]
  );

  return (
    <ScripeThemeCtx.Provider value={themeValue}>
      <ScripeLangCtx.Provider value={langValue}>
        {children}
      </ScripeLangCtx.Provider>
    </ScripeThemeCtx.Provider>
  );
}

const useScripeTheme = () => React.useContext(ScripeThemeCtx);
const useScripeLang = () => React.useContext(ScripeLangCtx);

function useScripeMethods() {
  const { t } = useScripeLang();
  return [
    { id: 'password', label: t('methodPassword'), icon: 'passkey' },
    { id: 'passkey', label: t('methodPasskey'), icon: 'passkey' },
    { id: 'magic', label: t('methodMagic'), icon: 'magic' },
    { id: 'phone', label: t('methodPhone'), icon: 'phone' },
    { id: 'qr', label: t('methodQr'), icon: 'qr' },
    { id: 'sso', label: t('methodSso'), icon: 'saml' },
  ];
}

function useScripeLoginState() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [method, setMethod] = React.useState('password');
  const [showPwd, setShowPwd] = React.useState(false);
  const [remember, setRemember] = React.useState(true);
  return {
    email, setEmail, password, setPassword, otp, setOtp,
    method, setMethod, showPwd, setShowPwd, remember, setRemember,
  };
}

Object.assign(window, {
  SCRIPE_I18N, SCRIPE_BRAND, SCRIPE_THEMES,
  ScripeProvider, useScripeTheme, useScripeLang, useScripeMethods, useScripeLoginState,
});
