// Bundled dictionary (lowercase, 3-15 letters, deduplicated).
// Split into chunks so Vite emits separate chunks (see vite.config.ts).
import { WORD_LIST_0 } from './wordlist-0';
import { WORD_LIST_1 } from './wordlist-1';
import { WORD_LIST_2 } from './wordlist-2';
import { WORD_LIST_3 } from './wordlist-3';
import { WORD_LIST_4 } from './wordlist-4';
import { WORD_LIST_5 } from './wordlist-5';
import { WORD_LIST_6 } from './wordlist-6';
import { WORD_LIST_7 } from './wordlist-7';

export const WORD_LIST: readonly string[] = [
  ...WORD_LIST_0, ...WORD_LIST_1, ...WORD_LIST_2, ...WORD_LIST_3, ...WORD_LIST_4, ...WORD_LIST_5, ...WORD_LIST_6, ...WORD_LIST_7,
];
