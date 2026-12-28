import { motion } from 'framer-motion';
import {
  ArrowUp,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  GitFork,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Network,
  Phone,
  Search,
  Send,
  Server,
  Star,
  Wrench,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { sanitizeUrl } from '../lib/markdown.ts';
import {
  filterBlogPosts,
  filterProjects,
  formatReadableDate,
  getAllBlogCategories,
  getAllProjectCategories,
  getAllProjectTags,
  validateContactForm,
} from '../lib/portfolio-utils.ts';
import type {
  BlogPost,
  GitHubProfileResponse,
  ProjectItem,
  PublicPortfolioData,
} from '../types/portfolio.ts';
import { BlogReaderModal, ProjectDetailModal } from './DetailModals.tsx';
import { HeroSection } from './HeroSection.tsx';
import { Navbar } from './Navbar.tsx';
import { ProjectVisual } from './ProjectVisual.tsx';
import { ResumeModal } from './ResumeModal.tsx';

function skillCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('system') || lower.includes('deploy')) return Server;
  if (lower.includes('network') || lower.includes('hardware')) return Network;
  return Wrench;
}

export function PublicPortfolio({
  data,
  theme,
  onToggleTheme,
  onProjectViewed,
  onPostViewed,
}: {
  data: PublicPortfolioData;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onProjectViewed: (projectId: string, newCount: number) => void;
  onPostViewed: (slug: string, newCount: number) => void;
}) {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [expandedExpIds, setExpandedExpIds] = useState<Set<string>>(
    () => new Set(data.experiences.slice(0, 1).map((e) => e.id)),
  );

  // Project filters
  const [projectSearch, setProjectSearch] = useState('');
  const [projectCategory, setProjectCategory] = useState('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showAllTags, setShowAllTags] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  // Blog filters
  const [blogSearch, setBlogSearch] = useState('');
  const [blogCategory, setBlogCategory] = useState('all');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  // GitHub Integration
  const [github, setGithub] = useState<GitHubProfileResponse | null>(null);
  const [githubLoading, setGithubLoading] = useState(false);

  // Contact Form
  const [contact, setContact] = useState({
    fullName: '',
    email: '',
    subject: '',
    message: '',
    website: '', // honeypot
  });
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const [contactStatus, setContactStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [contactMessage, setContactMessage] = useState('');

  // Load GitHub data only when configured in Admin Settings
  useEffect(() => {
    let active = true;
    const loadGitHub = async () => {
      setGithubLoading(true);
      try {
        const res = await fetch('/api/github');
        if (res.ok && active) {
          const payload = (await res.json()) as GitHubProfileResponse;
          setGithub(payload);
        }
      } catch {
        // Ignore network error gracefully
      } finally {
        if (active) setGithubLoading(false);
      }
    };
    loadGitHub();
    return () => {
      active = false;
    };
  }, [data.profile.githubUsername]);

  const projectCategories = useMemo(() => getAllProjectCategories(data.projects), [data.projects]);
  const projectTags = useMemo(() => getAllProjectTags(data.projects), [data.projects]);
  const filteredProjects = useMemo(
    () => filterProjects(data.projects, projectSearch, projectCategory, selectedTags),
    [data.projects, projectSearch, projectCategory, selectedTags],
  );

  const blogCategories = useMemo(() => getAllBlogCategories(data.blogPosts), [data.blogPosts]);
  const filteredPosts = useMemo(
    () => filterBlogPosts(data.blogPosts, blogSearch, blogCategory),
    [data.blogPosts, blogSearch, blogCategory],
  );

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleExp = (id: string) => {
    setExpandedExpIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const openProjectModal = async (project: ProjectItem) => {
    setActiveProject(project);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(project.id)}/view`, {
        method: 'POST',
      });
      if (res.ok) {
        const result = (await res.json()) as { viewCount: number };
        onProjectViewed(project.id, result.viewCount);
        setActiveProject((curr) =>
          curr && curr.id === project.id ? { ...curr, viewCount: result.viewCount } : curr,
        );
      }
    } catch {
      // Non-critical analytics increment
    }
  };

  const openPostModal = async (post: BlogPost) => {
    setActivePost(post);
    try {
      const res = await fetch(`/api/blog/${encodeURIComponent(post.slug)}/view`, {
        method: 'POST',
      });
      if (res.ok) {
        const result = (await res.json()) as { viewCount: number };
        onPostViewed(post.slug, result.viewCount);
        setActivePost((curr) =>
          curr && curr.slug === post.slug ? { ...curr, viewCount: result.viewCount } : curr,
        );
      }
    } catch {
      // Non-critical analytics increment
    }
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(contact);
    if (!validation.valid) {
      setContactErrors(validation.errors as Record<string, string>);
      setContactStatus('error');
      setContactMessage('Please check the highlighted fields below.');
      return;
    }

    setContactErrors({});
    setContactStatus('submitting');
    setContactMessage('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contact),
      });
      const result = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setContactStatus('error');
        setContactMessage(result.error || 'Could not send your message. Please try again.');
        return;
      }
      setContactStatus('success');
      setContactMessage(result.message || 'Thank you! Your message has been sent.');
      setContact({ fullName: '', email: '', subject: '', message: '', website: '' });
    } catch {
      setContactStatus('error');
      setContactMessage('Network error while sending message. Please try again later.');
    }
  };

  const linkedinHref = sanitizeUrl(data.profile.linkedinUrl);
  const githubHref = sanitizeUrl(data.profile.githubUrl);
  const websiteHref = sanitizeUrl(data.profile.websiteUrl);

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#0F172A] dark:bg-[#09111F] dark:text-[#E2E8F0]">
      <Navbar
        fullName={data.profile.fullName}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <main>
        <HeroSection
          profile={data.profile}
          onDownloadCv={() => setResumeOpen(true)}
          onScrollTo={scrollTo}
        />

        {/* ABOUT SECTION */}
        <section id="about" className="border-b border-slate-200/80 py-20 dark:border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2457A6] dark:text-[#00C2D6]">About</p>
                <h2 className="mt-2 text-balance text-xl font-bold leading-snug tracking-tight text-[#142B50] sm:text-2xl dark:text-white">
                  Reliable enterprise IT support built on hands-on execution
                </h2>
                <p className="mt-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {data.profile.aboutSummary}
                </p>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#101D35]">
                  <h3 className="text-base font-bold text-[#142B50] dark:text-white">Career Highlights</h3>
                  <ul className="mt-5 space-y-3.5">
                    {data.profile.aboutHighlights.map((highlight, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00C2D6]" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* EXPERIENCE TIMELINE */}
        <section id="experience" className="border-b border-slate-200/80 bg-white py-20 dark:border-slate-800/80 dark:bg-[#0B1526]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#2457A6] dark:text-[#00C2D6]">Experience</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142B50] sm:text-4xl dark:text-white">
                Professional timeline
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                Select any role below to expand detailed responsibilities and operational scope.
              </p>
            </div>

            <div className="relative mt-12 space-y-6">
              {/* Vertical timeline rule */}
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-4 top-2 hidden w-px bg-slate-200 sm:block dark:bg-slate-800"
              />

              {data.experiences.map((exp) => {
                const isExpanded = expandedExpIds.has(exp.id);
                return (
                  <div key={exp.id} className="relative sm:pl-12">
                    {/* Timeline node */}
                    <div
                      aria-hidden="true"
                      className={`absolute left-[11px] top-7 hidden h-2.5 w-2.5 rounded-full border-2 sm:block ${
                        exp.isCurrent
                          ? 'border-[#00C2D6] bg-[#00C2D6]'
                          : 'border-[#2457A6] bg-white dark:bg-[#0B1526]'
                      }`}
                    />

                    <div className="rounded-2xl border border-slate-200 bg-[#F7F9FC] transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#101D35] dark:hover:border-slate-700">
                      <button
                        type="button"
                        onClick={() => toggleExp(exp.id)}
                        aria-expanded={isExpanded}
                        className="flex w-full items-start justify-between gap-4 p-6 text-left"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono tabular-nums">{exp.period}</span>
                            <span aria-hidden="true">·</span>
                            <span>{exp.location}</span>
                            {exp.isCurrent && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-[#2457A6] dark:text-[#00C2D6]">Current role</span>
                              </>
                            )}
                          </div>
                          <h3 className="mt-1.5 text-lg font-bold text-[#142B50] sm:text-xl dark:text-white">
                            {exp.role}
                          </h3>
                          <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                            {exp.company}
                            {exp.companyNote ? ` — ${exp.companyNote}` : ''}
                          </p>
                        </div>

                        <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0B1526] dark:text-slate-300">
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-slate-200 px-6 pb-6 pt-4 dark:border-slate-800">
                          {exp.summary && (
                            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                              {exp.summary}
                            </p>
                          )}
                          {exp.responsibilities.length > 0 && (
                            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                              {exp.responsibilities.map((item, i) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* EDUCATION & PROFESSIONAL TRAINING */}
        <section id="education" className="border-b border-slate-200/80 py-20 dark:border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-14 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-sm font-semibold text-[#2457A6] dark:text-[#00C2D6]">Education</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142B50] dark:text-white">
                  Academic background
                </h2>

                <div className="mt-8 space-y-5">
                  {data.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101D35]"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#142B50]/10 text-[#142B50] dark:bg-[#00C2D6]/15 dark:text-[#00C2D6]">
                          <GraduationCap className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            Passing Year: {edu.passingYear} · {edu.gradeLabel}: {edu.gradeValue}
                          </p>
                          <h3 className="mt-1 text-base font-bold text-[#142B50] dark:text-white">
                            {edu.degree}
                          </h3>
                          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                            {edu.institution}
                            {edu.location ? `, ${edu.location}` : ''}
                          </p>
                          {edu.details && (
                            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                              {edu.details}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <p className="text-sm font-semibold text-[#2457A6] dark:text-[#00C2D6]">Professional Training</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142B50] dark:text-white">
                  Practical certifications &amp; courses
                </h2>

                <div className="mt-8 space-y-5">
                  {data.training.map((tr) => (
                    <div
                      key={tr.id}
                      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101D35]"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2457A6]/10 text-[#2457A6] dark:bg-[#00C2D6]/15 dark:text-[#00C2D6]">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            Duration: {tr.duration}
                            {tr.year ? ` (${tr.year})` : ''}
                          </p>
                          <h3 className="mt-1 text-base font-bold text-[#142B50] dark:text-white">
                            {tr.title}
                          </h3>
                          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                            {tr.provider}
                            {tr.location ? `, ${tr.location}` : ''}
                          </p>
                          {tr.details && (
                            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                              {tr.details}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TECHNICAL SKILLS */}
        <section id="skills" className="border-b border-slate-200/80 bg-white py-20 dark:border-slate-800/80 dark:bg-[#0B1526]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#2457A6] dark:text-[#00C2D6]">Technical Skills</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142B50] sm:text-4xl dark:text-white">
                Core IT infrastructure capabilities
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                Verified competencies grouped by operational discipline.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {data.skillCategories.map((category) => {
                const Icon = skillCategoryIcon(category.name);
                const categorySkills = data.skills.filter((s) => s.categoryId === category.id);
                return (
                  <div
                    key={category.id}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-[#F7F9FC] p-6 dark:border-slate-800 dark:bg-[#101D35]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142B50] text-white dark:bg-[#2457A6]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-base font-bold text-[#142B50] dark:text-white">
                        {category.name}
                      </h3>
                    </div>
                    {category.description && (
                      <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {category.description}
                      </p>
                    )}

                    <ul className="mt-5 space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
                      {categorySkills.length === 0 ? (
                        <li className="text-xs text-slate-500">No skills assigned yet.</li>
                      ) : (
                        categorySkills.map((skill) => (
                          <li key={skill.id} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="font-medium text-slate-800 dark:text-slate-200">
                                {skill.name}
                              </span>
                              {(skill.proficiencyLabel || skill.proficiencyPercent !== null) && (
                                <span className="text-xs font-mono tabular-nums text-[#2457A6] dark:text-[#00C2D6]">
                                  {skill.proficiencyLabel}
                                  {skill.proficiencyLabel && skill.proficiencyPercent !== null ? ' · ' : ''}
                                  {skill.proficiencyPercent !== null ? `${skill.proficiencyPercent}%` : ''}
                                </span>
                              )}
                            </div>
                            {skill.proficiencyPercent !== null && (
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div
                                  className="h-full rounded-full bg-[#2457A6] dark:bg-[#00C2D6]"
                                  style={{ width: `${Math.min(100, Math.max(0, skill.proficiencyPercent))}%` }}
                                />
                              </div>
                            )}
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* PROJECTS SHOWCASE */}
        <section id="projects" className="border-b border-slate-200/80 bg-white py-20 dark:border-slate-800/80 dark:bg-[#0B1526]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-[#2457A6] dark:text-[#00C2D6]">Projects Showcase</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142B50] sm:text-4xl dark:text-white">
                  Experience-based IT implementations
                </h2>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                  Documented operational deployments and infrastructure initiatives drawn from verified work experience.
                </p>
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder="Search projects..."
                  aria-label="Search projects"
                  className="h-10 w-full rounded-lg border border-slate-300 bg-[#F7F9FC] pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2457A6] focus:outline-none focus:ring-2 focus:ring-[#00C2D6]/30 dark:border-slate-700 dark:bg-[#101D35] dark:text-white"
                />
              </div>
            </div>

            {/* Category Segmented Tabs */}
            <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1 w-fit dark:bg-[#101D35]">
              <button
                type="button"
                onClick={() => setProjectCategory('all')}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  projectCategory === 'all'
                    ? 'bg-white text-[#142B50] shadow-sm dark:bg-[#2457A6] dark:text-white'
                    : 'text-slate-600 hover:text-[#142B50] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                All Categories
              </button>
              {projectCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setProjectCategory(cat)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    projectCategory === cat
                      ? 'bg-white text-[#142B50] shadow-sm dark:bg-[#2457A6] dark:text-white'
                      : 'text-slate-600 hover:text-[#142B50] dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Interactive Multi-Tag Filter Row */}
            {projectTags.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Filter tags:</span>
                {(showAllTags ? projectTags : projectTags.slice(0, 7)).map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleTag(tag)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#142B50] bg-[#142B50] text-white dark:border-[#00C2D6] dark:bg-[#00C2D6] dark:text-[#09111F]'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-[#101D35] dark:text-slate-300'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
                {projectTags.length > 7 && (
                  <button
                    type="button"
                    onClick={() => setShowAllTags((prev) => !prev)}
                    className="rounded-md px-2 py-1 text-xs font-semibold text-[#2457A6] hover:underline whitespace-nowrap dark:text-[#00C2D6]"
                  >
                    {showAllTags ? 'Show fewer' : `+ ${projectTags.length - 7} more`}
                  </button>
                )}
                {(selectedTags.length > 0 || projectCategory !== 'all' || projectSearch) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTags([]);
                      setProjectCategory('all');
                      setProjectSearch('');
                    }}
                    className="ml-1 text-xs font-semibold text-slate-600 underline-offset-2 hover:underline dark:text-slate-300"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}

            {/* Project Grid */}
            {filteredProjects.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-slate-200 bg-[#F7F9FC] p-12 text-center dark:border-slate-800 dark:bg-[#101D35]">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No projects match the current search or filter selection.
                </p>
              </div>
            ) : (
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project) => (
                  <motion.article
                    key={project.id}
                    layout="position"
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#F7F9FC] transition-colors hover:border-[#2457A6]/50 dark:border-slate-800 dark:bg-[#101D35] dark:hover:border-[#00C2D6]/50"
                  >
                    <ProjectVisual
                      imageUrl={project.imageUrl}
                      title={project.title}
                      variant={project.visualVariant}
                      className="aspect-[4/3] w-full"
                    />
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{project.category}</span>
                        {project.isFeatured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#2457A6] dark:text-[#00C2D6]">Featured</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2 text-lg font-bold tracking-tight text-[#142B50] dark:text-white">
                        {project.title}
                      </h3>

                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {project.shortDescription}
                      </p>

                      {project.tags.length > 0 && (
                        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                          {project.tags.slice(0, 4).join(' · ')}
                        </p>
                      )}

                      <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                        <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          <Eye className="h-3.5 w-3.5" />
                          {project.viewCount} views
                        </span>
                        <button
                          type="button"
                          onClick={() => openProjectModal(project)}
                          className="text-xs font-semibold text-[#142B50] transition-colors hover:text-[#2457A6] dark:text-[#00C2D6] dark:hover:text-cyan-200"
                        >
                          View details →
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* TECHNICAL BLOG SECTION */}
        <section id="blog" className="border-b border-slate-200/80 py-20 dark:border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-[#2457A6] dark:text-[#00C2D6]">Technical Blog</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142B50] sm:text-4xl dark:text-white">
                  Field notes &amp; infrastructure guides
                </h2>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                  Practical checklists, diagnostics workflows, and deployment notes authored in Markdown.
                </p>
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={blogSearch}
                  onChange={(e) => setBlogSearch(e.target.value)}
                  placeholder="Search articles..."
                  aria-label="Search blog articles"
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2457A6] focus:outline-none focus:ring-2 focus:ring-[#00C2D6]/30 dark:border-slate-700 dark:bg-[#101D35] dark:text-white"
                />
              </div>
            </div>

            {blogCategories.length > 0 && (
              <div className="mt-7 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/70 p-1 w-fit dark:bg-[#101D35]">
                <button
                  type="button"
                  onClick={() => setBlogCategory('all')}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    blogCategory === 'all'
                      ? 'bg-white text-[#142B50] shadow-sm dark:bg-[#2457A6] dark:text-white'
                      : 'text-slate-600 hover:text-[#142B50] dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  All Topics
                </button>
                {blogCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setBlogCategory(cat)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      blogCategory === cat
                        ? 'bg-white text-[#142B50] shadow-sm dark:bg-[#2457A6] dark:text-white'
                        : 'text-slate-600 hover:text-[#142B50] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {filteredPosts.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#101D35]">
                <p className="text-sm text-slate-600 dark:text-slate-400">No published articles match your filter.</p>
              </div>
            ) : (
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredPosts.map((post) => (
                  <article
                    key={post.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-[#2457A6]/50 dark:border-slate-800 dark:bg-[#101D35] dark:hover:border-[#00C2D6]/50"
                  >
                    {post.coverImageUrl ? (
                      <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={post.coverImageUrl}
                          alt={post.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-[#142B50] to-[#2457A6] text-white">
                        <BookOpen className="h-8 w-8 text-[#00C2D6]" />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {post.readingTimeMinutes} min read
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-bold tracking-tight text-[#142B50] dark:text-white">
                        {post.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {post.excerpt}
                      </p>
                      <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {post.publishedAt ? formatReadableDate(post.publishedAt) : 'Published'} · {post.viewCount} views
                        </span>
                        <button
                          type="button"
                          onClick={() => openPostModal(post)}
                          className="font-semibold text-[#142B50] transition-colors hover:text-[#2457A6] dark:text-[#00C2D6]"
                        >
                          Read →
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* GITHUB INTEGRATION SECTION (Verified username only) */}
        <section id="github" className="border-b border-slate-200/80 bg-white py-16 dark:border-slate-800/80 dark:bg-[#0B1526]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#2457A6] dark:text-[#00C2D6]">GitHub Integration</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#142B50] dark:text-white">
                  Public repositories &amp; code activity
                </h2>
              </div>
              {github?.configured && github.profileUrl && (
                <a
                  href={github.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 px-4 text-xs font-semibold text-[#142B50] transition-colors hover:border-[#2457A6] dark:border-slate-700 dark:text-white"
                >
                  <Github className="h-4 w-4" />
                  <span>@{github.username}</span>
                </a>
              )}
            </div>

            {githubLoading ? (
              <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">Checking GitHub connection...</p>
            ) : !github?.configured ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-[#F7F9FC] p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-[#101D35] dark:text-slate-300">
                <p className="font-semibold text-[#142B50] dark:text-white">No GitHub username linked yet</p>
                <p className="mt-1 max-w-[68ch] text-slate-600 dark:text-slate-400">
                  Public repository cards will appear here once a verified GitHub profile is connected.
                </p>
              </div>
            ) : github.error ? (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F7F9FC] p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-[#101D35] dark:text-slate-300">
                {github.error}
              </div>
            ) : github.repos.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F7F9FC] p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-[#101D35] dark:text-slate-300">
                No public repositories found for @{github.username}.
              </div>
            ) : (
              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {github.repos.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col rounded-2xl border border-slate-200 bg-[#F7F9FC] p-5 transition-colors hover:border-[#2457A6]/50 dark:border-slate-800 dark:bg-[#101D35] dark:hover:border-[#00C2D6]/50"
                  >
                    <h3 className="text-base font-bold text-[#142B50] dark:text-white">{repo.name}</h3>
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {repo.description || 'No description provided.'}
                    </p>
                    <div className="mt-4 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                      {repo.language && <span>{repo.language}</span>}
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Star className="h-3.5 w-3.5" />
                        {repo.stargazers_count}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <GitFork className="h-3.5 w-3.5" />
                        {repo.forks_count}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section id="contact" className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-sm font-semibold text-[#2457A6] dark:text-[#00C2D6]">Contact</p>
                <h2 className="mt-2 text-balance text-3xl font-bold tracking-tight text-[#142B50] sm:text-4xl dark:text-white">
                  Let&apos;s discuss IT support &amp; infrastructure
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Available for professional inquiries, enterprise support roles, systems deployment collaborations, and technical networking consultations.
                </p>

                <div className="mt-8 space-y-4">
                  <a
                    href={`mailto:${data.profile.email}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm transition-colors hover:border-[#2457A6]/50 dark:border-slate-800 dark:bg-[#101D35] dark:hover:border-[#00C2D6]/50"
                  >
                    <Mail className="h-5 w-5 shrink-0 text-[#2457A6] dark:text-[#00C2D6]" />
                    <span className="font-medium text-slate-800 dark:text-slate-200">{data.profile.email}</span>
                  </a>
                  <a
                    href={`tel:${data.profile.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm transition-colors hover:border-[#2457A6]/50 dark:border-slate-800 dark:bg-[#101D35] dark:hover:border-[#00C2D6]/50"
                  >
                    <Phone className="h-5 w-5 shrink-0 text-[#2457A6] dark:text-[#00C2D6]" />
                    <span className="font-mono font-medium tabular-nums text-slate-800 dark:text-slate-200">
                      {data.profile.phone}
                    </span>
                  </a>
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-[#101D35]">
                    <MapPin className="h-5 w-5 shrink-0 text-[#2457A6] dark:text-[#00C2D6]" />
                    <span className="text-slate-700 dark:text-slate-300">{data.profile.location}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  noValidate
                  className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#101D35]"
                >
                  {/* Honeypot field hidden from human users */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Leave empty</label>
                    <input
                      id="contact-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={contact.website}
                      onChange={(e) => setContact((c) => ({ ...c, website: e.target.value }))}
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-sm font-medium text-[#142B50] dark:text-slate-200">
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={contact.fullName}
                        onChange={(e) => setContact((c) => ({ ...c, fullName: e.target.value }))}
                        placeholder="Your full name"
                        className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-[#F7F9FC] px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2457A6] focus:outline-none focus:ring-2 focus:ring-[#00C2D6]/30 dark:border-slate-700 dark:bg-[#0B1526] dark:text-white"
                      />
                      {contactErrors.fullName && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">{contactErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-sm font-medium text-[#142B50] dark:text-slate-200">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={contact.email}
                        onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                        placeholder="you@example.com"
                        className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-[#F7F9FC] px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2457A6] focus:outline-none focus:ring-2 focus:ring-[#00C2D6]/30 dark:border-slate-700 dark:bg-[#0B1526] dark:text-white"
                      />
                      {contactErrors.email && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">{contactErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5">
                    <label htmlFor="contact-subject" className="block text-sm font-medium text-[#142B50] dark:text-slate-200">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      value={contact.subject}
                      onChange={(e) => setContact((c) => ({ ...c, subject: e.target.value }))}
                      placeholder="How can I help?"
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-[#F7F9FC] px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2457A6] focus:outline-none focus:ring-2 focus:ring-[#00C2D6]/30 dark:border-slate-700 dark:bg-[#0B1526] dark:text-white"
                    />
                    {contactErrors.subject && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{contactErrors.subject}</p>
                    )}
                  </div>

                  <div className="mt-5">
                    <label htmlFor="contact-message" className="block text-sm font-medium text-[#142B50] dark:text-slate-200">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={contact.message}
                      onChange={(e) => setContact((c) => ({ ...c, message: e.target.value }))}
                      placeholder="Write your message here..."
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#F7F9FC] p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2457A6] focus:outline-none focus:ring-2 focus:ring-[#00C2D6]/30 dark:border-slate-700 dark:bg-[#0B1526] dark:text-white"
                    />
                    {contactErrors.message && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{contactErrors.message}</p>
                    )}
                  </div>

                  {contactStatus === 'success' && (
                    <div role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                      {contactMessage}
                    </div>
                  )}

                  {contactStatus === 'error' && contactMessage && (
                    <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300">
                      {contactMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={contactStatus === 'submitting'}
                    className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#142B50] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2457A6] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C2D6] dark:bg-[#2457A6] dark:hover:bg-[#2D68C4]"
                  >
                    <Send className="h-4 w-4" />
                    <span>{contactStatus === 'submitting' ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-[#09111F]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="text-base font-bold text-[#142B50] dark:text-white">{data.profile.fullName}</p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              IT Support Professional · {data.profile.email} · {data.profile.phone}
            </p>
            {(linkedinHref || githubHref || websiteHref) && (
              <div className="mt-2.5 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                {linkedinHref && (
                  <a href={linkedinHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#142B50] dark:hover:text-[#00C2D6]">
                    <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                  </a>
                )}
                {githubHref && (
                  <a href={githubHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#142B50] dark:hover:text-[#00C2D6]">
                    <Github className="h-3.5 w-3.5" /> GitHub
                  </a>
                )}
                {websiteHref && (
                  <a href={websiteHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#142B50] dark:hover:text-[#00C2D6]">
                    <Globe className="h-3.5 w-3.5" /> Website
                  </a>
                )}
              </div>
            )}
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-500">
              © {new Date().getFullYear()} {data.profile.fullName}. All rights reserved.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-[#F7F9FC] px-4 text-xs font-semibold text-[#142B50] transition-colors hover:border-[#2457A6] dark:border-slate-700 dark:bg-[#101D35] dark:text-slate-200"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>Back to top</span>
          </button>
        </div>
      </footer>

      {resumeOpen && <ResumeModal data={data} onClose={() => setResumeOpen(false)} />}
      {activeProject && (
        <ProjectDetailModal project={activeProject} onClose={() => setActiveProject(null)} />
      )}
      {activePost && <BlogReaderModal post={activePost} onClose={() => setActivePost(null)} />}
    </div>
  );
}
