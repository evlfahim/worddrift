import type { Grid, DriftKind } from './types';

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function driftKindFor(seed: number, driftCount: number): DriftKind {
  const rng = mulberry32((seed ^ (driftCount * 0x9e3779b9)) >>> 0);
  const r = rng();
  if (r < 0.4) return 'shift';
  if (r < 0.7) return 'rotate';
  return 'retile';
}

function shiftGrid(grid: Grid, rng: () => number): Grid {
  const { rows, cols, tiles } = grid;
  const dir = Math.floor(rng() * 4); // 0 up, 1 down, 2 left, 3 right
  const newTiles = new Array(rows * cols);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let nr = r, nc = c;
      if (dir === 0) nr = (r + 1) % rows;
      else if (dir === 1) nr = (r - 1 + rows) % rows;
      else if (dir === 2) nc = (c + 1) % cols;
      else nc = (c - 1 + cols) % cols;
      const src = tiles[nr * cols + nc];
      newTiles[r * cols + c] = { row: r, col: c, letter: src.letter };
    }
  }
  return { rows, cols, tiles: newTiles };
}

function rotateGrid(grid: Grid, rng: () => number): Grid {
  const { rows, cols, tiles } = grid;
  const quarters = 1 + Math.floor(rng() * 3); // 1..3 quarter turns
  let cur = tiles.map(t => ({ ...t }));
  let r = rows, c = cols;
  for (let q = 0; q < quarters; q++) {
    const next = new Array(r * c);
    for (let i = 0; i < r; i++) {
      for (let j = 0; j < c; j++) {
        // new[j][r-1-i] = old[i][j] (90° clockwise)
        next[j * r + (r - 1 - i)] = { row: j, col: r - 1 - i, letter: cur[i * c + j].letter };
      }
    }
    cur = next;
    const tmp = r; r = c; c = tmp;
  }
  return { rows: r, cols: c, tiles: cur };
}

function retileGrid(grid: Grid, rng: () => number): Grid {
  const { rows, cols, tiles } = grid;
  const letters = tiles.map(t => t.letter);
  // Fisher-Yates shuffle
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  const newTiles = tiles.map((t, i) => ({ row: t.row, col: t.col, letter: letters[i] }));
  return { rows, cols, tiles: newTiles };
}

export function applyDrift(grid: Grid, kind: DriftKind, seed: number, driftCount: number): Grid {
  const rng = mulberry32((seed ^ (driftCount * 0x85ebca6b) ^ 0x27d4eb2f) >>> 0);
  switch (kind) {
    case 'shift': return shiftGrid(grid, rng);
    case 'rotate': return rotateGrid(grid, rng);
    case 'retile': return retileGrid(grid, rng);
  }
}

export interface DriftScheduler {
  seed: number;
  driftCount: number;
  intervalMs: number;
  nextKind(): DriftKind;
  drift(grid: Grid): Grid;
}

export function createScheduler(seed: number, intervalMs: number): DriftScheduler {
  const state = { seed, driftCount: 0, intervalMs };
  return {
    get seed() { return state.seed; },
    get driftCount() { return state.driftCount; },
    get intervalMs() { return state.intervalMs; },
    nextKind() { return driftKindFor(state.seed, state.driftCount); },
    drift(grid: Grid) {
      const kind = driftKindFor(state.seed, state.driftCount);
      const next = applyDrift(grid, kind, state.seed, state.driftCount);
      state.driftCount++;
      return next;
    },
  };
}
