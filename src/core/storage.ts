export interface PersistedStats {
  bestScore: number;
  bestStreak: number;
  totalWords: number;
  gamesPlayed: number;
  lastDailySeed: number | null;
  lastDailyDate: string | null;
}

export const STATS_KEY = 'worddrift.stats.v1';

export const EMPTY_STATS: PersistedStats = {
  bestScore: 0, bestStreak: 0, totalWords: 0, gamesPlayed: 0,
  lastDailySeed: null, lastDailyDate: null,
};

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function loadStats(storage: StorageLike | null | undefined): PersistedStats {
  if (!storage) return { ...EMPTY_STATS };
  try {
    const raw = storage.getItem(STATS_KEY);
    if (!raw) return { ...EMPTY_STATS };
    const parsed = JSON.parse(raw) as Partial<PersistedStats>;
    return { ...EMPTY_STATS, ...parsed };
  } catch {
    return { ...EMPTY_STATS };
  }
}

export function saveStats(storage: StorageLike | null | undefined, stats: PersistedStats): void {
  if (!storage) return;
  try {
    storage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch { /* storage unavailable */ }
}

/** Merge a finished game into persisted stats (returns updated stats). */
export function mergeGameResult(stats: PersistedStats, result: { score: number; bestStreak: number; totalWords: number }): PersistedStats {
  return {
    ...stats,
    bestScore: Math.max(stats.bestScore, result.score),
    bestStreak: Math.max(stats.bestStreak, result.bestStreak),
    totalWords: stats.totalWords + result.totalWords,
    gamesPlayed: stats.gamesPlayed + 1,
  };
}
