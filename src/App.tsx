import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { PublicPortfolio } from './components/PublicPortfolio.tsx';
import type { PublicPortfolioData } from './types/portfolio.ts';

function getInitialTheme(): 'light' | 'dark' {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  return 'light';
}

export default function App() {
  const [route, setRoute] = useState<'public' | 'admin'>(() =>
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
      ? 'admin'
      : 'public',
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [portfolio, setPortfolio] = useState<PublicPortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sync theme class + localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('scr-theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname.startsWith('/admin') ? 'admin' : 'public');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (target: 'public' | 'admin') => {
    const nextPath = target === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const fetchPortfolio = useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio');
      if (!res.ok) throw new Error('Unable to load portfolio content.');
      const payload = (await res.json()) as PublicPortfolioData;
      setPortfolio(payload);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolio();
  }, [fetchPortfolio]);

  // Record a real visit once on initial public load
  useEffect(() => {
    if (route === 'public') {
      fetch('/api/analytics/visit', { method: 'POST' }).catch(() => {
        // non-critical
      });
    }
  }, [route]);

  const handleProjectViewed = (projectId: string, newCount: number) => {
    setPortfolio((curr) =>
      curr
        ? {
            ...curr,
            projects: curr.projects.map((p) =>
              p.id === projectId ? { ...p, viewCount: newCount } : p,
            ),
          }
        : curr,
    );
  };

  const handlePostViewed = (slug: string, newCount: number) => {
    setPortfolio((curr) =>
      curr
        ? {
            ...curr,
            blogPosts: curr.blogPosts.map((p) =>
              p.slug === slug ? { ...p, viewCount: newCount } : p,
            ),
          }
        : curr,
    );
  };

  if (route === 'admin') {
    return (
      <AdminDashboard
        onBackToSite={() => navigate('public')}
        onContentChanged={fetchPortfolio}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] dark:bg-[#09111F]">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#142B50] dark:border-slate-700 dark:border-t-[#00C2D6]" />
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">Loading portfolio...</p>
        </div>
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] p-6 text-center dark:bg-[#09111F]">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#101D35]">
          <h1 className="text-lg font-bold text-[#142B50] dark:text-white">Could not load portfolio</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error || 'Please try again shortly.'}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchPortfolio();
            }}
            className="mt-5 rounded-lg bg-[#142B50] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2457A6]"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <PublicPortfolio
      data={portfolio}
      theme={theme}
      onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      onProjectViewed={handleProjectViewed}
      onPostViewed={handlePostViewed}
    />
  );
}
