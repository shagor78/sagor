import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  Eye,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MailOpen,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Trash2,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { formatFileSize, formatReadableDate } from '../lib/portfolio-utils.ts';
import type {
  AdminOverviewData,
  BlogPost,
  ProficiencyLevel,
  ProfileSettings,
  ProjectItem,
} from '../types/portfolio.ts';
import {
  BlogEditorModal,
  CareerCredentialsPanel,
  ProjectEditorModal,
} from './AdminCrudEditors.tsx';
import { AdminLogin } from './AdminLogin.tsx';
import { AdminOverviewPanel } from './AdminOverviewPanel.tsx';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'blog'
  | 'skills'
  | 'career'
  | 'messages'
  | 'media'
  | 'profile';

interface AuthStatus {
  setupRequired: boolean;
  envConfigured: boolean;
  authenticated: boolean;
  email: string | null;
}

const inputCls =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2457A6] focus:outline-none focus:ring-2 focus:ring-[#00C2D6]/30 dark:border-slate-700 dark:bg-[#0B1526] dark:text-white';

export function AdminDashboard({
  onBackToSite,
  onContentChanged,
}: {
  onBackToSite: () => void;
  onContentChanged: () => void;
}) {
  // Token kept strictly in React memory (never localStorage / sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authEmail, setAuthEmail] = useState('sagorroy3188@gmail.com');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Modals
  const [projectModal, setProjectModal] = useState<{ open: boolean; item: ProjectItem | null }>({
    open: false,
    item: null,
  });
  const [blogModal, setBlogModal] = useState<{ open: boolean; item: BlogPost | null }>({
    open: false,
    item: null,
  });

  // Skills state
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [skillForm, setSkillForm] = useState({
    id: '',
    categoryId: '',
    name: '',
    proficiencyLabel: '' as ProficiencyLevel,
    proficiencyPercent: '' as string,
    sortOrder: 10,
  });

  // Inbox search
  const [msgSearch, setMsgSearch] = useState('');
  const [copiedMediaId, setCopiedMediaId] = useState('');

  // Profile editor state
  const [profileDraft, setProfileDraft] = useState<ProfileSettings | null>(null);
  const [typingRolesText, setTypingRolesText] = useState('');
  const [highlightsText, setHighlightsText] = useState('');

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice((curr) => (curr?.text === text ? null : curr)), 3500);
  };

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/auth/status');
        if (res.ok) {
          const status = (await res.json()) as AuthStatus;
          setAuthStatus(status);
        }
      } catch {
        setAuthError('Unable to reach authentication server.');
      }
    };
    checkStatus();
  }, []);

  const loadOverview = useCallback(
    async (activeToken: string) => {
      setLoadingData(true);
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (res.status === 401) {
          setToken(null);
          setData(null);
          showNotice('err', 'Session expired. Please sign in again.');
          return;
        }
        if (!res.ok) {
          showNotice('err', 'Failed to load dashboard data.');
          return;
        }
        const payload = (await res.json()) as AdminOverviewData;
        setData(payload);
        setProfileDraft(payload.profile);
        setTypingRolesText(payload.profile.typingRoles.join('\n'));
        setHighlightsText(payload.profile.aboutHighlights.join('\n'));
        setSkillForm((prev) => ({
          ...prev,
          categoryId: prev.categoryId || payload.skillCategories[0]?.id || '',
        }));
      } catch {
        showNotice('err', 'Network error while fetching dashboard.');
      } finally {
        setLoadingData(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (token) loadOverview(token);
  }, [token, loadOverview]);

  const adminApi = async (method: string, path: string, body?: unknown) => {
    if (!token) return;
    try {
      const res = await fetch(path, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showNotice('err', json.error || 'Operation failed.');
        throw new Error(json.error || 'Operation failed');
      }
      await loadOverview(token);
      onContentChanged();
      showNotice('ok', 'Changes saved successfully.');
    } catch (err) {
      if (err instanceof Error && err.message) {
        // Notice already displayed
      } else {
        showNotice('err', 'Request failed.');
      }
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const endpoint = authStatus?.setupRequired ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const result = (await res.json()) as { token?: string; email?: string; error?: string };
      if (!res.ok || !result.token) {
        setAuthError(result.error || 'Authentication failed.');
        return;
      }
      setToken(result.token);
      setAuthPassword('');
      setAuthStatus((prev) =>
        prev
          ? { ...prev, setupRequired: false, authenticated: true, email: result.email || authEmail }
          : null,
      );
    } catch {
      setAuthError('Unable to reach server. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setToken(null);
    setData(null);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false, email: null } : null));
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    if (file.size > 5 * 1024 * 1024) {
      showNotice('err', 'Image file must be 5 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      await adminApi('POST', '/api/admin/media', { originalName: file.name, dataUrl });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // ---------------- AUTH SCREEN ----------------
  if (!token) {
    return (
      <AdminLogin
        isSetup={Boolean(authStatus?.setupRequired)}
        email={authEmail}
        password={authPassword}
        error={authError}
        busy={authBusy}
        onEmailChange={setAuthEmail}
        onPasswordChange={setAuthPassword}
        onSubmit={handleAuthSubmit}
        onBackToSite={onBackToSite}
      />
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderKanban, count: data?.projects.length },
    { id: 'blog', label: 'Blog', icon: BookOpen, count: data?.blogPosts.length },
    { id: 'skills', label: 'Skills', icon: Wrench, count: data?.skills.length },
    { id: 'career', label: 'Career & Awards', icon: Briefcase },
    { id: 'messages', label: 'Inbox', icon: Mail, count: data?.analytics.unreadMessages },
    { id: 'media', label: 'Media', icon: ImageIcon, count: data?.media.length },
    { id: 'profile', label: 'Profile & Links', icon: Settings },
  ];

  const activeTabMeta = tabs.find((t) => t.id === tab) || tabs[0];

  const filteredMessages = (data?.messages || []).filter((m) => {
    const q = msgSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  });

  const handleSelectTab = (next: AdminTab) => {
    setTab(next);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#0F172A] lg:flex dark:bg-[#09111F] dark:text-[#E2E8F0]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#09111F]/50 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 dark:border-slate-800 dark:bg-[#0D182C] ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#142B50] font-display text-xs font-extrabold text-white dark:bg-[#2457A6]">
              SCR
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#142B50] dark:text-white">
                Admin Panel
              </p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {authStatus?.email || authEmail}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Admin sections" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {tabs.map(({ id, label, icon: Icon, count }) => {
            const isActive = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTab(id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#142B50] text-white dark:bg-[#2457A6]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#142B50] dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {typeof count === 'number' && count > 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive
                        ? 'text-blue-100'
                        : id === 'messages'
                        ? 'font-semibold text-[#1B65BC] dark:text-[#00C2D6]'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-1.5 border-t border-slate-200 p-3 dark:border-slate-800">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>View Portfolio</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-[#0D182C]/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden text-slate-500 sm:inline dark:text-slate-400">Admin</span>
              <span className="hidden text-slate-400 sm:inline" aria-hidden="true">/</span>
              <h1 className="truncate font-bold text-[#142B50] dark:text-white">
                {activeTabMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => token && loadOverview(token)}
              disabled={loadingData}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Notice Banner */}
          {notice && (
            <div
              role="status"
              className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
                notice.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300'
              }`}
            >
              {notice.text}
            </div>
          )}

          {loadingData && !data ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101D35]"
                />
              ))}
            </div>
          ) : !data ? null : (
            <>
              {/* DASHBOARD OVERVIEW */}
              {tab === 'overview' && (
                <AdminOverviewPanel
                  data={data}
                  onNavigateTab={handleSelectTab}
                  onAddProject={() => setProjectModal({ open: true, item: null })}
                  onEditProject={(proj) => setProjectModal({ open: true, item: proj })}
                  onAddBlog={() => setBlogModal({ open: true, item: null })}
                  onEditBlog={(post) => setBlogModal({ open: true, item: post })}
                />
              )}

            {/* PROJECTS CRUD */}
            {tab === 'projects' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#142B50] dark:text-white">Manage Projects</h2>
                  <button
                    type="button"
                    onClick={() => setProjectModal({ open: true, item: null })}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#142B50] px-4 text-xs font-semibold text-white hover:bg-[#2457A6] dark:bg-[#2457A6]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Project</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101D35]">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Title</th>
                        <th className="px-5 py-3 font-semibold">Category</th>
                        <th className="px-5 py-3 font-semibold">Views</th>
                        <th className="px-5 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {data.projects.map((p) => (
                        <tr key={p.id}>
                          <td className="px-5 py-3 font-semibold text-[#142B50] dark:text-white">
                            {p.title}
                            {p.isFeatured && <span className="ml-2 text-xs font-normal text-[#2457A6] dark:text-[#00C2D6]">· Featured</span>}
                          </td>
                          <td className="px-5 py-3 text-slate-600 dark:text-slate-400">{p.category}</td>
                          <td className="px-5 py-3 font-mono tabular-nums text-slate-600 dark:text-slate-400">{p.viewCount}</td>
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setProjectModal({ open: true, item: p })}
                              className="mr-3 text-xs font-semibold text-[#2457A6] hover:underline dark:text-[#00C2D6]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${p.title}`}
                              onClick={() => adminApi('DELETE', `/api/admin/projects/${p.id}`)}
                              className="inline-flex text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* BLOG CRUD */}
            {tab === 'blog' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#142B50] dark:text-white">Technical Blog Posts</h2>
                  <button
                    type="button"
                    onClick={() => setBlogModal({ open: true, item: null })}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#142B50] px-4 text-xs font-semibold text-white hover:bg-[#2457A6] dark:bg-[#2457A6]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Write Article</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101D35]">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Title</th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                        <th className="px-5 py-3 font-semibold">Read Time</th>
                        <th className="px-5 py-3 font-semibold">Views</th>
                        <th className="px-5 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {data.blogPosts.map((post) => (
                        <tr key={post.id}>
                          <td className="px-5 py-3 font-semibold text-[#142B50] dark:text-white">{post.title}</td>
                          <td className="px-5 py-3 text-xs capitalize text-slate-600 dark:text-slate-300">{post.status}</td>
                          <td className="px-5 py-3 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">{post.readingTimeMinutes} min</td>
                          <td className="px-5 py-3 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">{post.viewCount}</td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                adminApi('PUT', `/api/admin/blog/${post.id}`, {
                                  title: post.title,
                                  excerpt: post.excerpt,
                                  content: post.content,
                                  category: post.category,
                                  tags: post.tags,
                                  coverImageUrl: post.coverImageUrl,
                                  status: post.status === 'published' ? 'draft' : 'published',
                                })
                              }
                              className="mr-3 text-xs font-semibold text-slate-600 hover:underline dark:text-slate-300"
                            >
                              {post.status === 'published' ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setBlogModal({ open: true, item: post })}
                              className="mr-3 text-xs font-semibold text-[#2457A6] hover:underline dark:text-[#00C2D6]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${post.title}`}
                              onClick={() => adminApi('DELETE', `/api/admin/blog/${post.id}`)}
                              className="inline-flex text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SKILLS CRUD */}
            {tab === 'skills' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  {data.skillCategories.map((cat) => (
                    <div key={cat.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101D35]">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-[#142B50] dark:text-white">{cat.name}</h3>
                        <button
                          type="button"
                          onClick={() => adminApi('DELETE', `/api/admin/skill-categories/${cat.id}`)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Remove empty category
                        </button>
                      </div>
                      <ul className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
                        {data.skills
                          .filter((s) => s.categoryId === cat.id)
                          .map((sk) => (
                            <li key={sk.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                              <div>
                                <span className="font-medium text-slate-800 dark:text-slate-200">{sk.name}</span>
                                {(sk.proficiencyLabel || sk.proficiencyPercent !== null) && (
                                  <span className="ml-2 text-xs text-slate-500">
                                    {sk.proficiencyLabel} {sk.proficiencyPercent !== null ? `${sk.proficiencyPercent}%` : ''}
                                  </span>
                                )}
                              </div>
                              <div className="flex gap-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSkillForm({
                                      id: sk.id,
                                      categoryId: sk.categoryId,
                                      name: sk.name,
                                      proficiencyLabel: sk.proficiencyLabel,
                                      proficiencyPercent: sk.proficiencyPercent !== null ? String(sk.proficiencyPercent) : '',
                                      sortOrder: sk.sortOrder,
                                    })
                                  }
                                  className="text-xs font-semibold text-[#2457A6] dark:text-[#00C2D6]"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete ${sk.name}`}
                                  onClick={() => adminApi('DELETE', `/api/admin/skills/${sk.id}`)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="space-y-5 lg:col-span-5">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const pct = skillForm.proficiencyPercent.trim() === '' ? null : Number(skillForm.proficiencyPercent);
                      await adminApi(
                        skillForm.id ? 'PUT' : 'POST',
                        skillForm.id ? `/api/admin/skills/${skillForm.id}` : '/api/admin/skills',
                        {
                          categoryId: skillForm.categoryId,
                          name: skillForm.name,
                          proficiencyLabel: skillForm.proficiencyLabel,
                          proficiencyPercent: pct,
                          sortOrder: Number(skillForm.sortOrder) || 10,
                        },
                      );
                      setSkillForm({ id: '', categoryId: data.skillCategories[0]?.id || '', name: '', proficiencyLabel: '', proficiencyPercent: '', sortOrder: 10 });
                    }}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101D35]"
                  >
                    <h3 className="text-sm font-bold text-[#142B50] dark:text-white">{skillForm.id ? 'Edit Skill' : 'Add Skill'}</h3>
                    <select required className={inputCls} value={skillForm.categoryId} onChange={(e) => setSkillForm({ ...skillForm, categoryId: e.target.value })}>
                      {data.skillCategories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    <input required placeholder="Skill name" className={inputCls} value={skillForm.name} onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })} />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        className={inputCls}
                        value={skillForm.proficiencyLabel}
                        onChange={(e) => setSkillForm({ ...skillForm, proficiencyLabel: e.target.value as ProficiencyLevel })}
                      >
                        <option value="">No label</option>
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        placeholder="% (optional)"
                        className={inputCls}
                        value={skillForm.proficiencyPercent}
                        onChange={(e) => setSkillForm({ ...skillForm, proficiencyPercent: e.target.value })}
                      />
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="rounded-lg bg-[#142B50] px-4 py-2 text-xs font-semibold text-white dark:bg-[#2457A6]">
                        {skillForm.id ? 'Update Skill' : 'Add Skill'}
                      </button>
                      {skillForm.id && (
                        <button type="button" onClick={() => setSkillForm({ id: '', categoryId: data.skillCategories[0]?.id || '', name: '', proficiencyLabel: '', proficiencyPercent: '', sortOrder: 10 })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700">
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await adminApi('POST', '/api/admin/skill-categories', { name: newCatName, description: newCatDesc, sortOrder: data.skillCategories.length + 1 });
                      setNewCatName('');
                      setNewCatDesc('');
                    }}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101D35]"
                  >
                    <h3 className="text-sm font-bold text-[#142B50] dark:text-white">New Skill Category</h3>
                    <input required placeholder="Category name" className={inputCls} value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
                    <input placeholder="Short description" className={inputCls} value={newCatDesc} onChange={(e) => setNewCatDesc(e.target.value)} />
                    <button type="submit" className="rounded-lg bg-[#142B50] px-4 py-2 text-xs font-semibold text-white dark:bg-[#2457A6]">
                      Add Category
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* CAREER & ACHIEVEMENTS */}
            {tab === 'career' && (
              <CareerCredentialsPanel
                experiences={data.experiences}
                education={data.education}
                training={data.training}
                achievements={data.achievements}
                media={data.media}
                onApi={adminApi}
              />
            )}

            {/* MESSAGE INBOX */}
            {tab === 'messages' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-lg font-bold text-[#142B50] dark:text-white">Contact Message Inbox</h2>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={msgSearch}
                      onChange={(e) => setMsgSearch(e.target.value)}
                      placeholder="Search messages..."
                      className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-[#101D35]"
                    />
                  </div>
                </div>

                {filteredMessages.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#101D35]">
                    No messages found.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-2xl border p-5 ${
                          msg.isRead
                            ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101D35]'
                            : 'border-[#2457A6]/50 bg-[#F0F6FF] dark:border-[#00C2D6]/50 dark:bg-[#132544]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-[#142B50] dark:text-white">
                              {msg.subject}
                              {!msg.isRead && <span className="ml-2 text-xs font-semibold text-[#2457A6] dark:text-[#00C2D6]">· Unread</span>}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                              From: <a href={`mailto:${msg.email}`} className="underline">{msg.fullName} ({msg.email})</a> · {formatReadableDate(msg.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => adminApi('PATCH', `/api/admin/messages/${msg.id}`, { isRead: !msg.isRead })}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2457A6] hover:underline dark:text-[#00C2D6]"
                            >
                              {msg.isRead ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                              <span>{msg.isRead ? 'Mark Unread' : 'Mark Read'}</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete message from ${msg.fullName}`}
                              onClick={() => adminApi('DELETE', `/api/admin/messages/${msg.id}`)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          {msg.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* MEDIA MANAGER */}
            {tab === 'media' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 dark:border-slate-700 dark:bg-[#101D35]">
                  <div>
                    <h2 className="text-base font-bold text-[#142B50] dark:text-white">Upload Image Asset</h2>
                    <p className="mt-1 text-xs text-slate-500">PNG, JPEG, WebP, or GIF up to 5 MB. Verified on upload.</p>
                  </div>
                  <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#142B50] px-4 text-xs font-semibold text-white hover:bg-[#2457A6] dark:bg-[#2457A6]">
                    <Upload className="h-4 w-4" />
                    <span>Choose Image</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleFileUpload} />
                  </label>
                </div>

                {data.media.length === 0 ? (
                  <p className="text-sm text-slate-500">No uploaded media files yet.</p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {data.media.map((asset) => (
                      <div key={asset.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101D35]">
                        <img src={asset.url} alt={asset.originalName} className="aspect-[4/3] w-full object-cover" />
                        <div className="p-3">
                          <p className="truncate text-xs font-semibold text-[#142B50] dark:text-white">{asset.originalName}</p>
                          <p className="text-[11px] font-mono text-slate-500">{formatFileSize(asset.sizeBytes)}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={async () => {
                                await navigator.clipboard.writeText(asset.url);
                                setCopiedMediaId(asset.id);
                                setTimeout(() => setCopiedMediaId(''), 1600);
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2457A6] dark:text-[#00C2D6]"
                            >
                              {copiedMediaId === asset.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                              <span>{copiedMediaId === asset.id ? 'Copied' : 'Copy URL'}</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${asset.originalName}`}
                              onClick={() => adminApi('DELETE', `/api/admin/media/${asset.id}`)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PROFILE & LINKS */}
            {tab === 'profile' && profileDraft && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await adminApi('PUT', '/api/admin/profile', {
                    ...profileDraft,
                    typingRoles: typingRolesText.split('\n').map((s) => s.trim()).filter(Boolean),
                    aboutHighlights: highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
                  });
                }}
                className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101D35]"
              >
                <h2 className="text-lg font-bold text-[#142B50] dark:text-white">Profile, Contact &amp; Verified Links</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                    <input required className={inputCls} value={profileDraft.fullName} onChange={(e) => setProfileDraft({ ...profileDraft, fullName: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Professional Title</label>
                    <input required className={inputCls} value={profileDraft.professionalTitle} onChange={(e) => setProfileDraft({ ...profileDraft, professionalTitle: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email</label>
                    <input required type="email" className={inputCls} value={profileDraft.email} onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone</label>
                    <input required className={inputCls} value={profileDraft.phone} onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Location</label>
                    <input required className={inputCls} value={profileDraft.location} onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Profile Photo URL</label>
                    <input className={inputCls} value={profileDraft.photoUrl} onChange={(e) => setProfileDraft({ ...profileDraft, photoUrl: e.target.value })} />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Hero Intro</label>
                  <textarea required rows={2} className={inputCls} value={profileDraft.heroIntro} onChange={(e) => setProfileDraft({ ...profileDraft, heroIntro: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">About Summary</label>
                  <textarea required rows={3} className={inputCls} value={profileDraft.aboutSummary} onChange={(e) => setProfileDraft({ ...profileDraft, aboutSummary: e.target.value })} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Typing Roles (one per line)</label>
                    <textarea rows={4} className={inputCls} value={typingRolesText} onChange={(e) => setTypingRolesText(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Career Highlights (one per line)</label>
                    <textarea rows={4} className={inputCls} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                  <p className="mb-3 text-xs font-bold text-[#142B50] dark:text-white">
                    Verified Social Links &amp; GitHub Integration (leave blank if unverified)
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">LinkedIn Profile URL</label>
                      <input className={inputCls} placeholder="https://linkedin.com/in/..." value={profileDraft.linkedinUrl} onChange={(e) => setProfileDraft({ ...profileDraft, linkedinUrl: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">GitHub Profile URL</label>
                      <input className={inputCls} placeholder="https://github.com/..." value={profileDraft.githubUrl} onChange={(e) => setProfileDraft({ ...profileDraft, githubUrl: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">GitHub Username (for live API repos)</label>
                      <input className={inputCls} placeholder="username only" value={profileDraft.githubUsername} onChange={(e) => setProfileDraft({ ...profileDraft, githubUsername: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Personal Website URL</label>
                      <input className={inputCls} placeholder="https://..." value={profileDraft.websiteUrl} onChange={(e) => setProfileDraft({ ...profileDraft, websiteUrl: e.target.value })} />
                    </div>
                  </div>
                </div>

                <button type="submit" className="rounded-lg bg-[#142B50] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2457A6] dark:bg-[#2457A6]">
                  Save Profile Settings
                </button>
              </form>
            )}
          </>
        )}
        </main>
      </div>

      {projectModal.open && data && (
        <ProjectEditorModal
          initial={projectModal.item}
          media={data.media}
          onClose={() => setProjectModal({ open: false, item: null })}
          onSave={async (payload, id) => {
            await adminApi(id ? 'PUT' : 'POST', id ? `/api/admin/projects/${id}` : '/api/admin/projects', payload);
          }}
        />
      )}

      {blogModal.open && data && (
        <BlogEditorModal
          initial={blogModal.item}
          media={data.media}
          onClose={() => setBlogModal({ open: false, item: null })}
          onSave={async (payload, id) => {
            await adminApi(id ? 'PUT' : 'POST', id ? `/api/admin/blog/${id}` : '/api/admin/blog', payload);
          }}
        />
      )}
    </div>
  );
}
