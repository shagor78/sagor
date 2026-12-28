import { Printer, X } from 'lucide-react';
import { useEffect } from 'react';
import type { PublicPortfolioData } from '../types/portfolio.ts';

export function ResumeModal({
  data,
  onClose,
}: {
  data: PublicPortfolioData;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const { profile, experiences, education, training, skillCategories, skills, achievements } = data;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09111F]/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F1D35]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 id="resume-modal-title" className="text-base font-semibold text-[#142B50] dark:text-white">
            Curriculum Vitae — {profile.fullName}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#142B50] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2457A6] dark:bg-[#2457A6]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div id="printable-resume" className="overflow-y-auto bg-white p-8 text-slate-900 sm:p-10">
          {/* Header */}
          <div className="border-b-2 border-[#142B50] pb-5">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#142B50]">
              {profile.fullName}
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#2457A6]">{profile.professionalTitle}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
              <span>{profile.location}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.phone}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.email}</span>
            </div>
          </div>

          {/* Summary */}
          <section className="mt-6">
            <h3 className="text-xs font-bold tracking-wider text-[#142B50]">PROFESSIONAL SUMMARY</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{profile.aboutSummary}</p>
          </section>

          {/* Experience */}
          <section className="mt-6">
            <h3 className="text-xs font-bold tracking-wider text-[#142B50]">PROFESSIONAL EXPERIENCE</h3>
            <div className="mt-3 space-y-4">
              {experiences.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900">
                      {exp.role} — {exp.company}
                      {exp.companyNote ? ` (${exp.companyNote})` : ''}
                    </h4>
                    <span className="text-xs font-medium text-slate-600">{exp.period}</span>
                  </div>
                  <p className="text-xs text-slate-500">{exp.location}</p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700">
                    {exp.responsibilities.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Skills */}
          <section className="mt-6">
            <h3 className="text-xs font-bold tracking-wider text-[#142B50]">TECHNICAL SKILLS</h3>
            <div className="mt-2 grid gap-2 text-xs text-slate-700 sm:grid-cols-2">
              {skillCategories.map((cat) => {
                const items = skills.filter((s) => s.categoryId === cat.id);
                if (items.length === 0) return null;
                return (
                  <div key={cat.id}>
                    <span className="font-bold text-slate-900">{cat.name}: </span>
                    <span>{items.map((i) => i.name).join(', ')}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Achievement */}
          {achievements.length > 0 && (
            <section className="mt-6">
              <h3 className="text-xs font-bold tracking-wider text-[#142B50]">AWARDS &amp; RECOGNITION</h3>
              <div className="mt-2 space-y-2">
                {achievements.map((ach) => (
                  <div key={ach.id} className="text-xs text-slate-700">
                    <p className="font-bold text-slate-900">
                      {ach.title}
                      {ach.subtitle ? ` — "${ach.subtitle}"` : ''} · {ach.organization}
                      {ach.dateLabel ? ` (${ach.dateLabel})` : ''}
                    </p>
                    <p className="mt-0.5 leading-relaxed">{ach.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education & Training */}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <section>
              <h3 className="text-xs font-bold tracking-wider text-[#142B50]">EDUCATION</h3>
              <div className="mt-2 space-y-2.5 text-xs">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <p className="font-bold text-slate-900">{edu.degree}</p>
                    <p className="text-slate-600">{edu.institution}</p>
                    <p className="text-slate-500">
                      {edu.gradeLabel}: {edu.gradeValue} · Passing Year: {edu.passingYear}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-xs font-bold tracking-wider text-[#142B50]">PROFESSIONAL TRAINING</h3>
              <div className="mt-2 space-y-2.5 text-xs">
                {training.map((tr) => (
                  <div key={tr.id}>
                    <p className="font-bold text-slate-900">{tr.title}</p>
                    <p className="text-slate-600">
                      {tr.provider}
                      {tr.location ? `, ${tr.location}` : ''}
                    </p>
                    <p className="text-slate-500">
                      {tr.duration}
                      {tr.year ? ` (${tr.year})` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
