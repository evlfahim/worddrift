import { pathLetters, validatePath } from './grid';
import type { Grid, Path } from './types';

// Lazy-load the bundled dictionary so the main bundle stays small.
// The dynamic import makes Vite emit the word list as a separate chunk.
const { WORD_LIST } = await import('./wordlist');
const WORD_SET = new Set(WORD_LIST);

export function isWord(word: string): boolean {
  return WORD_SET.has(word.toLowerCase());
}

export interface ValidationResult {
  valid: boolean;
  word: string;
  reason?: string;
}

export function validateWord(word: string): ValidationResult {
  const w = word.toLowerCase().trim();
  if (w.length < 3) return { valid: false, word: w, reason: 'Word must be at least 3 letters' };
  if (!/^[a-z]+$/.test(w)) return { valid: false, word: w, reason: 'Word must contain only letters' };
  if (!WORD_SET.has(w)) return { valid: false, word: w, reason: 'Not in dictionary' };
  return { valid: true, word: w };
}

export function validatePathWord(grid: Grid, path: Path): ValidationResult {
  const check = validatePath(grid, path);
  if (!check.valid) return { valid: false, word: '', reason: check.reason };
  const word = pathLetters(grid, path).toLowerCase();
  return validateWord(word);
}
