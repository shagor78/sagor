import { Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { estimateReadingTime } from '../lib/markdown.ts';
import type {
  AchievementItem,
  BlogPost,
  EducationItem,
  ExperienceItem,
  MediaAsset,
  ProjectItem,
  TrainingItem,
} from '../types/portfolio.ts';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function commaToArray(text: string): string[] {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

const inputCls =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2457A6] focus:outline-none focus:ring-2 focus:ring-[#00C2D6]/30 dark:border-slate-700 dark:bg-[#0B1526] dark:text-white';
const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-300';

export function ProjectEditorModal({
  initial,
  media,
  onSave,
  onClose,
}: {
  initial: ProjectItem | null;
  media: MediaAsset[];
  onSave: (payload: Record<string, unknown>, id?: string) => Promise<void>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState(initial?.category ?? 'Systems Deployment');
  const [organizationContext, setOrganizationContext] = useState(initial?.organizationContext ?? '');
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? '');
  const [overview, setOverview] = useState(initial?.overview ?? '');
  const [responsibilitiesText, setResponsibilitiesText] = useState((initial?.responsibilities ?? []).join('\n'));
  const [challenges, setChallenges] = useState(initial?.challenges ?? '');
  const [solutions, setSolutions] = useState(initial?.solutions ?? '');
  const [architectureNotes, setArchitectureNotes] = useState(initial?.architectureNotes ?? '');
  const [technologiesText, setTechnologiesText] = useState((initial?.technologies ?? []).join(', '));
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(', '));
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '');
  const [visualVariant, setVisualVariant] = useState<ProjectItem['visualVariant']>(
    initial?.visualVariant ?? 'default',
  );
  const [githubUrl, setGithubUrl] = useState(initial?.githubUrl ?? '');
  const [liveUrl, setLiveUrl] = useState(initial?.liveUrl ?? '');
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 10);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(
        {
          title,
          category,
          organizationContext,
          shortDescription,
          overview,
          responsibilities: linesToArray(responsibilitiesText),
          challenges,
          solutions,
          architectureNotes,
          technologies: commaToArray(technologiesText),
          tags: commaToArray(tagsText),
          imageUrl,
          galleryUrls: imageUrl ? [imageUrl] : [],
          visualVariant,
          githubUrl,
          liveUrl,
          isFeatured,
          sortOrder: Number(sortOrder) || 0,
        },
        initial?.id,
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#09111F]/70 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#101D35]"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h3 className="text-base font-bold text-[#142B50] dark:text-white">
            {initial ? 'Edit Project' : 'New Project'}
          </h3>
          <button type="button" onClick={onClose} aria-label="Close modal" className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Title *</label>
              <input required className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <input required className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Organization Context</label>
              <input className={inputCls} value={organizationContext} onChange={(e) => setOrganizationContext(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Fallback Visual Style</label>
              <select
                className={inputCls}
                value={visualVariant}
                onChange={(e) => setVisualVariant(e.target.value as ProjectItem['visualVariant'])}
              >
                <option value="autopilot">Autopilot / Laptop</option>
                <option value="sccm">SCCM / Server</option>
                <option value="network">Network Topology</option>
                <option value="ftth">FTTH / Wireless</option>
                <option value="cctv">IP CCTV</option>
                <option value="biometric">Biometric</option>
                <option value="default">Default</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>Short Description *</label>
            <input required className={inputCls} value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
          </div>

          <div>
            <label className={labelCls}>Project Overview *</label>
            <textarea required rows={3} className={inputCls} value={overview} onChange={(e) => setOverview(e.target.value)} />
          </div>

          <div>
            <label className={labelCls}>Responsibilities (one per line)</label>
            <textarea rows={3} className={inputCls} value={responsibilitiesText} onChange={(e) => setResponsibilitiesText(e.target.value)} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Challenges</label>
              <textarea rows={2} className={inputCls} value={challenges} onChange={(e) => setChallenges(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Solutions</label>
              <textarea rows={2} className={inputCls} value={solutions} onChange={(e) => setSolutions(e.target.value)} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Architecture Notes</label>
            <textarea rows={2} className={inputCls} value={architectureNotes} onChange={(e) => setArchitectureNotes(e.target.value)} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Technologies (comma-separated)</label>
              <input className={inputCls} value={technologiesText} onChange={(e) => setTechnologiesText(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Tags (comma-separated)</label>
              <input className={inputCls} value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Cover Image URL</label>
            <input className={inputCls} placeholder="/uploads/..." value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
            {media.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {media.slice(0, 6).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setImageUrl(m.url)}
                    className="rounded border border-slate-200 px-2 py-1 text-[11px] text-slate-600 hover:border-[#2457A6] dark:border-slate-700 dark:text-slate-300"
                  >
                    Use: {m.originalName}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>GitHub Repository URL (optional)</label>
              <input className={inputCls} placeholder="Leave blank if none" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Live Demo URL (optional)</label>
              <input className={inputCls} placeholder="Leave blank if none" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              Featured Project
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              Order:
              <input
                type="number"
                className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-[#0B1526]"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-[#142B50] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2457A6] disabled:opacity-60 dark:bg-[#2457A6]">
            {saving ? 'Saving...' : 'Save Project'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function BlogEditorModal({
  initial,
  media,
  onSave,
  onClose,
}: {
  initial: BlogPost | null;
  media: MediaAsset[];
  onSave: (payload: Record<string, unknown>, id?: string) => Promise<void>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState(initial?.category ?? 'Systems Deployment');
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? '');
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(', '));
  const [coverImageUrl, setCoverImageUrl] = useState(initial?.coverImageUrl ?? '');
  const [status, setStatus] = useState<'draft' | 'published'>(initial?.status ?? 'draft');
  const [content, setContent] = useState(
    initial?.content ?? '## Introduction\n\nWrite your technical notes here using Markdown.\n\n```powershell\nipconfig /all\n```',
  );
  const [saving, setSaving] = useState(false);

  const readTime = estimateReadingTime(content);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(
        {
          title,
          category,
          excerpt,
          content,
          tags: commaToArray(tagsText),
          coverImageUrl,
          status,
        },
        initial?.id,
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#09111F]/70 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#101D35]"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-[#142B50] dark:text-white">
              {initial ? 'Edit Article' : 'New Technical Article'}
            </h3>
            <p className="text-xs text-slate-500">Estimated reading time: {readTime} min</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close modal" className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 gap-6 overflow-y-auto p-6 lg:grid-cols-2">
          {/* Left: Form + Markdown Editor */}
          <div className="space-y-4">
            <div>
              <label className={labelCls}>Title *</label>
              <input required className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Category *</label>
                <input required className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Status</label>
                <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls}>Excerpt *</label>
              <input required className={inputCls} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Tags (comma-separated)</label>
                <input className={inputCls} value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Cover Image URL</label>
                <input className={inputCls} value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} />
              </div>
            </div>
            {media.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {media.slice(0, 5).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCoverImageUrl(m.url)}
                    className="rounded border border-slate-200 px-2 py-0.5 text-[11px] text-slate-600 hover:border-[#2457A6] dark:border-slate-700 dark:text-slate-300"
                  >
                    {m.originalName}
                  </button>
                ))}
              </div>
            )}
            <div>
              <label className={labelCls}>Markdown Content *</label>
              <textarea
                required
                rows={13}
                className={`${inputCls} font-mono text-xs leading-relaxed`}
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>
          </div>

          {/* Right: Live Safe Markdown Preview */}
          <div className="flex flex-col rounded-xl border border-slate-200 bg-[#F7F9FC] p-5 dark:border-slate-800 dark:bg-[#0B1526]">
            <p className="mb-3 border-b border-slate-200 pb-2 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Live Preview (Safe Markdown Rendering)
            </p>
            <div className="flex-1 overflow-y-auto">
              <h4 className="mb-3 text-xl font-bold text-[#142B50] dark:text-white">
                {title || 'Article Title'}
              </h4>
              <MarkdownRenderer content={content} />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-[#142B50] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2457A6] disabled:opacity-60 dark:bg-[#2457A6]">
            {saving ? 'Saving...' : status === 'published' ? 'Save & Publish' : 'Save Draft'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function CareerCredentialsPanel({
  experiences,
  education,
  training,
  achievements,
  media,
  onApi,
}: {
  experiences: ExperienceItem[];
  education: EducationItem[];
  training: TrainingItem[];
  achievements: AchievementItem[];
  media: MediaAsset[];
  onApi: (method: string, path: string, body?: unknown) => Promise<void>;
}) {
  const [subTab, setSubTab] = useState<'experience' | 'education' | 'training' | 'achievements'>('experience');
  const [expForm, setExpForm] = useState({
    id: '',
    role: '',
    company: '',
    companyNote: '',
    period: '',
    location: '',
    summary: '',
    responsibilities: '',
    isCurrent: false,
    sortOrder: 10,
  });
  const [eduForm, setEduForm] = useState({
    id: '',
    degree: '',
    institution: '',
    location: '',
    gradeLabel: 'CGPA',
    gradeValue: '',
    passingYear: '',
    details: '',
    sortOrder: 10,
  });
  const [trForm, setTrForm] = useState({
    id: '',
    title: '',
    provider: '',
    location: '',
    duration: '',
    year: '',
    details: '',
    sortOrder: 10,
  });
  const [achForm, setAchForm] = useState({
    id: '',
    title: '',
    subtitle: '',
    organization: '',
    description: '',
    dateLabel: '',
    certificateUrl: '',
    isFeatured: true,
    sortOrder: 1,
  });

  const resetExp = () =>
    setExpForm({ id: '', role: '', company: '', companyNote: '', period: '', location: '', summary: '', responsibilities: '', isCurrent: false, sortOrder: 10 });
  const resetEdu = () =>
    setEduForm({ id: '', degree: '', institution: '', location: '', gradeLabel: 'CGPA', gradeValue: '', passingYear: '', details: '', sortOrder: 10 });
  const resetTr = () =>
    setTrForm({ id: '', title: '', provider: '', location: '', duration: '', year: '', details: '', sortOrder: 10 });
  const resetAch = () =>
    setAchForm({ id: '', title: '', subtitle: '', organization: '', description: '', dateLabel: '', certificateUrl: '', isFeatured: true, sortOrder: 1 });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 w-fit dark:bg-[#0B1526]">
        {(['experience', 'education', 'training', 'achievements'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSubTab(tab)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold capitalize transition-colors ${
              subTab === tab
                ? 'bg-white text-[#142B50] shadow-sm dark:bg-[#2457A6] dark:text-white'
                : 'text-slate-600 hover:text-[#142B50] dark:text-slate-400'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {subTab === 'experience' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {experiences.map((exp) => (
              <div key={exp.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#101D35]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#142B50] dark:text-white">{exp.role}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{exp.company} · {exp.period}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpForm({
                          id: exp.id,
                          role: exp.role,
                          company: exp.company,
                          companyNote: exp.companyNote || '',
                          period: exp.period,
                          location: exp.location,
                          summary: exp.summary,
                          responsibilities: exp.responsibilities.join('\n'),
                          isCurrent: exp.isCurrent,
                          sortOrder: exp.sortOrder,
                        })
                      }
                      className="text-xs font-semibold text-[#2457A6] hover:underline dark:text-[#00C2D6]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${exp.role}`}
                      onClick={() => onApi('DELETE', `/api/admin/experiences/${exp.id}`)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const payload = {
                role: expForm.role,
                company: expForm.company,
                companyNote: expForm.companyNote,
                period: expForm.period,
                location: expForm.location,
                summary: expForm.summary,
                responsibilities: linesToArray(expForm.responsibilities),
                isCurrent: expForm.isCurrent,
                sortOrder: Number(expForm.sortOrder) || 10,
              };
              await onApi(expForm.id ? 'PUT' : 'POST', expForm.id ? `/api/admin/experiences/${expForm.id}` : '/api/admin/experiences', payload);
              resetExp();
            }}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#101D35]"
          >
            <h4 className="text-sm font-bold text-[#142B50] dark:text-white">{expForm.id ? 'Edit Experience' : 'Add Experience'}</h4>
            <input required placeholder="Role title" className={inputCls} value={expForm.role} onChange={(e) => setExpForm({ ...expForm, role: e.target.value })} />
            <input required placeholder="Company name" className={inputCls} value={expForm.company} onChange={(e) => setExpForm({ ...expForm, company: e.target.value })} />
            <input placeholder="Company note (optional)" className={inputCls} value={expForm.companyNote} onChange={(e) => setExpForm({ ...expForm, companyNote: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Period" className={inputCls} value={expForm.period} onChange={(e) => setExpForm({ ...expForm, period: e.target.value })} />
              <input required placeholder="Location" className={inputCls} value={expForm.location} onChange={(e) => setExpForm({ ...expForm, location: e.target.value })} />
            </div>
            <textarea rows={2} placeholder="Brief summary" className={inputCls} value={expForm.summary} onChange={(e) => setExpForm({ ...expForm, summary: e.target.value })} />
            <textarea rows={4} placeholder="Responsibilities (one per line)" className={inputCls} value={expForm.responsibilities} onChange={(e) => setExpForm({ ...expForm, responsibilities: e.target.value })} />
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={expForm.isCurrent} onChange={(e) => setExpForm({ ...expForm, isCurrent: e.target.checked })} />
                Current role
              </label>
              <input type="number" className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-xs dark:border-slate-700 dark:bg-[#0B1526]" value={expForm.sortOrder} onChange={(e) => setExpForm({ ...expForm, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-[#142B50] px-4 py-2 text-xs font-semibold text-white dark:bg-[#2457A6]">
                <Plus className="h-3.5 w-3.5" /> {expForm.id ? 'Update' : 'Add'}
              </button>
              {expForm.id && (
                <button type="button" onClick={resetExp} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold dark:border-slate-700">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {subTab === 'education' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {education.map((edu) => (
              <div key={edu.id} className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#101D35]">
                <div>
                  <p className="text-sm font-bold text-[#142B50] dark:text-white">{edu.degree}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{edu.institution} · {edu.gradeLabel} {edu.gradeValue} · {edu.passingYear}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setEduForm({ ...edu })} className="text-xs font-semibold text-[#2457A6] dark:text-[#00C2D6]">Edit</button>
                  <button type="button" aria-label={`Delete ${edu.degree}`} onClick={() => onApi('DELETE', `/api/admin/education/${edu.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onApi(eduForm.id ? 'PUT' : 'POST', eduForm.id ? `/api/admin/education/${eduForm.id}` : '/api/admin/education', {
                degree: eduForm.degree,
                institution: eduForm.institution,
                location: eduForm.location,
                gradeLabel: eduForm.gradeLabel,
                gradeValue: eduForm.gradeValue,
                passingYear: eduForm.passingYear,
                details: eduForm.details,
                sortOrder: Number(eduForm.sortOrder) || 10,
              });
              resetEdu();
            }}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#101D35]"
          >
            <h4 className="text-sm font-bold text-[#142B50] dark:text-white">{eduForm.id ? 'Edit Education' : 'Add Education'}</h4>
            <input required placeholder="Degree" className={inputCls} value={eduForm.degree} onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })} />
            <input required placeholder="Institution" className={inputCls} value={eduForm.institution} onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })} />
            <div className="grid grid-cols-3 gap-2">
              <input placeholder="Grade Label" className={inputCls} value={eduForm.gradeLabel} onChange={(e) => setEduForm({ ...eduForm, gradeLabel: e.target.value })} />
              <input placeholder="Value" className={inputCls} value={eduForm.gradeValue} onChange={(e) => setEduForm({ ...eduForm, gradeValue: e.target.value })} />
              <input required placeholder="Year" className={inputCls} value={eduForm.passingYear} onChange={(e) => setEduForm({ ...eduForm, passingYear: e.target.value })} />
            </div>
            <textarea rows={2} placeholder="Details" className={inputCls} value={eduForm.details} onChange={(e) => setEduForm({ ...eduForm, details: e.target.value })} />
            <div className="flex gap-2">
              <button type="submit" className="rounded-lg bg-[#142B50] px-4 py-2 text-xs font-semibold text-white dark:bg-[#2457A6]">{eduForm.id ? 'Update' : 'Add'}</button>
              {eduForm.id && <button type="button" onClick={resetEdu} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold dark:border-slate-700">Cancel</button>}
            </div>
          </form>
        </div>
      )}

      {subTab === 'training' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {training.map((tr) => (
              <div key={tr.id} className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#101D35]">
                <div>
                  <p className="text-sm font-bold text-[#142B50] dark:text-white">{tr.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{tr.provider} · {tr.duration} ({tr.year})</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setTrForm({ ...tr })} className="text-xs font-semibold text-[#2457A6] dark:text-[#00C2D6]">Edit</button>
                  <button type="button" aria-label={`Delete ${tr.title}`} onClick={() => onApi('DELETE', `/api/admin/training/${tr.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onApi(trForm.id ? 'PUT' : 'POST', trForm.id ? `/api/admin/training/${trForm.id}` : '/api/admin/training', {
                title: trForm.title,
                provider: trForm.provider,
                location: trForm.location,
                duration: trForm.duration,
                year: trForm.year,
                details: trForm.details,
                sortOrder: Number(trForm.sortOrder) || 10,
              });
              resetTr();
            }}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#101D35]"
          >
            <h4 className="text-sm font-bold text-[#142B50] dark:text-white">{trForm.id ? 'Edit Training' : 'Add Training'}</h4>
            <input required placeholder="Training title" className={inputCls} value={trForm.title} onChange={(e) => setTrForm({ ...trForm, title: e.target.value })} />
            <input required placeholder="Provider / Institute" className={inputCls} value={trForm.provider} onChange={(e) => setTrForm({ ...trForm, provider: e.target.value })} />
            <div className="grid grid-cols-3 gap-2">
              <input placeholder="Location" className={inputCls} value={trForm.location} onChange={(e) => setTrForm({ ...trForm, location: e.target.value })} />
              <input placeholder="Duration" className={inputCls} value={trForm.duration} onChange={(e) => setTrForm({ ...trForm, duration: e.target.value })} />
              <input placeholder="Year" className={inputCls} value={trForm.year} onChange={(e) => setTrForm({ ...trForm, year: e.target.value })} />
            </div>
            <textarea rows={2} placeholder="Details" className={inputCls} value={trForm.details} onChange={(e) => setTrForm({ ...trForm, details: e.target.value })} />
            <div className="flex gap-2">
              <button type="submit" className="rounded-lg bg-[#142B50] px-4 py-2 text-xs font-semibold text-white dark:bg-[#2457A6]">{trForm.id ? 'Update' : 'Add'}</button>
              {trForm.id && <button type="button" onClick={resetTr} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold dark:border-slate-700">Cancel</button>}
            </div>
          </form>
        </div>
      )}

      {subTab === 'achievements' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {achievements.map((ach) => (
              <div key={ach.id} className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#101D35]">
                <div>
                  <p className="text-sm font-bold text-[#142B50] dark:text-white">{ach.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{ach.organization}{ach.dateLabel ? ` · ${ach.dateLabel}` : ''}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAchForm({ ...ach })} className="text-xs font-semibold text-[#2457A6] dark:text-[#00C2D6]">Edit</button>
                  <button type="button" aria-label={`Delete ${ach.title}`} onClick={() => onApi('DELETE', `/api/admin/achievements/${ach.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onApi(achForm.id ? 'PUT' : 'POST', achForm.id ? `/api/admin/achievements/${achForm.id}` : '/api/admin/achievements', {
                title: achForm.title,
                subtitle: achForm.subtitle,
                organization: achForm.organization,
                description: achForm.description,
                dateLabel: achForm.dateLabel,
                certificateUrl: achForm.certificateUrl,
                isFeatured: achForm.isFeatured,
                sortOrder: Number(achForm.sortOrder) || 1,
              });
              resetAch();
            }}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#101D35]"
          >
            <h4 className="text-sm font-bold text-[#142B50] dark:text-white">{achForm.id ? 'Edit Achievement' : 'Add Achievement'}</h4>
            <input required placeholder="Award title" className={inputCls} value={achForm.title} onChange={(e) => setAchForm({ ...achForm, title: e.target.value })} />
            <input placeholder="Subtitle" className={inputCls} value={achForm.subtitle} onChange={(e) => setAchForm({ ...achForm, subtitle: e.target.value })} />
            <input required placeholder="Organization" className={inputCls} value={achForm.organization} onChange={(e) => setAchForm({ ...achForm, organization: e.target.value })} />
            <input placeholder="Verified Date (optional)" className={inputCls} value={achForm.dateLabel} onChange={(e) => setAchForm({ ...achForm, dateLabel: e.target.value })} />
            <input placeholder="Certificate Image URL (/uploads/...)" className={inputCls} value={achForm.certificateUrl} onChange={(e) => setAchForm({ ...achForm, certificateUrl: e.target.value })} />
            {media.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {media.slice(0, 4).map((m) => (
                  <button key={m.id} type="button" onClick={() => setAchForm({ ...achForm, certificateUrl: m.url })} className="rounded border border-slate-200 px-2 py-0.5 text-[11px] dark:border-slate-700">
                    Use: {m.originalName}
                  </button>
                ))}
              </div>
            )}
            <textarea required rows={3} placeholder="Description" className={inputCls} value={achForm.description} onChange={(e) => setAchForm({ ...achForm, description: e.target.value })} />
            <div className="flex gap-2">
              <button type="submit" className="rounded-lg bg-[#142B50] px-4 py-2 text-xs font-semibold text-white dark:bg-[#2457A6]">{achForm.id ? 'Update' : 'Add'}</button>
              {achForm.id && <button type="button" onClick={resetAch} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold dark:border-slate-700">Cancel</button>}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
