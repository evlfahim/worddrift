import { validateWord } from './validate';

export interface ScoreResult {
  valid: boolean;
  word: string;
  points: number;
  reason?: string;
  streak: number;
  multiplier: number;
}

export interface ScoringOptions {
  basePerLetter?: number;
  lengthBonus?: Record<number, number>; // min length -> bonus
  maxMultiplier?: number;
  streakStep?: number; // multiplier increase per streak
}

const DEFAULTS = {
  basePerLetter: 10,
  lengthBonus: { 6: 25, 8: 75, 10: 150 },
  maxMultiplier: 4,
  streakStep: 0.25,
};

export function multiplierFor(streak: number, opts: ScoringOptions = {}): number {
  const step = opts.streakStep ?? DEFAULTS.streakStep;
  const max = opts.maxMultiplier ?? DEFAULTS.maxMultiplier;
  return Math.min(max, 1 + Math.max(0, streak - 1) * step);
}

export function scoreWord(word: string, streak = 1, opts: ScoringOptions = {}): ScoreResult {
  const v = validateWord(word);
  if (!v.valid) return { valid: false, word: v.word, points: 0, reason: v.reason, streak, multiplier: 1 };
  const w = v.word;
  const base = (opts.basePerLetter ?? DEFAULTS.basePerLetter) * w.length;
  const bonusTable = opts.lengthBonus ?? DEFAULTS.lengthBonus;
  let bonus = 0;
  for (const [min, b] of Object.entries(bonusTable)) {
    if (w.length >= Number(min)) bonus = Math.max(bonus, b);
  }
  const mult = multiplierFor(streak, opts);
  const points = Math.round((base + bonus) * mult);
  return { valid: true, word: w, points, streak, multiplier: mult };
}

export class ScoreTracker {
  score = 0;
  streak = 0;
  bestStreak = 0;
  bestWord = '';
  bestWordPoints = 0;
  wordsFound = new Set<string>();
  totalWords = 0;
  misses = 0;
  history: { word: string; points: number }[] = [];

  constructor(private opts: ScoringOptions = {}) {}

  submit(word: string): ScoreResult {
    const v = validateWord(word);
    if (!v.valid) {
      this.streak = 0;
      this.misses++;
      return { valid: false, word: v.word, points: 0, reason: v.reason, streak: 0, multiplier: 1 };
    }
    const w = v.word;
    if (this.wordsFound.has(w)) {
      this.streak = 0;
      this.misses++;
      return { valid: false, word: w, points: 0, reason: 'Already found', streak: 0, multiplier: 1 };
    }
    this.streak++;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const r = scoreWord(w, this.streak, this.opts);
    this.score += r.points;
    this.wordsFound.add(w);
    this.totalWords++;
    this.history.push({ word: w, points: r.points });
    if (r.points > this.bestWordPoints) {
      this.bestWordPoints = r.points;
      this.bestWord = w;
    }
    return r;
  }

  reset(): void {
    this.score = 0; this.streak = 0; this.bestStreak = 0;
    this.bestWord = ''; this.bestWordPoints = 0;
    this.wordsFound = new Set(); this.totalWords = 0; this.misses = 0; this.history = [];
  }

  snapshot() {
    return {
      score: this.score, streak: this.streak, bestStreak: this.bestStreak,
      bestWord: this.bestWord, bestWordPoints: this.bestWordPoints,
      totalWords: this.totalWords, misses: this.misses,
      wordsFound: [...this.wordsFound],
      history: [...this.history],
    };
  }
}
