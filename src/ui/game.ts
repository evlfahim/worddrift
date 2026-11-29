import {
  createGrid, validatePath, pathLetters,
  ScoreTracker, createScheduler, applyDrift,
  dailyPuzzle, dailyLetters,
} from '../core';
import type { Grid, Path, Cell, DriftKind, DriftScheduler } from '../core';

export interface GameCallbacks {
  onState?: () => void;
}

export class Game {
  static daily(dateStr?: string, rows = 5, cols = 5, driftIntervalMs = 8000): Game {
    const { seed } = dailyPuzzle(dateStr);
    return new Game(seed, rows, cols, driftIntervalMs);
  }

  grid: Grid;
  seed: number;
  tracker = new ScoreTracker();
  path: Path = [];
  memoryMode = false;
  scheduler: DriftScheduler;
  private reshuffleCount = 0;

  constructor(seed?: number, rows = 5, cols = 5, driftIntervalMs = 8000) {
    this.seed = seed ?? Math.floor(Math.random() * 1e9);
    const letters = dailyLetters(this.seed, rows * cols);
    this.grid = createGrid(rows, cols, letters);
    this.scheduler = createScheduler(this.seed, driftIntervalMs);
  }

  startPath(cell: Cell): void {
    this.path = [{ ...cell }];
  }

  extendPath(cell: Cell): void {
    const path = this.path;
    if (path.length === 0) return;
    const last = path[path.length - 1];
    if (last.row === cell.row && last.col === cell.col) return;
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

  /** Apply the scheduled drift (shift/rotate/retile). Clears the active path. */
  drift(): DriftKind {
    const kind = this.scheduler.nextKind();
    this.grid = this.scheduler.drift(this.grid);
    this.path = [];
    return kind;
  }

  /** Reshuffle letters in place (memory mode). Clears the active path. */
  reshuffle(): void {
    this.grid = applyDrift(this.grid, 'retile', this.seed, this.reshuffleCount++);
    this.path = [];
  }

  confirmPath(): { valid: boolean; word: string; points: number; reason?: string; drifted?: boolean } {
    const path = this.path;
    this.path = [];
    if (path.length < 2) return { valid: false, word: '', points: 0, reason: 'Too short' };
    const check = validatePath(this.grid, path);
    if (!check.valid) return { valid: false, word: '', points: 0, reason: check.reason };
    const word = pathLetters(this.grid, path).toLowerCase();
    const result = this.tracker.submit(word);
    let drifted = false;
    if (result.valid && this.memoryMode) {
      this.reshuffle();
      drifted = true;
    }
    return { valid: result.valid, word: result.word, points: result.points, reason: result.reason, drifted };
  }

  reset(): void {
    this.tracker.reset();
    this.path = [];
    this.reshuffleCount = 0;
  }
}
