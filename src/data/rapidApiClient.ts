import { EXERCISE_MEDIA_MAP, ExerciseMediaMeta } from './exerciseMedia';

const RAPID_API_HOST = 'edb-with-videos-and-images-by-ascendapi.p.rapidapi.com';
const RAPID_KEY_STORAGE = 'system_arise_rapidapi_key_v1';

export interface RapidSearchSummary {
  exerciseId: string;
  name: string;
  imageUrl: string;
  isOfflineCached?: boolean;
  cachedMeta?: ExerciseMediaMeta;
}

export function getSavedRapidApiKey(): string {
  const envKey = (import.meta.env.VITE_RAPIDAPI_KEY as string | undefined)?.trim();
  if (envKey) return envKey;
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(RAPID_KEY_STORAGE) ?? '';
}

export function saveRapidApiKey(key: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = key.trim();
  if (trimmed) {
    window.localStorage.setItem(RAPID_KEY_STORAGE, trimmed);
  } else {
    window.localStorage.removeItem(RAPID_KEY_STORAGE);
  }
}

export async function searchExerciseDb(
  query: string,
  apiKey: string
): Promise<{ results: RapidSearchSummary[]; source: 'live' | 'offline' }> {
  const cleanQuery = query.trim();

  if (apiKey.trim()) {
    const endpoint = cleanQuery
      ? `https://${RAPID_API_HOST}/api/v1/exercises/search?search=${encodeURIComponent(cleanQuery)}`
      : `https://${RAPID_API_HOST}/api/v1/exercises?limit=25`;

    const res = await fetch(endpoint, {
      headers: {
        'X-RapidAPI-Host': RAPID_API_HOST,
        'X-RapidAPI-Key': apiKey.trim(),
      },
    });

    if (!res.ok) {
      throw new Error(`ExerciseDB returned HTTP ${res.status}`);
    }

    const payload = (await res.json()) as {
      data?: Array<{ exerciseId: string; name: string; imageUrl?: string }>;
    };

    const items = (payload.data ?? []).map((item) => ({
      exerciseId: item.exerciseId,
      name: item.name.trim(),
      imageUrl: item.imageUrl ?? '',
    }));

    return { results: items, source: 'live' };
  }

  // Offline cached fallback across our 24 pre-fetched RapidAPI ExerciseDB demos
  const uniqueMap = new Map<string, RapidSearchSummary>();
  Object.values(EXERCISE_MEDIA_MAP).forEach((meta) => {
    if (!uniqueMap.has(meta.exerciseId)) {
      if (
        !cleanQuery ||
        meta.sourceName.toLowerCase().includes(cleanQuery.toLowerCase()) ||
        meta.targetMuscles.some((m) => m.toLowerCase().includes(cleanQuery.toLowerCase()))
      ) {
        uniqueMap.set(meta.exerciseId, {
          exerciseId: meta.exerciseId,
          name: meta.sourceName,
          imageUrl: meta.imageUrl,
          isOfflineCached: true,
          cachedMeta: meta,
        });
      }
    }
  });

  return { results: Array.from(uniqueMap.values()), source: 'offline' };
}

export async function fetchExerciseDbDetail(
  exerciseId: string,
  apiKey: string
): Promise<ExerciseMediaMeta | null> {
  const localMatch = Object.values(EXERCISE_MEDIA_MAP).find(
    (m) => m.exerciseId === exerciseId
  );
  if (localMatch) return localMatch;
  if (!apiKey.trim()) return null;

  const res = await fetch(
    `https://${RAPID_API_HOST}/api/v1/exercises/${encodeURIComponent(exerciseId)}`,
    {
      headers: {
        'X-RapidAPI-Host': RAPID_API_HOST,
        'X-RapidAPI-Key': apiKey.trim(),
      },
    }
  );

  if (!res.ok) {
    throw new Error(`ExerciseDB detail returned HTTP ${res.status}`);
  }

  const payload = (await res.json()) as {
    data?: {
      exerciseId: string;
      name?: string;
      imageUrl?: string;
      videoUrl?: string;
      targetMuscles?: string[];
      instructions?: string[];
      overview?: string;
    };
  };

  if (!payload.data) return null;

  return {
    exerciseId: payload.data.exerciseId,
    sourceName: (payload.data.name ?? '').trim(),
    imageUrl: payload.data.imageUrl ?? '',
    videoUrl: payload.data.videoUrl ?? '',
    targetMuscles: payload.data.targetMuscles ?? [],
    instructions: (payload.data.instructions ?? []).slice(0, 6),
    overview: (payload.data.overview ?? '').trim(),
  };
}
