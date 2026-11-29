import { mulberry32 } from './drift';

/** Format a Date as YYYY-MM-DD (local). */
export function dateString(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Deterministic 32-bit seed for a given date string (YYYY-MM-DD). */
export function dailySeed(dateStr?: string): number {
  const s = dateStr ?? dateString();
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/** Seed for the daily puzzle, plus a human-readable label. */
export function dailyPuzzle(dateStr?: string): { seed: number; date: string } {
  const date = dateStr ?? dateString();
  return { seed: dailySeed(date), date };
}

/** Deterministic grid-letter pool for a seed (used by UI/tests). */
export function dailyLetters(seed: number, count: number): string[] {
  const rng = mulberry32(seed);
  const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const out: string[] = [];
  for (let i = 0; i < count; i++) out.push(pool[Math.floor(rng() * 26)]);
  return out;
}
