import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'blog', label: 'Blog' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  fullName,
  theme,
  onToggleTheme,
}: {
  fullName: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}) {
  const [activeId, setActiveId] = useState('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.4, 0.7] },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleLinkClick = (id: string) => {
    setDrawerOpen(false);
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#09111F]/95'
          : 'border-b border-transparent bg-[#F7F9FC]/90 backdrop-blur-sm dark:bg-[#09111F]/90'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2.5 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Zone 1: SCR monogram logo on mobile, full wordmark on desktop */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          aria-label={fullName}
          className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C2D6] rounded-lg"
        >
          {/* Mobile / Tablet SCR Logo Mark */}
          <span className="inline-flex lg:hidden">
            <svg
              width="34"
              height="34"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="rounded-lg"
            >
              <rect width="36" height="36" rx="8" className="fill-[#142B50] dark:fill-[#2457A6]" />
              <path d="M8 27.5H28" stroke="#00C2D6" strokeWidth="2.2" strokeLinecap="round" />
              <text
                x="18"
                y="21.5"
                textAnchor="middle"
                fill="white"
                fontFamily="Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
                fontWeight="800"
                fontSize="12"
                letterSpacing="0.5"
              >
                SCR
              </text>
            </svg>
          </span>

          {/* Desktop Full Name Wordmark */}
          <span className="hidden text-lg font-bold tracking-tight text-[#142B50] transition-colors hover:text-[#2457A6] lg:inline dark:text-white dark:hover:text-[#00C2D6]">
            {fullName}
          </span>
        </a>

        {/* Zone 2: Scrollable single-row navbar on mobile, centered row on desktop */}
        <nav
          aria-label="Primary Navigation"
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-3 overflow-x-auto px-1 lg:flex-none lg:gap-5 lg:overflow-visible lg:px-0"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`relative py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 lg:text-sm ${
                  isActive
                    ? 'text-[#142B50] dark:text-white'
                    : 'text-slate-600 hover:text-[#142B50] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#00C2D6]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + Mobile drawer trigger */}
        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C2D6] sm:h-9 sm:w-9 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C2D6] sm:h-9 sm:w-9 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {drawerOpen && (
        <div className="border-t border-slate-200 bg-white lg:hidden dark:border-slate-800 dark:bg-[#0D182C]">
          <nav aria-label="Mobile Navigation" className="mx-auto max-w-7xl space-y-1 px-4 py-4">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#142B50]/10 text-[#142B50] dark:bg-[#00C2D6]/15 dark:text-[#00C2D6]'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
