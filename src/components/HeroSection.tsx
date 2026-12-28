import { motion } from 'framer-motion';
import { ArrowDownRight, Download, Github, Globe, Linkedin, Mail, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProfileSettings } from '../types/portfolio.ts';
import { sanitizeUrl } from '../lib/markdown.ts';

function useTypingRole(roles: string[]) {
  const safeRoles = roles.length > 0 ? roles : ['IT Support Professional'];
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayText, setDisplayText] = useState(safeRoles[0]);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayText(safeRoles[0]);
      return;
    }

    const current = safeRoles[roleIndex % safeRoles.length];
    let timeoutId: ReturnType<typeof setTimeout>;

    if (!isDeleting && displayText === current) {
      timeoutId = setTimeout(() => setIsDeleting(true), 2600);
    } else if (isDeleting && displayText === '') {
      setIsDeleting(false);
      setRoleIndex((prev) => (prev + 1) % safeRoles.length);
      return;
    } else {
      const nextText = isDeleting
        ? current.slice(0, displayText.length - 1)
        : current.slice(0, displayText.length + 1);
      timeoutId = setTimeout(() => setDisplayText(nextText), isDeleting ? 34 : 62);
    }

    return () => clearTimeout(timeoutId);
  }, [displayText, isDeleting, roleIndex, safeRoles]);

  return displayText;
}

export function HeroSection({
  profile,
  onDownloadCv,
  onScrollTo,
}: {
  profile: ProfileSettings;
  onDownloadCv: () => void;
  onScrollTo: (sectionId: string) => void;
}) {
  const typedRole = useTypingRole(profile.typingRoles);
  const [photoFailed, setPhotoFailed] = useState(false);

  const linkedinHref = sanitizeUrl(profile.linkedinUrl);
  const githubHref = sanitizeUrl(profile.githubUrl);
  const websiteHref = sanitizeUrl(profile.websiteUrl);
  const hasSocialLinks = Boolean(linkedinHref || githubHref || websiteHref);

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-200/80 bg-[#F7F9FC] pb-16 pt-10 dark:border-slate-800/80 dark:bg-[#09111F] lg:pb-20 lg:pt-14"
    >
      {/* Subtle architectural gradient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-[#142B50]/[0.05] to-transparent dark:from-[#2457A6]/[0.14]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative grid items-stretch gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          {/* Left Typographic Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col justify-center lg:col-span-7 lg:pb-4"
          >
            {/* Mobile top area: crisp portrait sits visibly on the right while text stays sharp on the left */}
            <div className="relative lg:static">
              {!photoFailed && profile.photoUrl && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-3 bottom-0 top-0 z-0 flex w-[170px] items-end justify-end min-[400px]:w-[195px] sm:w-[240px] lg:hidden"
                >
                  <img
                    src={profile.photoUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoFailed(true)}
                    className="h-full w-full object-contain object-right-bottom opacity-100 [mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_100%)]"
                  />
                </div>
              )}

              <div className="relative z-10 max-w-[66%] sm:max-w-[68%] lg:max-w-none">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2457A6] sm:gap-2 sm:text-sm dark:text-[#00C2D6]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span>{profile.location}</span>
                </p>

                <h1 className="mt-2.5 text-balance text-[1.9rem] font-extrabold leading-[1.08] tracking-tight text-[#142B50] min-[400px]:text-[2.15rem] sm:mt-4 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] dark:text-white">
                  {profile.fullName}
                </h1>

                <p className="mt-2 text-xs font-medium leading-snug text-slate-700 min-[400px]:text-sm sm:mt-3 sm:text-lg dark:text-slate-200 sm:dark:text-slate-300">
                  {profile.professionalTitle}
                </p>

                {/* Dynamic Typing Role Line */}
                <div
                  className="mt-2.5 flex min-h-[1.5rem] items-center text-sm font-semibold text-[#2457A6] min-[400px]:text-base sm:mt-4 sm:min-h-[2rem] sm:text-xl dark:text-[#00C2D6]"
                  aria-live="polite"
                >
                  <span>{typedRole}</span>
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-4 w-[2px] bg-[#00C2D6] sm:h-5"
                  />
                </div>
              </div>
            </div>

            {/* Concise intro on mobile, full intro on tablet/desktop */}
            <p className="mt-3 max-w-[60ch] border-t border-slate-200/80 pt-3 text-xs leading-relaxed text-slate-700 sm:hidden dark:border-slate-800/80 dark:text-slate-300">
              IT Support Professional with {profile.yearsExperience} years in enterprise IT, deployment &amp; networking.
            </p>
            <p className="mt-5 hidden max-w-[60ch] text-[15px] leading-relaxed text-slate-600 sm:block sm:text-base dark:text-slate-300">
              {profile.heroIntro}
            </p>

            {/* Primary & Secondary Action Buttons — single row on mobile */}
            <div className="mt-6 flex flex-nowrap items-center gap-1.5 sm:mt-8 sm:flex-wrap sm:gap-3">
              <button
                type="button"
                onClick={onDownloadCv}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-[#142B50] px-2 text-[10.5px] font-semibold text-white transition-colors hover:bg-[#2457A6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C2D6] whitespace-nowrap min-[390px]:text-[11px] sm:h-11 sm:flex-none sm:gap-2 sm:px-5 sm:text-sm dark:bg-[#2457A6] dark:hover:bg-[#2D68C4]"
              >
                <Download className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
                <span>Download CV</span>
              </button>

              <button
                type="button"
                onClick={() => onScrollTo('contact')}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white/90 px-2 text-[10.5px] font-semibold text-[#142B50] backdrop-blur-sm transition-colors hover:border-[#2457A6] hover:text-[#2457A6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C2D6] whitespace-nowrap min-[390px]:text-[11px] sm:h-11 sm:flex-none sm:gap-2 sm:bg-white sm:px-5 sm:text-sm sm:backdrop-blur-none dark:border-slate-700 dark:bg-[#101D35]/90 dark:text-slate-100 dark:hover:border-[#00C2D6] dark:hover:text-[#00C2D6] dark:sm:bg-[#101D35]"
              >
                <Mail className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
                <span>Contact Me</span>
              </button>

              <button
                type="button"
                onClick={() => onScrollTo('projects')}
                className="inline-flex h-9 flex-1 items-center justify-center gap-0.5 rounded-lg border border-slate-300/80 bg-white/75 px-2 text-[10.5px] font-semibold text-slate-800 backdrop-blur-sm transition-colors hover:text-[#2457A6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C2D6] whitespace-nowrap min-[390px]:text-[11px] sm:h-11 sm:flex-none sm:gap-1.5 sm:border-transparent sm:bg-transparent sm:px-3 sm:text-sm sm:text-slate-700 sm:backdrop-blur-none dark:border-slate-700/80 dark:bg-[#101D35]/75 dark:text-slate-200 dark:hover:text-[#00C2D6] dark:sm:border-transparent dark:sm:bg-transparent dark:sm:text-slate-300"
              >
                <span>View Projects</span>
                <ArrowDownRight className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
              </button>
            </div>

            {/* Verified Social Links Only */}
            {hasSocialLinks && (
              <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-slate-600 sm:mt-7 dark:text-slate-400">
                {linkedinHref && (
                  <a
                    href={linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-[#142B50] dark:hover:text-[#00C2D6]"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {githubHref && (
                  <a
                    href={githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-[#142B50] dark:hover:text-[#00C2D6]"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                )}
                {websiteHref && (
                  <a
                    href={websiteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-[#142B50] dark:hover:text-[#00C2D6]"
                  >
                    <Globe className="h-4 w-4" />
                    <span>Website</span>
                  </a>
                )}
              </div>
            )}
          </motion.div>

          {/* Desktop Right Portrait Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
            className="hidden flex-col items-center justify-end lg:col-span-5 lg:flex lg:items-end"
          >
            <div className="relative flex w-full max-w-[340px] flex-col items-center sm:max-w-[360px] lg:max-w-[376px]">
              {!photoFailed && profile.photoUrl ? (
                <img
                  src={profile.photoUrl}
                  alt={`${profile.fullName} — IT Support Engineer portrait`}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoFailed(true)}
                  className="block aspect-square w-full object-contain object-bottom"
                />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#142B50] to-[#2457A6] text-5xl font-bold text-white">
                  SCR
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Full-Width Verified Career Metrics Strip */}
        <div className="relative z-10 mt-8 grid grid-cols-2 gap-6 border-t border-slate-200 pt-6 md:grid-cols-4 lg:mt-0 lg:pt-8 dark:border-slate-800">
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-[#142B50] sm:text-3xl dark:text-white">
              {profile.yearsExperience}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Years of IT Experience</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-[#142B50] sm:text-3xl dark:text-white">
              {profile.retailShopsSupported}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Central-A Retail Shops Supported</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-[#142B50] sm:text-3xl dark:text-white">
              3.18 / 4.00
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Diploma in Computer Engineering</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#142B50] sm:text-2xl dark:text-white">
              Pioneers Award
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Singer Intune Autopilot Migration</p>
          </div>
        </div>
      </div>
    </section>
  );
}
