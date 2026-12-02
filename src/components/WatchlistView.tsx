import React from 'react';
import type { MovieRecommendation } from '../types/movie.ts';
import { MovieCard } from './MovieCard.tsx';

interface WatchlistViewProps {
  watchlist: MovieRecommendation[];
  onToggleWatchlist: (movie: MovieRecommendation) => void;
  onClearWatchlist: () => void;
  onBackToCuration: () => void;
}

export const WatchlistView: React.FC<WatchlistViewProps> = ({
  watchlist,
  onToggleWatchlist,
  onClearWatchlist,
  onBackToCuration,
}) => {
  return (
    <section aria-labelledby="watchlist-heading" className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm border-b border-outline-variant">
        <div>
          <h1 id="watchlist-heading" className="font-headline text-headline-lg text-on-surface">
            Watchlist Tersimpan
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Daftar film pilihan yang kamu simpan untuk ditonton nanti, tersimpan otomatis di perambanmu.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
            {watchlist.length} Film
          </span>
          {watchlist.length > 0 && (
            <button
              type="button"
              onClick={onClearWatchlist}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm bg-surface-container-high border border-outline-variant text-on-surface-variant font-label text-label-md hover:text-error hover:border-error/60 cursor-pointer transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                delete_sweep
              </span>
              <span>Kosongkan</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToCuration}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container cursor-pointer transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Kembali ke Kurasi</span>
          </button>
        </div>
      </div>

      {watchlist.length === 0 ? (
        <div className="bg-surface-container-low border border-outline-variant rounded-card p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant" aria-hidden="true">
            bookmark_border
          </span>
          <div className="max-w-md">
            <h2 className="font-headline text-headline-md text-on-surface mb-gutter-xs">
              Watchlist-mu masih kosong
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Jelajahi kurasi film berdasarkan suasana hatimu dan tekan tombol &ldquo;Simpan ke Watchlist&rdquo; pada film yang menarik perhatianmu.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToCuration}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-on-primary-container cursor-pointer transition-colors duration-state-change"
          >
            <span>Mulai Kurasi Film</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
          {watchlist.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isSaved={true}
              onToggleWatchlist={onToggleWatchlist}
              watchlistMode={true}
            />
          ))}
        </div>
      )}
    </section>
  );
};
