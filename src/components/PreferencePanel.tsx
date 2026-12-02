import React from 'react';
import type { DurationOption, EraOption, UserPreferences } from '../types/movie.ts';
import {
  CONTEXT_OPTIONS,
  GENRE_OPTIONS,
  MOOD_OPTIONS,
  PACING_OPTIONS,
} from '../data/initialMovies.ts';

interface PreferencePanelProps {
  preferences: UserPreferences;
  onChange: (next: UserPreferences) => void;
  onRecommend: () => void;
  onSurprise: () => void;
  isLoading: boolean;
  loadingMode: string | null;
}

export const PreferencePanel: React.FC<PreferencePanelProps> = ({
  preferences,
  onChange,
  onRecommend,
  onSurprise,
  isLoading,
  loadingMode,
}) => {
  const toggleMultiItem = (list: string[], value: string): string[] => {
    return list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];
  };

  return (
    <aside className="lg:col-span-5 bg-surface-container-low border border-outline-variant rounded-card p-gutter-lg flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
        <h2 className="font-headline text-headline-md text-on-surface">Profil Tontonanmu</h2>
        <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
          &lt; 30 dtk
        </span>
      </div>

      {/* 1. Suasana Hati (Mood) */}
      <fieldset className="flex flex-col gap-gutter-sm">
        <legend className="font-label text-label-md uppercase tracking-wider text-on-surface-variant mb-gutter-xs">
          1. Suasana Hati (Mood)
        </legend>
        <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="Suasana Hati">
          {MOOD_OPTIONS.map((mood) => {
            const active = preferences.mood === mood;
            return (
              <button
                key={mood}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...preferences, mood })}
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm border font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-high text-on-surface-variant border-outline-variant hover:text-on-surface hover:border-outline'
                }`}
              >
                <span>{mood}</span>
              </button>
            );
          })}
        </div>

        <label className="flex flex-col gap-gutter-xs mt-gutter-xs">
          <span className="sr-only">Ceritakan Suasana Hatimu</span>
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="material-symbols-outlined absolute left-gutter-md text-on-surface-variant text-title-lg pointer-events-none"
            >
              edit_note
            </span>
            <input
              id="mood-free-text"
              type="text"
              value={preferences.moodFreeText}
              onChange={(e) =>
                onChange({ ...preferences, moodFreeText: e.target.value })
              }
              placeholder="Atau ceritakan mood-mu, misal: lagi hujan, butuh yang hangat..."
              className="w-full rounded-sm bg-surface-container-highest border border-outline-variant pl-10 pr-gutter-md py-gutter-sm text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-state-change"
            />
          </div>
        </label>
      </fieldset>

      {/* 2. Preferensi Genre */}
      <fieldset className="flex flex-col gap-gutter-sm">
        <legend className="font-label text-label-md uppercase tracking-wider text-on-surface-variant mb-gutter-xs">
          2. Preferensi Genre (Bisa Pilih &gt;1)
        </legend>
        <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="Preferensi Genre">
          {GENRE_OPTIONS.map((genre) => {
            const active = preferences.genres.includes(genre);
            return (
              <button
                key={genre}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange({
                    ...preferences,
                    genres: toggleMultiItem(preferences.genres, genre),
                  })
                }
                className={`inline-flex items-center px-gutter-md py-gutter-xs rounded-sm border font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-high text-on-surface-variant border-outline-variant hover:text-on-surface hover:border-outline'
                }`}
              >
                <span>{genre}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 3. Ritme & Gaya Cerita */}
      <fieldset className="flex flex-col gap-gutter-sm">
        <legend className="font-label text-label-md uppercase tracking-wider text-on-surface-variant mb-gutter-xs">
          3. Ritme &amp; Gaya Cerita
        </legend>
        <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="Ritme dan Gaya Cerita">
          {PACING_OPTIONS.map((pace) => {
            const active = preferences.pacing.includes(pace);
            return (
              <button
                key={pace}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange({
                    ...preferences,
                    pacing: toggleMultiItem(preferences.pacing, pace),
                  })
                }
                className={`inline-flex items-center px-gutter-md py-gutter-xs rounded-sm border font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-high text-on-surface-variant border-outline-variant hover:text-on-surface hover:border-outline'
                }`}
              >
                <span>{pace}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 4. Konteks Menonton */}
      <fieldset className="flex flex-col gap-gutter-sm">
        <legend className="font-label text-label-md uppercase tracking-wider text-on-surface-variant mb-gutter-xs">
          4. Konteks Menonton
        </legend>
        <div className="grid grid-cols-2 gap-gutter-xs" role="group" aria-label="Konteks Menonton">
          {CONTEXT_OPTIONS.map(({ label, icon }) => {
            const active = preferences.context === label;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...preferences, context: label })}
                className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm border font-label text-label-md whitespace-nowrap cursor-pointer transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-high text-on-surface-variant border-outline-variant hover:text-on-surface hover:border-outline'
                }`}
              >
                <span className="material-symbols-outlined text-body-lg shrink-0" aria-hidden="true">
                  {icon}
                </span>
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 5. Era & Durasi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md uppercase tracking-wider text-on-surface-variant">
            Era Rilis
          </span>
          <select
            id="era-select"
            value={preferences.era}
            onChange={(e) =>
              onChange({ ...preferences, era: e.target.value as EraOption })
            }
            className="rounded-sm bg-surface-container-highest border border-outline-variant px-gutter-md py-gutter-sm text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <option value="all">Semua Era</option>
            <option value="recent">Terbaru (2020–sekarang)</option>
            <option value="2000s">2000–2019</option>
            <option value="classic">Klasik (&lt;2000)</option>
          </select>
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md uppercase tracking-wider text-on-surface-variant">
            Maksimal Durasi
          </span>
          <select
            id="duration-select"
            value={preferences.maxDuration}
            onChange={(e) =>
              onChange({
                ...preferences,
                maxDuration: e.target.value as DurationOption,
              })
            }
            className="rounded-sm bg-surface-container-highest border border-outline-variant px-gutter-md py-gutter-sm text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <option value="any">Bebas</option>
            <option value="90">&lt; 90 menit</option>
            <option value="120">&lt; 120 menit</option>
          </select>
        </label>
      </div>

      {/* 6. Batasan / Pantangan */}
      <div className="flex flex-col gap-gutter-xs">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md uppercase tracking-wider text-on-surface-variant">
            6. Batasan / Pantangan (Opsional)
          </span>
          <input
            id="constraints-input"
            type="text"
            value={preferences.constraints}
            onChange={(e) =>
              onChange({ ...preferences, constraints: e.target.value })
            }
            placeholder="Contoh: jangan ada jump scare, hindari tema perselingkuhan..."
            className="w-full rounded-sm bg-surface-container-highest border border-outline-variant px-gutter-md py-gutter-sm text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-state-change"
          />
        </label>
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
        <button
          id="recommend-btn"
          type="button"
          disabled={isLoading}
          onClick={onRecommend}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-on-primary-container disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
        >
          {isLoading && loadingMode === 'curate' ? (
            <>
              <span className="material-symbols-outlined text-title-lg animate-spin" aria-hidden="true">
                progress_activity
              </span>
              <span>Mengkurasi Film...</span>
            </>
          ) : (
            <span>Rekomendasikan Film</span>
          )}
        </button>

        <button
          id="surprise-btn"
          type="button"
          disabled={isLoading}
          onClick={onSurprise}
          className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-sm bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-highest hover:border-outline disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tertiary transition-colors duration-state-change ease-state-change"
        >
          <span
            className={`material-symbols-outlined text-title-lg text-secondary ${
              isLoading && loadingMode === 'surprise' ? 'animate-spin' : ''
            }`}
            aria-hidden="true"
          >
            {isLoading && loadingMode === 'surprise' ? 'progress_activity' : 'shuffle'}
          </span>
          <span>
            {isLoading && loadingMode === 'surprise' ? 'Mencari Kejutan...' : 'Kejutan / Acak'}
          </span>
        </button>
      </div>
    </aside>
  );
};
