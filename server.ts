import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

interface RecommendBody {
  mode?: string;
  mood?: string;
  moodFreeText?: string;
  genres?: string[];
  pacing?: string[];
  context?: string;
  era?: string;
  maxDuration?: string;
  constraints?: string;
  excludeTitles?: string[];
  count?: number;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  count: number,
  maxRetries = 2,
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Kamu adalah kurator film cinephile Indonesia bergaya editorial Letterboxd. Tugasmu memberikan rekomendasi film nyata yang akurat, sangat personal, 100% bebas spoiler, dan patuh mutlak terhadap pantangan/batasan pengguna. Tulis semua penjelasan (curatorNote, reason, moodTags, contentRating) dalam bahasa Indonesia yang natural, hangat, dan ringkas. Gunakan judul film resmi berbahasa Inggris atau judul rilis internasional aslinya.',
          responseMimeType: 'application/json',
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              curatorNote: {
                type: Type.STRING,
                description:
                  'Catatan kurator singkat (1-2 kalimat) dalam bahasa Indonesia yang merangkum nuansa kurasi dan batasan yang dipenuhi.',
              },
              movies: {
                type: Type.ARRAY,
                description: `Tepat ${count} rekomendasi film nyata yang unik.`,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: {
                      type: Type.STRING,
                      description: 'Slug URL-friendly dari judul film, misal: aftersun',
                    },
                    title: {
                      type: Type.STRING,
                      description: 'Judul resmi film.',
                    },
                    year: {
                      type: Type.INTEGER,
                      description: 'Tahun rilis film.',
                    },
                    matchScore: {
                      type: Type.INTEGER,
                      description: 'Persentase kecocokan antara 84 hingga 99.',
                    },
                    genres: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: '2 sampai 3 genre utama dalam bahasa Inggris singkat (misal Drama, Sci-Fi).',
                    },
                    durationMinutes: {
                      type: Type.INTEGER,
                      description: 'Durasi film dalam menit.',
                    },
                    reason: {
                      type: Type.STRING,
                      description:
                        'Alasan spesifik (2 kalimat) dalam bahasa Indonesia mengapa film ini cocok dengan mood, konteks, dan batasan pengguna, 100% bebas spoiler.',
                    },
                    moodTags: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Tepat 3 kata/frasa singkat nuansa film dalam bahasa Indonesia (misal Puitis, Intim, Hangat).',
                    },
                    contentRating: {
                      type: Type.STRING,
                      description: 'Rating usia dan keamanan singkat, misal: "PG-13 • Aman", "PG • Ringan", atau "R • Dewasa".',
                    },
                    director: {
                      type: Type.STRING,
                      description: 'Nama sutradara film.',
                    },
                  },
                  required: [
                    'id',
                    'title',
                    'year',
                    'matchScore',
                    'genres',
                    'durationMinutes',
                    'reason',
                    'moodTags',
                    'contentRating',
                    'director',
                  ],
                },
              },
            },
            required: ['curatorNote', 'movies'],
          },
        },
      });

      return (response.text ?? '{}').trim();
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('429') ||
        msg.toLowerCase().includes('unavailable') ||
        msg.toLowerCase().includes('timeout');
      if (attempt < maxRetries && isTransient) {
        await sleep(500 * 2 ** attempt);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function buildPrompt(body: RecommendBody): { prompt: string; count: number } {
  const mode = body.mode ?? 'curate';
  const count = mode === 'replace_single' ? 1 : Math.min(Math.max(Number(body.count) || 4, 1), 6);
  const mood = body.mood?.trim() || 'Emosional / Baper';
  const moodFreeText = body.moodFreeText?.trim() || '';
  const genres = Array.isArray(body.genres) && body.genres.length > 0 ? body.genres.join(', ') : 'Bebas';
  const pacing = Array.isArray(body.pacing) && body.pacing.length > 0 ? body.pacing.join(', ') : 'Bebas';
  const context = body.context?.trim() || 'Sendirian';
  const eraMap: Record<string, string> = {
    all: 'Semua Era',
    recent: 'Terbaru (2020–sekarang)',
    '2000s': '2000–2019',
    classic: 'Klasik (sebelum tahun 2000)',
  };
  const era = eraMap[body.era ?? 'all'] ?? 'Semua Era';
  const durationMap: Record<string, string> = {
    any: 'Bebas',
    '90': 'Maksimal 90 menit (<= 90 menit)',
    '120': 'Maksimal 120 menit (<= 120 menit)',
  };
  const maxDuration = durationMap[body.maxDuration ?? '120'] ?? 'Bebas';
  const constraints = body.constraints?.trim() || 'Tidak ada pantangan khusus';
  const exclude =
    Array.isArray(body.excludeTitles) && body.excludeTitles.length > 0
      ? body.excludeTitles.map((t) => String(t).trim()).filter(Boolean)
      : [];

  let modeInstruction = `Pilihkan tepat ${count} rekomendasi film terbaik yang paling selaras dengan profil penonton berikut.`;
  if (mode === 'surprise') {
    modeInstruction = `MODE KEJUTAN / ACAK: Pilihkan tepat ${count} permata sinema (hidden gems atau film berkesan lintas negara/era yang tidak terduga namun tetap patuh 100% pada batasan/pantangan pengguna).`;
  } else if (mode === 'refine_lighter') {
    modeInstruction = `PENYARINGAN CEPAT (LEBIH RINGAN): Pilihkan tepat ${count} film yang terasa jauh lebih ringan, hangat, memiliki humor halus atau nada yang menenangkan hati, tetap sesuai konteks dan pantangan pengguna.`;
  } else if (mode === 'refine_shorter') {
    modeInstruction = `PENYARINGAN CEPAT (DURASI LEBIH PENDEK): Prioritaskan tepat ${count} film dengan durasi ringkas (di bawah 105 menit, idealnya sekitar 85–102 menit) yang padat dan berkesan.`;
  } else if (mode === 'refine_other') {
    modeInstruction = `PENYARINGAN CEPAT (OPSI LAIN / HIDDEN GEMS): Tampilkan tepat ${count} opsi film alternatif yang benar-benar baru dan berbeda dari daftar sebelumnya, dengan variasi permata sinema tersembunyi.`;
  } else if (mode === 'replace_single') {
    modeInstruction = `GANTI 1 FILM: Pilihkan tepat 1 film pengganti yang segar dan sangat cocok dengan profil penonton berikut.`;
  }

  const prompt = [
    modeInstruction,
    '',
    'PROFIL PENONTON:',
    `- Suasana Hati (Mood): ${mood}`,
    moodFreeText ? `- Cerita Mood Tambahan: "${moodFreeText}"` : '',
    `- Preferensi Genre: ${genres}`,
    `- Ritme & Gaya Cerita: ${pacing}`,
    `- Konteks Menonton: ${context}`,
    `- Era Rilis: ${era}`,
    `- Batas Durasi: ${maxDuration}`,
    `- BATASAN / PANTANGAN WAJIB DIPATUHI 100%: ${constraints}`,
    exclude.length > 0 ? `- DILARANG MEREKOMENDASIKAN FILM BERIKUT (sudah tampil/dikecualikan): ${exclude.join(', ')}` : '',
    '',
    'ATURAN KETAT:',
    '1. Dilarang membocorkan plot twist, ending, atau spoiler apa pun.',
    '2. Pastikan setiap film mematuhi batasan durasi, era rilis, dan pantangan pengguna tanpa pengecualian.',
    '3. Hanya rekomendasikan film nyata yang benar-benar ada beserta tahun rilis dan durasi yang akurat.',
  ]
    .filter(Boolean)
    .join('\n');

  return { prompt, count };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/recommend', async (req: Request, res: Response) => {
    try {
      const ai = getAiClient();
      const body = (req.body ?? {}) as RecommendBody;
      const { prompt, count } = buildPrompt(body);
      const rawJson = await generateWithRetry(ai, prompt, count);
      const parsed = JSON.parse(rawJson) as {
        curatorNote?: string;
        movies?: Array<{
          id?: string;
          title?: string;
          year?: number;
          matchScore?: number;
          genres?: string[];
          durationMinutes?: number;
          reason?: string;
          moodTags?: string[];
          contentRating?: string;
          director?: string;
        }>;
      };

      if (!parsed || !Array.isArray(parsed.movies) || parsed.movies.length === 0) {
        res.status(502).json({
          error: 'Respon kurasi AI tidak lengkap. Silakan coba lagi.',
        });
        return;
      }

      const normalizedMovies = parsed.movies.slice(0, count).map((m, idx) => {
        const title = String(m.title ?? `Film Pilihan ${idx + 1}`).trim();
        const slug =
          String(m.id ?? '')
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, '-')
            .replace(/^-|-$/g, '') ||
          title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
        return {
          id: `${slug}-${Number(m.year) || 2020}`,
          title,
          year: Number(m.year) || 2020,
          matchScore: Math.min(99, Math.max(80, Number(m.matchScore) || 90)),
          genres: Array.isArray(m.genres) && m.genres.length > 0 ? m.genres.slice(0, 3) : ['Drama'],
          durationMinutes: Number(m.durationMinutes) || 105,
          reason: String(m.reason ?? '').trim(),
          moodTags:
            Array.isArray(m.moodTags) && m.moodTags.length > 0
              ? m.moodTags.slice(0, 3)
              : ['Pilihan Kurator', 'Bebas Spoiler'],
          contentRating: String(m.contentRating ?? 'PG-13 • Aman').trim(),
          director: m.director ? String(m.director).trim() : undefined,
        };
      });

      res.json({
        curatorNote:
          String(parsed.curatorNote ?? '').trim() ||
          'Berikut kurasi film bebas spoiler yang paling sesuai dengan profil tontonanmu.',
        movies: normalizedMovies,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'MISSING_API_KEY') {
        res.status(500).json({
          error: 'GEMINI_API_KEY belum dikonfigurasi di Settings > Secrets.',
          code: 'MISSING_API_KEY',
        });
        return;
      }
      if (msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error: 'API key Gemini tidak valid atau belum aktif. Periksa Settings > Secrets.',
          code: 'API_KEY_INVALID',
        });
        return;
      }
      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
        res.status(429).json({
          error: 'Batas kuota permintaan Gemini tercapai sementara. Coba lagi beberapa saat lagi.',
          code: 'RATE_LIMITED',
        });
        return;
      }
      console.error('Gemini recommendation error:', err);
      res.status(502).json({
        error: 'Gagal menghubungi kurator Gemini AI. Silakan coba lagi.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
