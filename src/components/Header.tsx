import React from 'react';

interface HeaderProps {
  activeTab: 'curate' | 'watchlist';
  onTabChange: (tab: 'curate' | 'watchlist') => void;
  watchlistCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  watchlistCount,
}) => {
  return (
    <header className="bg-surface-container-low border-b border-outline-variant sticky top-0 z-30">
      <div className="max-w-[1120px] mx-auto px-gutter-md sm:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => onTabChange('curate')}
          className="flex items-center gap-gutter-sm group text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-sm"
        >
          <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
            <span className="w-3 h-3 rounded-full bg-secondary" />
            <span className="w-3 h-3 rounded-full bg-primary" />
            <span className="w-3 h-3 rounded-full bg-tertiary" />
          </span>
          <span className="font-headline text-title-lg sm:text-headline-md text-on-surface tracking-tight truncate">
            Khesya&apos;s Movie Recommendation
          </span>
        </button>

        <nav aria-label="Navigasi Utama" className="flex items-center gap-gutter-md sm:gap-gutter-lg shrink-0">
          <button
            type="button"
            onClick={() => onTabChange('curate')}
            aria-current={activeTab === 'curate' ? 'page' : undefined}
            className={`font-label text-label-md uppercase tracking-wider py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${
              activeTab === 'curate'
                ? 'text-on-surface border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface border-b-2 border-transparent'
            }`}
          >
            Kurasi AI
          </button>

          <button
            id="watchlist-nav-btn"
            type="button"
            onClick={() => onTabChange('watchlist')}
            aria-current={activeTab === 'watchlist' ? 'page' : undefined}
            className={`inline-flex items-center gap-gutter-xs font-label text-label-md uppercase tracking-wider py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${
              activeTab === 'watchlist'
                ? 'text-on-surface border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface border-b-2 border-transparent'
            }`}
          >
            <span>Watchlist</span>
            <span
              id="watchlist-count"
              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-surface-container-highest text-on-surface font-mono text-label-sm tabular-nums"
            >
              {watchlistCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
};
