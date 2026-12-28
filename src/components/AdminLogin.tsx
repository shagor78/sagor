import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

interface AdminLoginProps {
  isSetup: boolean;
  email: string;
  password: string;
  error: string;
  busy: boolean;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  onBackToSite: () => void;
}

const SLIDES = [
  {
    title: 'Infrastructure Control',
    description:
      'Keep your projects, deployment records, and verified technical profile organized in one secure workspace.',
    variant: 'server' as const,
  },
  {
    title: 'Content & Technical Blog',
    description:
      'Draft, preview, and publish field-tested notes on Windows Autopilot, SCCM imaging, and enterprise networking.',
    variant: 'blog' as const,
  },
  {
    title: 'Direct Message Inbox',
    description:
      'Track incoming inquiries, mark messages as read, and respond promptly without leaving your dashboard.',
    variant: 'inbox' as const,
  },
];

function SlideIllustration({ variant }: { variant: 'server' | 'blog' | 'inbox' }) {
  if (variant === 'blog') {
    return (
      <svg
        viewBox="0 0 320 230"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mx-auto w-full max-w-[290px]"
        aria-hidden="true"
      >
        <ellipse cx="160" cy="122" rx="112" ry="74" fill="white" fillOpacity="0.12" />
        <line x1="28" y1="196" x2="292" y2="196" stroke="white" strokeOpacity="0.55" strokeWidth="1.5" />
        {/* Document panels */}
        <rect x="76" y="48" width="136" height="148" rx="10" fill="#F4F8FD" />
        <rect x="94" y="72" width="52" height="8" rx="4" fill="#1B65BC" />
        <rect x="94" y="92" width="100" height="6" rx="3" fill="#CBD8EA" />
        <rect x="94" y="106" width="88" height="6" rx="3" fill="#CBD8EA" />
        <rect x="94" y="120" width="96" height="6" rx="3" fill="#CBD8EA" />
        <rect x="94" y="142" width="100" height="32" rx="6" fill="#E1ECF8" />
        <rect x="104" y="152" width="44" height="5" rx="2.5" fill="#1B65BC" fillOpacity="0.65" />
        <rect x="104" y="162" width="66" height="4" rx="2" fill="#8FB4E0" />
        {/* Floating publish badge card */}
        <rect x="180" y="96" width="82" height="64" rx="8" fill="#FFFFFF" />
        <rect x="194" y="112" width="54" height="6" rx="3" fill="#1B65BC" />
        <rect x="194" y="126" width="40" height="5" rx="2.5" fill="#CBD8EA" />
        <rect x="194" y="139" width="28" height="8" rx="4" fill="#00C2D6" />
        {/* Leaves */}
        <path d="M56 196C56 181 44 172 34 172C34 184 42 194 56 196Z" fill="white" fillOpacity="0.92" />
        <path d="M60 196C62 184 72 178 80 179C79 189 71 195 60 196Z" fill="white" fillOpacity="0.72" />
        <path d="M270 196C271 186 280 180 288 180C287 190 280 195 270 196Z" fill="white" fillOpacity="0.88" />
      </svg>
    );
  }

  if (variant === 'inbox') {
    return (
      <svg
        viewBox="0 0 320 230"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mx-auto w-full max-w-[290px]"
        aria-hidden="true"
      >
        <ellipse cx="160" cy="122" rx="112" ry="74" fill="white" fillOpacity="0.12" />
        <line x1="28" y1="196" x2="292" y2="196" stroke="white" strokeOpacity="0.55" strokeWidth="1.5" />
        {/* Message stack */}
        <rect x="74" y="64" width="172" height="36" rx="8" fill="#E3EDF8" />
        <rect x="90" y="76" width="58" height="5" rx="2.5" fill="#1B65BC" />
        <rect x="90" y="86" width="96" height="4" rx="2" fill="#9BB9DE" />
        <circle cx="226" cy="82" r="5" fill="#00C2D6" />

        <rect x="64" y="108" width="192" height="40" rx="8" fill="#FFFFFF" />
        <rect x="82" y="121" width="66" height="6" rx="3" fill="#1B65BC" />
        <rect x="82" y="132" width="114" height="4.5" rx="2.25" fill="#CBD8EA" />
        <circle cx="234" cy="128" r="5" fill="#1B65BC" />

        <rect x="74" y="156" width="172" height="36" rx="8" fill="#F4F8FD" />
        <rect x="90" y="168" width="50" height="5" rx="2.5" fill="#1B65BC" fillOpacity="0.7" />
        <rect x="90" y="178" width="84" height="4" rx="2" fill="#B8CBE3" />
        <circle cx="226" cy="174" r="4" fill="#9BB9DE" />

        {/* Leaves */}
        <path d="M46 196C46 182 36 175 28 175C28 186 35 194 46 196Z" fill="white" fillOpacity="0.9" />
        <path d="M276 196C277 184 286 178 293 178C292 188 285 195 276 196Z" fill="white" fillOpacity="0.88" />
      </svg>
    );
  }

  // Default: IT engineer managing stacked server units (matching the reference composition)
  return (
    <svg
      viewBox="0 0 320 230"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto w-full max-w-[290px]"
      aria-hidden="true"
    >
      <ellipse cx="164" cy="122" rx="112" ry="74" fill="white" fillOpacity="0.12" />
      <line x1="28" y1="196" x2="292" y2="196" stroke="white" strokeOpacity="0.55" strokeWidth="1.5" />

      {/* Leaves */}
      <path d="M58 196C58 177 45 166 34 166C34 181 43 194 58 196Z" fill="white" fillOpacity="0.95" />
      <path d="M62 196C64 180 76 172 86 173C85 186 75 195 62 196Z" fill="white" fillOpacity="0.72" />
      <path d="M272 196C272 185 280 178 288 178C288 189 281 195 272 196Z" fill="white" fillOpacity="0.9" />

      {/* Stacked server / storage drawer units */}
      <rect x="150" y="108" width="88" height="27" rx="5" fill="#F4F8FD" />
      <rect x="160" y="119" width="16" height="4" rx="2" fill="#1B65BC" />
      <circle cx="212" cy="121" r="2" fill="#1B65BC" />
      <circle cx="220" cy="121" r="2" fill="#1B65BC" />
      <circle cx="228" cy="121" r="2" fill="#00C2D6" />

      <rect x="150" y="139" width="88" height="27" rx="5" fill="#F4F8FD" />
      <rect x="160" y="150" width="16" height="4" rx="2" fill="#1B65BC" />
      <circle cx="212" cy="152" r="2" fill="#1B65BC" />
      <circle cx="220" cy="152" r="2" fill="#1B65BC" />
      <circle cx="228" cy="152" r="2" fill="#1B65BC" fillOpacity="0.45" />

      <rect x="150" y="170" width="88" height="26" rx="5" fill="#F4F8FD" />
      <rect x="160" y="181" width="16" height="4" rx="2" fill="#1B65BC" />
      <circle cx="212" cy="183" r="2" fill="#1B65BC" />
      <circle cx="220" cy="183" r="2" fill="#1B65BC" fillOpacity="0.45" />
      <circle cx="228" cy="183" r="2" fill="#1B65BC" fillOpacity="0.45" />

      {/* Laptop glow & screen on top of rack */}
      <path d="M180 86L205 64V108H180V86Z" fill="white" fillOpacity="0.16" />
      <path d="M158 106H182L192 84H188L179 102H158V106Z" fill="#0F2038" />

      {/* IT Engineer figure */}
      {/* Head */}
      <circle cx="131" cy="59" r="9" fill="#F6D5C0" />
      <path d="M122 57C122 50 127 46 133 47C139 48 142 52 140 56C136 53 128 53 122 57Z" fill="#0F2038" />
      {/* Torso jacket */}
      <path d="M121 71C124 68 134 68 138 72L147 93L164 101L161 106L140 100L135 123H114L121 71Z" fill="#13233C" />
      {/* Shirt hem */}
      <rect x="115" y="121" width="18" height="4" rx="1" fill="#F4F8FD" />
      {/* Legs */}
      <path d="M115 125H125L114 190H104L115 125Z" fill="#13233C" />
      <path d="M124 125H135L139 190H129L124 125Z" fill="#1A2E4D" />
      {/* Shoes */}
      <path d="M103 190H116L119 196H102C101 193 102 191 103 190Z" fill="#0B1526" />
      <path d="M128 190H141L146 196H128V190Z" fill="#0B1526" />
    </svg>
  );
}

const REMEMBER_KEY = 'scr-admin-remember-email';

export function AdminLogin({
  isSetup,
  email,
  password,
  error,
  busy,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  onBackToSite,
}: AdminLoginProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(false);

  // Restore remembered email only (never password or token)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        onEmailChange(saved);
        setRememberEmail(true);
      }
    } catch {
      // ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gentle slide auto-rotation respecting prefers-reduced-motion
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const handleFormSubmit = (e: FormEvent) => {
    try {
      if (rememberEmail && email.trim()) {
        localStorage.setItem(REMEMBER_KEY, email.trim());
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }
    } catch {
      // ignore storage errors
    }
    onSubmit(e);
  };

  const activeSlide = SLIDES[slideIndex];

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#2B74C9] via-[#2669BC] to-[#1B54A0] p-4 sm:p-6 dark:from-[#0C1B33] dark:via-[#0F2442] dark:to-[#09111F]">
      {/* Subtle geometric background shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rotate-12 rounded-3xl border-[32px] border-white/[0.08]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 -rotate-12 rounded-3xl bg-white/[0.05]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[18%] top-[10%] h-40 w-40 rotate-45 rounded-2xl bg-white/[0.04]"
      />

      {/* Split Card Shell */}
      <div className="relative w-full max-w-[940px] rounded-[22px] bg-white p-2.5 shadow-2xl shadow-[#09111F]/25 dark:border dark:border-slate-700/70 dark:bg-[#101D35] sm:p-3">
        <div className="grid overflow-hidden rounded-[14px] md:grid-cols-2">
          {/* Left Blue Visual Panel */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1C66BE] to-[#14509A] px-8 py-10 text-white sm:px-10 sm:py-12">
            {/* Subtle corner geometry */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 -top-10 h-36 w-36 rotate-12 rounded-2xl border-[20px] border-white/[0.08]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-12 -right-8 h-32 w-32 -rotate-12 rounded-2xl bg-white/[0.05]"
            />

            <div className="relative flex flex-1 flex-col items-center justify-center py-2">
              <SlideIllustration variant={activeSlide.variant} />

              <div className="mt-6 max-w-xs text-center">
                <h2 className="text-lg font-bold tracking-tight text-white">
                  {activeSlide.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-blue-100/90">
                  {activeSlide.description}
                </p>
              </div>
            </div>

            {/* Interactive Slide Dots */}
            <div
              className="relative mt-6 flex items-center justify-center gap-2"
              role="tablist"
              aria-label="Admin workspace highlights"
            >
              {SLIDES.map((slide, idx) => {
                const isActive = idx === slideIndex;
                return (
                  <button
                    key={slide.title}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show ${slide.title}`}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      isActive
                        ? 'w-7 bg-white'
                        : 'w-1.5 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="flex flex-col justify-between bg-white px-7 py-9 sm:px-11 sm:py-11 dark:bg-[#101D35]">
            {/* Brand Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-base font-extrabold tracking-tight text-[#1B65BC] dark:text-[#00C2D6]">
                  Sagor Chandra Roy
                </p>
                <p className="text-[11px] font-medium text-slate-400 dark:text-slate-400">
                  Portfolio Admin Workspace
                </p>
              </div>
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#142B50] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B65BC] whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Portfolio</span>
              </button>
            </div>

            {/* Welcome & Form */}
            <div className="my-8 sm:my-10">
              <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[1.7rem] dark:text-white">
                {isSetup ? 'Set up admin access' : 'Welcome back!'}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {isSetup
                  ? 'Create the administrator email and password to manage your portfolio.'
                  : 'Sign in to manage projects, articles, skills, and your inbox.'}
              </p>

              <form onSubmit={handleFormSubmit} className="mt-7 space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="username"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => onEmailChange(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#1B65BC] focus:outline-none focus:ring-2 focus:ring-[#1B65BC]/20 dark:border-slate-700 dark:bg-[#0B1526] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#00C2D6]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Password {isSetup ? '(min 8 characters)' : ''}
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={isSetup ? 8 : 1}
                      autoComplete={isSetup ? 'new-password' : 'current-password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => onPasswordChange(e.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-3.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#1B65BC] focus:outline-none focus:ring-2 focus:ring-[#1B65BC]/20 dark:border-slate-700 dark:bg-[#0B1526] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#00C2D6]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 transition-colors hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B65BC] dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5 text-xs">
                  <label className="inline-flex cursor-pointer select-none items-center gap-2 text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={rememberEmail}
                      onChange={(e) => setRememberEmail(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#1B65BC] focus:ring-[#1B65BC]"
                    />
                    <span>Remember email</span>
                  </label>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="mt-2 flex h-11 w-full items-center justify-center rounded-lg bg-[#1B65BC] text-sm font-semibold text-white transition-colors hover:bg-[#15529B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B65BC] focus-visible:ring-offset-2 disabled:opacity-60 dark:bg-[#2457A6] dark:hover:bg-[#2D68C4] dark:focus-visible:ring-offset-[#101D35]"
                >
                  {busy ? 'Please wait...' : isSetup ? 'Create Admin Account' : 'Login'}
                </button>
              </form>
            </div>

            {/* Quiet Copyright Footer */}
            <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
              © {new Date().getFullYear()} Sagor Chandra Roy. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
