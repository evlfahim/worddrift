import type { Cell, Grid, Path, Tile } from './types';

export function createGrid(rows: number, cols: number, letters: string[]): Grid {
  if (rows < 1 || cols < 1) throw new Error('Grid must be at least 1x1');
  if (letters.length < rows * cols) throw new Error('Not enough letters for grid');
  const tiles: Tile[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tiles.push({ row: r, col: c, letter: letters[r * cols + c].toUpperCase() });
    }
  }
  return { rows, cols, tiles };
}

export function tileAt(grid: Grid, cell: Cell): Tile | undefined {
  if (cell.row < 0 || cell.row >= grid.rows || cell.col < 0 || cell.col >= grid.cols) return undefined;
  return grid.tiles[cell.row * grid.cols + cell.col];
}

export function isAdjacent(a: Cell, b: Cell): boolean {
  const dr = Math.abs(a.row - b.row);
  const dc = Math.abs(a.col - b.col);
  return dr <= 1 && dc <= 1 && (dr + dc > 0);
}

export function pathLetters(grid: Grid, path: Path): string {
  return path.map((c) => tileAt(grid, c)?.letter ?? '').join('');
}

export interface PathCheck { valid: boolean; reason?: string }

export function validatePath(grid: Grid, path: Path): PathCheck {
  if (path.length < 2) return { valid: false, reason: 'Path must contain at least 2 tiles' };
  const seen = new Set<string>();
  for (let i = 0; i < path.length; i++) {
    const cell = path[i];
    if (!tileAt(grid, cell)) return { valid: false, reason: 'Cell out of bounds' };
    const key = `${cell.row},${cell.col}`;
    if (seen.has(key)) return { valid: false, reason: 'Tile reused' };
    seen.add(key);
    if (i > 0 && !isAdjacent(path[i - 1], cell)) return { valid: false, reason: 'Non-adjacent tiles' };
  }
  return { valid: true };
}

export function pathCells(grid: Grid, path: Path): Tile[] {
  return path.map((c) => tileAt(grid, c)!).filter(Boolean);
}
