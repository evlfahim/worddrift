import {
  createGrid, validatePath, pathLetters,
  ScoreTracker, mulberry32,
} from '../core';
import type { Grid, Path, Cell } from '../core';

const LETTER_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export interface GameCallbacks {
  onState?: () => void;
}

export class Game {
  grid: Grid;
  seed: number;
  tracker = new ScoreTracker();
  path: Path = [];
  private rng: () => number;

  constructor(seed?: number, rows = 5, cols = 5) {
    this.seed = seed ?? Math.floor(Math.random() * 1e9);
    this.rng = mulberry32(this.seed);
    const letters: string[] = [];
    for (let i = 0; i < rows * cols; i++) letters.push(LETTER_POOL[Math.floor(this.rng() * 26)]);
    this.grid = createGrid(rows, cols, letters);
  }

  startPath(cell: Cell): void {
    this.path = [{ ...cell }];
  }

  extendPath(cell: Cell): void {
    const path = this.path;
    if (path.length === 0) return;
    const last = path[path.length - 1];
    if (last.row === cell.row && last.col === cell.col) return;
    // backtrack: tapping previous tile pops
    if (path.length >= 2 && path[path.length - 2].row === cell.row && path[path.length - 2].col === cell.col) {
      path.pop();
      return;
    }
    if (path.some(c => c.row === cell.row && c.col === cell.col)) return;
    const dr = Math.abs(last.row - cell.row);
    const dc = Math.abs(last.col - cell.col);
    if (dr <= 1 && dc <= 1) path.push({ ...cell });
  }

  cancelPath(): void { this.path = []; }

  currentWord(): string {
    return pathLetters(this.grid, this.path).toLowerCase();
  }

  confirmPath(): { valid: boolean; word: string; points: number; reason?: string } {
    const path = this.path;
    this.path = [];
    if (path.length < 2) return { valid: false, word: '', points: 0, reason: 'Too short' };
    const check = validatePath(this.grid, path);
    if (!check.valid) return { valid: false, word: '', points: 0, reason: check.reason };
    const word = pathLetters(this.grid, path).toLowerCase();
    const result = this.tracker.submit(word);
    return { valid: result.valid, word: result.word, points: result.points, reason: result.reason };
  }

  reset(): void {
    this.tracker.reset();
    this.path = [];
  }
}
