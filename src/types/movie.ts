export interface MovieRecommendation {
  id: string;
  title: string;
  year: number;
  matchScore: number;
  genres: string[];
  durationMinutes: number;
  reason: string;
  moodTags: string[];
  contentRating: string;
  director?: string;
  posterUrl?: string;
}

export type CurationMode =
  | 'curate'
  | 'surprise'
  | 'refine_lighter'
  | 'refine_shorter'
  | 'refine_other'
  | 'replace_single';

export type EraOption = 'all' | 'recent' | '2000s' | 'classic';
export type DurationOption = 'any' | '90' | '120';

export interface UserPreferences {
  mood: string;
  moodFreeText: string;
  genres: string[];
  pacing: string[];
  context: string;
  era: EraOption;
  maxDuration: DurationOption;
  constraints: string;
}

export interface RecommendationResponse {
  curatorNote: string;
  movies: MovieRecommendation[];
}
