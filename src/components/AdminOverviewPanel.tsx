import {
  ArrowUpRight,
  BookOpen,
  Eye,
  FolderKanban,
  Image as ImageIcon,
  Mail,
  Plus,
  Settings,
} from 'lucide-react';
import { formatReadableDate } from '../lib/portfolio-utils.ts';
import type { AdminOverviewData, BlogPost, ProjectItem } from '../types/portfolio.ts';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'blog'
  | 'skills'
  | 'career'
  | 'messages'
  | 'media'
  | 'profile';

interface AdminOverviewPanelProps {
  data: AdminOverviewData;
  onNavigateTab: (tab: AdminTab) => void;
  onAddProject: () => void;
  onEditProject: (project: ProjectItem) => void;
  onAddBlog: () => void;
  onEditBlog: (post: BlogPost) => void;
}

export function AdminOverviewPanel({
  data,
  onNavigateTab,
  onAddProject,
  onEditProject,
  onAddBlog,
  onEditBlog,
}: AdminOverviewPanelProps) {
  const featuredProjects = data.projects.filter((p) => p.isFeatured).length;
  const totalProjectViews = data.projects.reduce((sum, p) => sum + p.viewCount, 0);
  const totalBlogViews = data.blogPosts.reduce((sum, p) => sum + p.viewCount, 0);

  // Real project category counts
  const projectCategoryMap = new Map<string, number>();
  data.projects.forEach((p) => {
    projectCategoryMap.set(p.category, (projectCategoryMap.get(p.category) || 0) + 1);
  });
  const projectCategories = Array.from(projectCategoryMap.entries()).sort((a, b) => b[1] - a[1]);

  // Real skill category counts
  const skillByCategory = data.skillCategories.map((cat) => ({
    name: cat.name,
    count: data.skills.filter((s) => s.categoryId === cat.id).length,
  }));

  const sortedProjects = [...data.projects].sort((a, b) => b.viewCount - a.viewCount).slice(0, 6);
  const maxProjectViews = Math.max(1, ...sortedProjects.map((p) => p.viewCount));

  const sortedPosts = [...data.blogPosts].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5);
  const maxContentCount = Math.max(
    1,
    data.projects.length,
    data.skills.length,
    data.blogPosts.length,
    data.experiences.length + data.education.length + data.training.length,
    data.media.length,
  );

  const inventoryRows = [
    { label: 'Projects', count: data.projects.length, tab: 'projects' as AdminTab, barCls: 'bg-[#1B65BC] dark:bg-[#2D68C4]' },
    { label: 'Technical Skills', count: data.skills.length, tab: 'skills' as AdminTab, barCls: 'bg-[#00A8BA] dark:bg-[#00C2D6]' },
    { label: 'Blog Articles', count: data.blogPosts.length, tab: 'blog' as AdminTab, barCls: 'bg-[#142B50] dark:bg-sky-400' },
    {
      label: 'Career & Education',
      count: data.experiences.length + data.education.length + data.training.length,
      tab: 'career' as AdminTab,
      barCls: 'bg-slate-600 dark:bg-slate-400',
    },
    { label: 'Media Assets', count: data.media.length, tab: 'media' as AdminTab, barCls: 'bg-emerald-600 dark:bg-emerald-400' },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Stat Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101D35]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Website Visits</span>
            <Eye className="h-4 w-4 text-[#1B65BC] dark:text-[#00C2D6]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#142B50] dark:text-white">
            {data.analytics.totalVisits}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Recorded public visits
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('projects')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#1B65BC]/50 dark:border-slate-800 dark:bg-[#101D35] dark:hover:border-[#00C2D6]/50"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Projects Showcase</span>
            <FolderKanban className="h-4 w-4 text-[#1B65BC] dark:text-[#00C2D6]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#142B50] dark:text-white">
            {data.analytics.totalProjects}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {featuredProjects} featured · {totalProjectViews} views
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('blog')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#1B65BC]/50 dark:border-slate-800 dark:bg-[#101D35] dark:hover:border-[#00C2D6]/50"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Blog Articles</span>
            <BookOpen className="h-4 w-4 text-[#1B65BC] dark:text-[#00C2D6]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#142B50] dark:text-white">
            {data.analytics.publishedPosts}
            <span className="ml-2 font-sans text-xs font-normal text-slate-500 dark:text-slate-400">
              published
            </span>
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {data.analytics.draftPosts} drafts · {totalBlogViews} views
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('messages')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#1B65BC]/50 dark:border-slate-800 dark:bg-[#101D35] dark:hover:border-[#00C2D6]/50"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Unread Messages</span>
            <Mail className="h-4 w-4 text-[#1B65BC] dark:text-[#00C2D6]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#142B50] dark:text-white">
            {data.analytics.unreadMessages}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {data.analytics.totalMessages} total in inbox
          </p>
        </button>
      </div>

      {/* Quick Actions Bar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#101D35]">
        <span className="mr-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
          Quick Actions:
        </span>
        <button
          type="button"
          onClick={onAddProject}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#142B50] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#2457A6] whitespace-nowrap shrink-0 dark:bg-[#2457A6] dark:hover:bg-[#2D68C4]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Project</span>
        </button>
        <button
          type="button"
          onClick={onAddBlog}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#0B1526] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Write Article</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('media')}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#0B1526] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span>Upload Media</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('profile')}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#0B1526] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Settings className="h-3.5 w-3.5" />
          <span>Edit Profile</span>
        </button>
      </div>

      {/* Real-Data Charts & Distribution */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Project Engagement */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#101D35]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-[#142B50] dark:text-white">Project Performance</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Recorded views per showcase project
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('projects')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B65BC] hover:underline whitespace-nowrap shrink-0 dark:text-[#00C2D6]"
            >
              <span>Manage all</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {sortedProjects.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-slate-200 p-6 text-center dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400">No projects added yet.</p>
              <button
                type="button"
                onClick={onAddProject}
                className="mt-3 text-xs font-semibold text-[#1B65BC] hover:underline dark:text-[#00C2D6]"
              >
                Add your first project
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {sortedProjects.map((proj) => {
                const widthPct = totalProjectViews > 0 ? Math.max(4, Math.round((proj.viewCount / maxProjectViews) * 100)) : 0;
                return (
                  <div key={proj.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => onEditProject(proj)}
                        className="truncate font-semibold text-[#142B50] hover:text-[#1B65BC] hover:underline dark:text-slate-100 dark:hover:text-[#00C2D6]"
                      >
                        {proj.title}
                      </button>
                      <div className="flex items-center gap-2 shrink-0 text-slate-500 dark:text-slate-400">
                        <span className="hidden sm:inline">{proj.category}</span>
                        <span aria-hidden="true" className="hidden sm:inline">·</span>
                        <span className="font-mono font-semibold tabular-nums text-[#142B50] dark:text-white">
                          {proj.viewCount} views
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#142B50] to-[#1B65BC] transition-all duration-300 dark:from-[#2457A6] dark:to-[#00C2D6]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Portfolio Content Breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#101D35]">
          <h2 className="text-sm font-bold text-[#142B50] dark:text-white">Content Overview</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Live record count across sections
          </p>

          <div className="mt-5 space-y-3.5">
            {inventoryRows.map((row) => {
              const pct = Math.max(row.count > 0 ? 8 : 0, Math.round((row.count / maxContentCount) * 100));
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => onNavigateTab(row.tab)}
                      className="font-medium text-slate-700 hover:text-[#1B65BC] dark:text-slate-300 dark:hover:text-[#00C2D6]"
                    >
                      {row.label}
                    </button>
                    <span className="font-mono font-semibold tabular-nums text-[#142B50] dark:text-white">
                      {row.count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.barCls}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {(projectCategories.length > 0 || skillByCategory.length > 0) && (
            <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Projects by Category
              </p>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                {projectCategories.map(([cat, count]) => (
                  <span key={cat} className="font-mono tabular-nums">
                    <span className="font-sans text-slate-700 dark:text-slate-300">{cat}</span>: {count}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Tables: Articles & Recent Messages */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent / Top Articles */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-7 dark:border-slate-800 dark:bg-[#101D35]">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h2 className="text-sm font-bold text-[#142B50] dark:text-white">Technical Articles</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('blog')}
              className="text-xs font-semibold text-[#1B65BC] hover:underline dark:text-[#00C2D6]"
            >
              Manage Blog
            </button>
          </div>
          {sortedPosts.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No articles published yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Article</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Views</th>
                    <th className="px-6 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {sortedPosts.map((post) => (
                    <tr key={post.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="max-w-[260px] truncate px-6 py-3 font-medium text-[#142B50] dark:text-slate-100">
                        {post.title}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={
                            post.status === 'published'
                              ? 'font-medium text-emerald-700 dark:text-emerald-400'
                              : 'font-medium text-amber-700 dark:text-amber-400'
                          }
                        >
                          {post.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {post.viewCount}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onEditBlog(post)}
                          className="font-semibold text-[#1B65BC] hover:underline dark:text-[#00C2D6]"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Messages */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-5 dark:border-slate-800 dark:bg-[#101D35]">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h2 className="text-sm font-bold text-[#142B50] dark:text-white">Recent Inquiries</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('messages')}
              className="text-xs font-semibold text-[#1B65BC] hover:underline dark:text-[#00C2D6]"
            >
              Open Inbox
            </button>
          </div>
          {data.analytics.recentMessages.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No contact messages received yet.
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 px-6 dark:divide-slate-800">
              {data.analytics.recentMessages.map((m) => (
                <li key={m.id} className="flex items-start justify-between gap-3 py-3.5 text-xs">
                  <div className="min-w-0">
                    <p
                      className={`truncate ${
                        m.isRead
                          ? 'font-medium text-slate-600 dark:text-slate-400'
                          : 'font-bold text-[#142B50] dark:text-white'
                      }`}
                    >
                      {!m.isRead && <span className="mr-1.5 text-[#1B65BC] dark:text-[#00C2D6]">Unread ·</span>}
                      {m.subject}
                    </p>
                    <p className="mt-0.5 truncate text-slate-500 dark:text-slate-400">
                      {m.fullName} · {formatReadableDate(m.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('messages')}
                    className="font-semibold text-[#1B65BC] hover:underline shrink-0 dark:text-[#00C2D6]"
                  >
                    View
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
