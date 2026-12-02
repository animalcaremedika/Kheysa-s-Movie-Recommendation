import type { MovieRecommendation, UserPreferences } from '../types/movie.ts';

export const KNOWN_POSTER_URLS: Record<string, string> = {
  'past lives':
    'https://lh3.googleusercontent.com/aida/ALJJyrB2tzpoNO3h3r01jMneNwv91Uh_ehymgmxFGojKF_WVgurdplDbnhke6AdWL0C1GtvVU4enS2MUuccU_zyCCR9SYnriNPOlHeCCSNrXSFGt7SU0z0X5T6C860SE7lW8ZcSVPm1zKnpsC9XWImQ0ajKl2xDWen9njUENx240hJiaZBvaGK7y9y8n496iClDqMt2g81UOfF0_ZjNL81fCGf98ZWauP4SBpegDuy7XxZ3f9Sy5qBQaon1lXeQL',
  arrival:
    'https://lh3.googleusercontent.com/aida/ALJJyrDlZZYONVYsdy4oCnLPqn11lT_ecBR2yzoVO6PZUvVpuXK4Cb6-yfW6VbGJuwBnNIKD2vYkYH9x4v76X7_Axwdd6kQpBIUi7J_KrPT_UJCztCPbYCv8DqFUOWs01aw3GaYIV6CG0uiN6tx_RWoF5O0MNB5g8yOvXi2l6Duyktwsboxdr7kxFLGXlWd7Clut6ehtF0yH48LDrceRfDhQMrprZmSkJ-QWkUzlEfTosogSjoLS0oH5_SY',
  'the secret life of walter mitty':
    'https://lh3.googleusercontent.com/aida/ALJJyrBq3V0zB5S3nog9h5ue47vHfrUW3tx4RLUrK42AwwsiAoqbpT4YDZvtDYoXcf2uqQIoIOnJJ4UaREIJ8p9lN-EOTLvp5g44yC4HP3XxlptwYwhTkPij4WNG9-AG5aVDpeqGUNQxChRrakHojRuH6x-Zb0bY7KLrLKRxv02_iScVs1wPc1fj6G1U6ZbFObmjgDbuKPkTm8NgakLKTu9G3tuXMcEVsfOjOoP_CezNRjaBT6BUNbkEpMQ_dFIL-GY',
  'before sunrise':
    'https://lh3.googleusercontent.com/aida/ALJJyrCqkddG07CCL-bxQVMox9Jz2JVzXiNLm_huClObC8GoBv5NOxCeLTQvfO_yET2MFacKQc-uJ7WGncEw9hLB4ZHlP_-3HFzfl8sz5X834EmzQMDYsczrafeOkzPr9bFWQJxKnuaIGBUn46g3jbbU7LosQAY06PR2YXGkZu8iTOPH4Ov9-FOVGwH37kPEbQWwhC51rxRbL60l5QDs_GsqTs3P5BojFZbGLExeD8y95nbrl1ONsEq7YsYgL4glo8QGwg',
};

export function resolvePosterUrl(title: string, providedUrl?: string): string | undefined {
  if (providedUrl) return providedUrl;
  return KNOWN_POSTER_URLS[title.trim().toLowerCase()];
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  mood: 'Emosional / Baper',
  moodFreeText: '',
  genres: ['Drama', 'Sci-Fi', 'Romance'],
  pacing: ['Slow Burn'],
  context: 'Sendirian',
  era: 'all',
  maxDuration: '120',
  constraints: 'Tanpa jump scare',
};

export const INITIAL_CURATOR_NOTE =
  'Untuk malam yang tenang sendirian dengan suasana hati emosional dan ritme slow burn di bawah 120 menit—ini 4 film penuh kedalaman rasa tanpa kejutan mengejutkan atau jump scare.';

export const INITIAL_MOVIES: MovieRecommendation[] = [
  {
    id: 'past-lives',
    title: 'Past Lives',
    year: 2023,
    matchScore: 98,
    genres: ['Drama', 'Romance'],
    durationMinutes: 106,
    reason:
      'Ritme ceritanya tenang dan memberi ruang bagi emosi yang tidak terucap. Pas sekali ditonton sendirian saat ingin merasakan refleksi hangat tentang pilihan hidup tanpa melodrama berlebihan.',
    moodTags: ['Puitis', 'Intim', 'Menyentuh'],
    contentRating: 'PG-13 • Aman',
    director: 'Celine Song',
    posterUrl: KNOWN_POSTER_URLS['past lives'],
  },
  {
    id: 'arrival',
    title: 'Arrival',
    year: 2016,
    matchScore: 95,
    genres: ['Sci-Fi', 'Drama'],
    durationMinutes: 116,
    reason:
      'Fiksi ilmiah yang sangat manusiawi dengan atmosfer tenang dan visual megah. Mengajak berpikir tentang bahasa dan waktu tanpa adegan aksi bising atau jump scare.',
    moodTags: ['Kontemplatif', 'Visual Memukau', 'Slow Burn'],
    contentRating: 'PG-13 • Aman',
    director: 'Denis Villeneuve',
    posterUrl: KNOWN_POSTER_URLS['arrival'],
  },
  {
    id: 'walter-mitty',
    title: 'The Secret Life of Walter Mitty',
    year: 2013,
    matchScore: 92,
    genres: ['Adventure', 'Drama'],
    durationMinutes: 114,
    reason:
      'Memberi dorongan semangat yang lembut lewat sinematografi lanskap Islandia yang menenangkan. Cocok jika kamu butuh perasaan lega sekaligus terinspirasi.',
    moodTags: ['Hangat', 'Menginspirasi', 'Sinematografi Indah'],
    contentRating: 'PG • Ringan',
    director: 'Ben Stiller',
    posterUrl: KNOWN_POSTER_URLS['the secret life of walter mitty'],
  },
  {
    id: 'before-sunrise',
    title: 'Before Sunrise',
    year: 1995,
    matchScore: 91,
    genres: ['Romance', 'Drama'],
    durationMinutes: 101,
    reason:
      'Percakapan semalam suntuk di jalanan Wina yang mengalir alami dan intim. Pilihan klasik jika kamu menginginkan romansa cerdas yang bertumpu pada dialog.',
    moodTags: ['Nostalgia', 'Dialog Kuat', 'Romantis'],
    contentRating: 'R • Dewasa',
    director: 'Richard Linklater',
    posterUrl: KNOWN_POSTER_URLS['before sunrise'],
  },
];

export const MOOD_OPTIONS = [
  'Santai & Ringan',
  'Tegang & Penuh Misteri',
  'Emosional / Baper',
  'Butuh Motivasi',
  'Mikir Keras',
];

export const GENRE_OPTIONS = [
  'Drama',
  'Sci-Fi',
  'Romance',
  'Thriller',
  'Comedy',
  'Slice of Life',
  'Animation',
  'Documentary',
  'Horror',
  'Action',
];

export const PACING_OPTIONS = [
  'Alur Cepat',
  'Slow Burn',
  'Plot Twist',
  'Happy Ending',
  'Open Ending',
];

export const CONTEXT_OPTIONS = [
  { label: 'Sendirian', icon: 'person' },
  { label: 'Bareng Pasangan', icon: 'favorite' },
  { label: 'Bareng Keluarga', icon: 'family_restroom' },
  { label: 'Nobar Teman', icon: 'groups' },
];
