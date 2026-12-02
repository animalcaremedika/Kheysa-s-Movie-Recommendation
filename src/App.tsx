import { useEffect, useState } from 'react';
import { Header } from './components/Header.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { PreferencePanel } from './components/PreferencePanel.tsx';
import { MovieCard } from './components/MovieCard.tsx';
import { WatchlistView } from './components/WatchlistView.tsx';
import {
  DEFAULT_PREFERENCES,
  INITIAL_CURATOR_NOTE,
  INITIAL_MOVIES,
  resolvePosterUrl,
} from './data/initialMovies.ts';
import type {
  CurationMode,
  MovieRecommendation,
  RecommendationResponse,
  UserPreferences,
} from './types/movie.ts';

const WATCHLIST_STORAGE_KEY = 'khesya_movie_watchlist_v1';

function loadInitialWatchlist(): MovieRecommendation[] {
  try {
    const raw = localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw) as MovieRecommendation[];
      if (Array.isArray(parsed)) {
        return parsed.map((m) => ({
          ...m,
          posterUrl: resolvePosterUrl(m.title, m.posterUrl),
        }));
      }
    }
  } catch {
    // Fallback to initial seeded item if localStorage is unavailable
  }
  return [INITIAL_MOVIES[0]];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'curate' | 'watchlist'>('curate');
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [movies, setMovies] = useState<MovieRecommendation[]>(INITIAL_MOVIES);
  const [curatorNote, setCuratorNote] = useState<string>(INITIAL_CURATOR_NOTE);
  const [watchlist, setWatchlist] = useState<MovieRecommendation[]>(loadInitialWatchlist);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMode, setLoadingMode] = useState<CurationMode | null>(null);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<{
    mode: CurationMode;
    targetMovie?: MovieRecommendation;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(watchlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchlist]);

  const isMovieSaved = (movie: MovieRecommendation): boolean => {
    const normalizedTitle = movie.title.trim().toLowerCase();
    return watchlist.some(
      (item) =>
        item.id === movie.id || item.title.trim().toLowerCase() === normalizedTitle,
    );
  };

  const handleToggleWatchlist = (movie: MovieRecommendation) => {
    const normalizedTitle = movie.title.trim().toLowerCase();
    setWatchlist((prev) => {
      const exists = prev.some(
        (item) =>
          item.id === movie.id || item.title.trim().toLowerCase() === normalizedTitle,
      );
      if (exists) {
        return prev.filter(
          (item) =>
            item.id !== movie.id && item.title.trim().toLowerCase() !== normalizedTitle,
        );
      }
      return [
        {
          ...movie,
          posterUrl: resolvePosterUrl(movie.title, movie.posterUrl),
        },
        ...prev,
      ];
    });
  };

  const requestRecommendations = async (
    mode: CurationMode,
    targetMovie?: MovieRecommendation,
  ) => {
    setErrorMessage(null);
    setLastAction({ mode, targetMovie });

    if (mode === 'replace_single' && targetMovie) {
      setReplacingId(targetMovie.id);
    } else {
      setIsLoading(true);
      setLoadingMode(mode);
    }

    try {
      const excludeTitles =
        mode === 'curate'
          ? []
          : movies.map((m) => m.title);

      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          mood: preferences.mood,
          moodFreeText: preferences.moodFreeText,
          genres: preferences.genres,
          pacing: preferences.pacing,
          context: preferences.context,
          era: preferences.era,
          maxDuration: preferences.maxDuration,
          constraints: preferences.constraints,
          excludeTitles,
          count: mode === 'replace_single' ? 1 : 4,
        }),
      });

      const data = (await response.json()) as Partial<RecommendationResponse> & {
        error?: string;
      };

      if (!response.ok || !Array.isArray(data.movies) || data.movies.length === 0) {
        throw new Error(
          data.error || 'Gagal memuat rekomendasi film. Silakan coba lagi.',
        );
      }

      const enrichedMovies: MovieRecommendation[] = data.movies.map((m) => ({
        ...m,
        posterUrl: resolvePosterUrl(m.title, m.posterUrl),
      }));

      if (mode === 'replace_single' && targetMovie) {
        const replacement = enrichedMovies[0];
        setMovies((prev) =>
          prev.map((item) => (item.id === targetMovie.id ? replacement : item)),
        );
      } else {
        setMovies(enrichedMovies);
        if (data.curatorNote) {
          setCuratorNote(data.curatorNote);
        }
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menghubungi server kurasi.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
      setLoadingMode(null);
      setReplacingId(null);
    }
  };

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        watchlistCount={watchlist.length}
      />

      <main
        id="top"
        className="flex-1 max-w-[1120px] w-full mx-auto px-gutter-md sm:px-page-margin py-gutter-xl"
      >
        {activeTab === 'watchlist' ? (
          <WatchlistView
            watchlist={watchlist}
            onToggleWatchlist={handleToggleWatchlist}
            onClearWatchlist={() => setWatchlist([])}
            onBackToCuration={() => setActiveTab('curate')}
          />
        ) : (
          <>
            <HeroSection />

            <div
              id="kurasi"
              className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
            >
              <PreferencePanel
                preferences={preferences}
                onChange={setPreferences}
                onRecommend={() => void requestRecommendations('curate')}
                onSurprise={() => void requestRecommendations('surprise')}
                isLoading={isLoading}
                loadingMode={loadingMode}
              />

              <section
                className="lg:col-span-7 flex flex-col gap-gutter-lg"
                aria-live="polite"
              >
                <div className="flex items-baseline justify-between border-b border-outline-variant pb-gutter-sm">
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Kurasi Film Untukmu
                  </h2>
                  <span
                    id="results-count"
                    className="font-mono text-mono-md text-on-surface-variant tabular-nums"
                  >
                    {movies.length} Film Terpilih
                  </span>
                </div>

                {/* Curator Note Card */}
                <article className="bg-surface-container border border-outline-variant rounded-card p-gutter-md">
                  <header className="flex items-center gap-gutter-sm mb-gutter-xs">
                    <span
                      className="material-symbols-outlined text-primary text-title-lg"
                      aria-hidden="true"
                    >
                      auto_awesome
                    </span>
                    <h3 className="font-title text-title-md text-on-surface">
                      Catatan Kurator AI
                    </h3>
                  </header>
                  <p
                    id="curator-note-text"
                    className="font-body text-body-md text-on-background text-pretty"
                  >
                    {curatorNote}
                  </p>
                </article>

                {/* Error Alert Banner */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="bg-error-container/40 border border-error/50 rounded-card p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex items-start gap-gutter-sm text-on-error-container">
                      <span
                        className="material-symbols-outlined text-title-lg text-error shrink-0"
                        aria-hidden="true"
                      >
                        error_outline
                      </span>
                      <p className="font-body text-body-md">{errorMessage}</p>
                    </div>
                    {lastAction && (
                      <button
                        type="button"
                        onClick={() =>
                          void requestRecommendations(
                            lastAction.mode,
                            lastAction.targetMovie,
                          )
                        }
                        className="px-gutter-md py-gutter-xs rounded-sm bg-error text-on-error font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity duration-state-change"
                      >
                        Coba Lagi
                      </button>
                    )}
                  </div>
                )}

                {/* Movie Recommendations List or Skeleton */}
                {isLoading ? (
                  <div className="flex flex-col gap-gutter-md" aria-label="Memuat kurasi film">
                    {[0, 1, 2, 3].map((idx) => (
                      <div
                        key={idx}
                        className="bg-surface-container-low border border-outline-variant rounded-card p-gutter-md flex flex-col sm:flex-row gap-gutter-md animate-pulse"
                      >
                        <div className="w-32 sm:w-28 aspect-[2/3] rounded-sm bg-surface-container-high shrink-0" />
                        <div className="flex-1 flex flex-col justify-between gap-gutter-sm">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-4">
                              <div className="h-6 w-48 bg-surface-container-high rounded-sm" />
                              <div className="h-6 w-24 bg-surface-container-high rounded-full" />
                            </div>
                            <div className="h-4 w-40 bg-surface-container rounded-sm" />
                            <div className="h-4 w-full bg-surface-container rounded-sm" />
                            <div className="h-4 w-5/6 bg-surface-container rounded-sm" />
                          </div>
                          <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant/60">
                            <div className="h-8 w-40 bg-surface-container-high rounded-sm" />
                            <div className="h-8 w-28 bg-surface-container rounded-sm" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div id="recommendations-list" className="flex flex-col gap-gutter-md">
                    {movies.map((movie) => (
                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        isSaved={isMovieSaved(movie)}
                        onToggleWatchlist={handleToggleWatchlist}
                        onReplaceMovie={(target) =>
                          void requestRecommendations('replace_single', target)
                        }
                        isReplacing={replacingId === movie.id}
                      />
                    ))}
                  </div>
                )}

                {/* Quick Refine Bar */}
                <div className="bg-surface-container-low border border-outline-variant rounded-card p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                    Penyaringan Cepat:
                  </span>
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => void requestRecommendations('refine_lighter')}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container text-tertiary border border-tertiary/40 font-label text-label-md hover:bg-tertiary-container hover:text-on-tertiary-container disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap transition-colors duration-state-change"
                    >
                      <span>Buat lebih ringan</span>
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => void requestRecommendations('refine_shorter')}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container text-tertiary border border-tertiary/40 font-label text-label-md hover:bg-tertiary-container hover:text-on-tertiary-container disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap transition-colors duration-state-change"
                    >
                      <span>Cari yang durasinya lebih pendek</span>
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => void requestRecommendations('refine_other')}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container text-tertiary border border-tertiary/40 font-label text-label-md hover:bg-tertiary-container hover:text-on-tertiary-container disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap transition-colors duration-state-change"
                    >
                      <span>Tampilkan opsi lain</span>
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-outline-variant bg-surface-container-low mt-section">
        <div className="max-w-[1120px] mx-auto px-gutter-md sm:px-page-margin py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-on-surface-variant">
          <p className="font-label text-label-md">
            Khesya&apos;s Movie Recommendation • Kurasi Film Personal
          </p>
          <p className="font-label text-label-sm">
            Ditenagai Gemini Structured Output
          </p>
        </div>
      </footer>
    </div>
  );
}
