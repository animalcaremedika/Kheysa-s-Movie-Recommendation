import React from 'react';
import type { MovieRecommendation } from '../types/movie.ts';
import { MoviePoster } from './MoviePoster.tsx';

interface MovieCardProps {
  movie: MovieRecommendation;
  isSaved: boolean;
  onToggleWatchlist: (movie: MovieRecommendation) => void;
  onReplaceMovie?: (movie: MovieRecommendation) => void;
  isReplacing?: boolean;
  watchlistMode?: boolean;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  isSaved,
  onToggleWatchlist,
  onReplaceMovie,
  isReplacing = false,
  watchlistMode = false,
}) => {
  return (
    <article
      data-movie-id={movie.id}
      className={`bg-surface-container-low border border-outline-variant rounded-card p-gutter-md flex flex-col sm:flex-row gap-gutter-md hover:border-outline transition-all duration-state-change ease-state-change ${
        isReplacing ? 'opacity-60' : 'opacity-100'
      }`}
    >
      <div className="w-32 sm:w-28 shrink-0">
        <MoviePoster
          title={movie.title}
          year={movie.year}
          genres={movie.genres}
          director={movie.director}
          posterUrl={movie.posterUrl}
        />
      </div>

      <div className="flex-1 flex flex-col justify-between gap-gutter-sm min-w-0">
        <div>
          <header className="flex flex-wrap items-baseline justify-between gap-gutter-sm mb-gutter-xs">
            <div className="flex flex-wrap items-baseline gap-gutter-sm min-w-0">
              <h3 className="font-headline text-headline-md text-on-surface">
                {movie.title}
              </h3>
              <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                {movie.year}
              </span>
            </div>
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container font-mono text-mono-md tabular-nums whitespace-nowrap shrink-0">
              {movie.matchScore}% Cocok
            </span>
          </header>

          <p className="font-label text-label-md text-on-surface-variant mb-gutter-sm tabular-nums">
            {movie.genres.join(' • ')} • {movie.durationMinutes} mnt
            {movie.director ? ` • ${movie.director}` : ''}
          </p>

          <div className="mb-gutter-sm">
            <p className="font-label text-label-sm uppercase tracking-wider text-secondary mb-gutter-xs">
              Kenapa Ini Cocok Untukmu:
            </p>
            <p className="font-body text-body-md text-on-background text-pretty">
              {movie.reason}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            {movie.moodTags.map((tag) => (
              <span
                key={tag}
                className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container text-on-surface-variant font-label text-label-sm"
              >
                {tag}
              </span>
            ))}
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
              {movie.contentRating}
            </span>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant/60">
          <button
            type="button"
            onClick={() => onToggleWatchlist(movie)}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm border font-label text-label-md whitespace-nowrap cursor-pointer transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              isSaved
                ? 'bg-primary-container text-on-primary-container border-primary/40 hover:bg-primary-container/80'
                : 'bg-surface-container-high text-on-surface-variant border-outline-variant hover:text-primary hover:border-primary/60'
            }`}
          >
            <span
              className="material-symbols-outlined text-body-lg"
              style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}
              aria-hidden="true"
            >
              {watchlistMode ? 'bookmark_remove' : isSaved ? 'bookmark' : 'bookmark_add'}
            </span>
            <span>
              {watchlistMode
                ? 'Hapus dari Watchlist'
                : isSaved
                  ? 'Tersimpan di Watchlist'
                  : 'Simpan ke Watchlist'}
            </span>
          </button>

          {onReplaceMovie && (
            <button
              type="button"
              disabled={isReplacing}
              onClick={() => onReplaceMovie(movie)}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm text-on-surface-variant font-label text-label-md hover:text-on-surface disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span
                className={`material-symbols-outlined text-body-lg ${
                  isReplacing ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              >
                {isReplacing ? 'progress_activity' : 'refresh'}
              </span>
              <span>{isReplacing ? 'Mengganti...' : 'Ganti Film Ini'}</span>
            </button>
          )}
        </footer>
      </div>
    </article>
  );
};
