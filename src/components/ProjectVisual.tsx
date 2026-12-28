import { Fingerprint, Laptop, Network, Server, ShieldCheck, Wifi } from 'lucide-react';
import { useState } from 'react';
import type { ProjectItem } from '../types/portfolio.ts';

function FallbackVisual({
  variant,
  title,
}: {
  variant: ProjectItem['visualVariant'];
  title: string;
}) {
  const Icon =
    variant === 'autopilot'
      ? Laptop
      : variant === 'sccm'
        ? Server
        : variant === 'network'
          ? Network
          : variant === 'ftth'
            ? Wifi
            : variant === 'cctv'
              ? ShieldCheck
              : Fingerprint;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#142B50] via-[#1B3A6B] to-[#0E1E3B] p-6 text-white">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`grid-${variant}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${variant})`} />
      </svg>
      <div className="relative flex h-14 w-14 items-center justify-center rounded-xl border border-white/20 bg-white/10">
        <Icon className="h-7 w-7 text-[#00C2D6]" />
      </div>
      <p className="relative mt-4 max-w-[220px] text-center text-xs font-medium tracking-wide text-slate-200/90">
        {title}
      </p>
    </div>
  );
}

export function ProjectVisual({
  imageUrl,
  title,
  variant,
  className = '',
}: {
  imageUrl: string;
  title: string;
  variant: ProjectItem['visualVariant'];
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!imageUrl || failed) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <FallbackVisual variant={variant} title={title} />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-slate-100 dark:bg-slate-800 ${className}`}>
      <img
        src={imageUrl}
        alt={title}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}
