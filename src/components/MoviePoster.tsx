import React, { useState } from 'react';
import { resolvePosterUrl } from '../data/initialMovies.ts';

interface MoviePosterProps {
  title: string;
  year: number;
  genres: string[];
  director?: string;
  posterUrl?: string;
}

const POSTER_PALETTES = [
  { bg: 'from-[#1D2D3E] via-[#131D28] to-[#0B1016]', accent: '#40BCF4', secondary: '#FF8000' },
  { bg: 'from-[#233228] via-[#152019] to-[#0B120E]', accent: '#00E054', secondary: '#40BCF4' },
  { bg: 'from-[#33231D] via-[#211713] to-[#120C0A]', accent: '#FF8000', secondary: '#C7FFC3' },
  { bg: 'from-[#282438] via-[#191624] to-[#0E0D14]', accent: '#C3E8FF', secondary: '#00E054' },
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export const MoviePoster: React.FC<MoviePosterProps> = ({
  title,
  year,
  genres,
  director,
  posterUrl,
}) => {
  const [imgError, setImgError] = useState(false);
  const resolvedUrl = resolvePosterUrl(title, posterUrl);

  if (resolvedUrl && !imgError) {
    return (
      <img
        src={resolvedUrl}
        alt={`Poster film ${title}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full aspect-[2/3] object-cover rounded-sm border border-outline-variant bg-surface-container"
      />
    );
  }

  const palette = POSTER_PALETTES[hashString(title) % POSTER_PALETTES.length];
  const primaryGenre = genres[0] ?? 'Cinema';

  return (
    <div
      role="img"
      aria-label={`Poster editorial film ${title} (${year})`}
      className={`w-full aspect-[2/3] rounded-sm border border-outline-variant bg-gradient-to-br ${palette.bg} p-2.5 flex flex-col justify-between relative overflow-hidden select-none`}
    >
      {/* Subtle geometric cinema motif */}
      <svg
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        viewBox="0 0 120 180"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="60" cy="78" r="42" stroke={palette.accent} strokeWidth="0.9" />
        <circle cx="60" cy="78" r="24" stroke={palette.secondary} strokeWidth="0.7" strokeDasharray="3 3" />
        <line x1="12" y1="140" x2="108" y2="140" stroke={palette.accent} strokeWidth="0.6" />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono tracking-wider text-on-surface-variant">
        <span className="truncate max-w-[65%] uppercase">{primaryGenre}</span>
        <span className="tabular-nums">{year}</span>
      </div>

      <div className="relative z-10 my-auto py-1">
        <p className="font-headline text-[14px] leading-[17px] font-bold text-on-surface line-clamp-4 text-balance">
          {title}
        </p>
      </div>

      <div className="relative z-10 pt-1 border-t border-white/10 flex items-center justify-between gap-1">
        <span className="text-[9px] font-label uppercase tracking-wider text-on-surface-variant truncate">
          {director || 'Pilihan Kurator'}
        </span>
        <span className="inline-flex items-center gap-0.5 shrink-0" aria-hidden="true">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
        </span>
      </div>
    </div>
  );
};
