import { Clock, ExternalLink, Eye, Github, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { sanitizeUrl } from '../lib/markdown.ts';
import { formatReadableDate } from '../lib/portfolio-utils.ts';
import type { BlogPost, ProjectItem } from '../types/portfolio.ts';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';
import { ProjectVisual } from './ProjectVisual.tsx';

export function ProjectDetailModal({
  project,
  onClose,
}: {
  project: ProjectItem;
  onClose: () => void;
}) {
  const [activeImage, setActiveImage] = useState(project.imageUrl);
  const gallery = Array.from(new Set([project.imageUrl, ...project.galleryUrls].filter(Boolean)));
  const githubHref = sanitizeUrl(project.githubUrl);
  const liveHref = sanitizeUrl(project.liveUrl);

  useEffect(() => {
    setActiveImage(project.imageUrl);
  }, [project]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09111F]/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F1D35]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{project.category}</span>
              {project.organizationContext && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{project.organizationContext}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Eye className="h-3 w-3" />
                {project.viewCount} views
              </span>
            </div>
            <h2
              id="project-modal-title"
              className="mt-1 text-xl font-bold tracking-tight text-[#142B50] sm:text-2xl dark:text-white"
            >
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 sm:p-8">
          <ProjectVisual
            imageUrl={activeImage}
            title={project.title}
            variant={project.visualVariant}
            className="aspect-[16/9] w-full rounded-xl border border-slate-200 dark:border-slate-700"
          />

          {gallery.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {gallery.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setActiveImage(url)}
                  aria-label="Select gallery image"
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition-colors ${
                    activeImage === url
                      ? 'border-[#00C2D6] ring-2 ring-[#00C2D6]/40'
                      : 'border-slate-200 opacity-75 hover:opacity-100 dark:border-slate-700'
                  }`}
                >
                  <img
                    src={url}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Conditional verified URLs only */}
          {(githubHref || liveHref) && (
            <div className="mt-5 flex flex-wrap gap-3">
              {githubHref && (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#142B50] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2457A6] dark:bg-[#2457A6]"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>View Repository</span>
                </a>
              )}
              {liveHref && (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 px-4 text-xs font-semibold text-[#142B50] transition-colors hover:border-[#2457A6] dark:border-slate-600 dark:text-slate-100"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Live Demo</span>
                </a>
              )}
            </div>
          )}

          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-[#142B50] dark:text-white">Project Overview</h3>
              <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {project.overview}
              </p>
            </div>

            {project.responsibilities.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-[#142B50] dark:text-white">Key Responsibilities</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {project.responsibilities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {(project.challenges || project.solutions) && (
              <div className="grid gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-slate-800">
                {project.challenges && (
                  <div>
                    <h3 className="text-sm font-bold text-[#142B50] dark:text-white">Challenges</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {project.challenges}
                    </p>
                  </div>
                )}
                {project.solutions && (
                  <div>
                    <h3 className="text-sm font-bold text-[#142B50] dark:text-white">Solutions</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {project.solutions}
                    </p>
                  </div>
                )}
              </div>
            )}

            {project.architectureNotes && (
              <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
                <h3 className="text-sm font-bold text-[#142B50] dark:text-white">Architecture Notes</h3>
                <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {project.architectureNotes}
                </p>
              </div>
            )}

            {(project.technologies.length > 0 || project.tags.length > 0) && (
              <div className="border-t border-slate-200 pt-5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                {project.technologies.length > 0 && (
                  <p>
                    <span className="font-semibold text-[#142B50] dark:text-slate-200">Technologies: </span>
                    {project.technologies.join(' · ')}
                  </p>
                )}
                {project.tags.length > 0 && (
                  <p className="mt-1.5">
                    <span className="font-semibold text-[#142B50] dark:text-slate-200">Tags: </span>
                    {project.tags.join(' · ')}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BlogReaderModal({
  post,
  onClose,
}: {
  post: BlogPost;
  onClose: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="blog-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09111F]/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <article
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F1D35]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{post.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {post.readingTimeMinutes} min read
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Eye className="h-3 w-3" />
                {post.viewCount} views
              </span>
              {post.publishedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{formatReadableDate(post.publishedAt)}</span>
                </>
              )}
            </div>
            <h2
              id="blog-modal-title"
              className="mt-1 text-xl font-bold tracking-tight text-[#142B50] sm:text-2xl dark:text-white"
            >
              {post.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 sm:px-10 sm:py-8">
          {post.coverImageUrl && !imgFailed && (
            <div className="mb-6 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
              <img
                src={post.coverImageUrl}
                alt={post.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          )}

          <p className="mb-6 border-b border-slate-200 pb-5 text-base leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
            {post.excerpt}
          </p>

          <MarkdownRenderer content={post.content} />

          {post.tags.length > 0 && (
            <div className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span className="font-semibold text-[#142B50] dark:text-slate-200">Topics: </span>
              {post.tags.join(' · ')}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
