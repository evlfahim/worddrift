export interface Cell { row: number; col: number }
export interface Tile extends Cell { letter: string }
export interface Grid { rows: number; cols: number; tiles: Tile[] }
export type Path = Cell[];
export type DriftKind = 'shift' | 'rotate' | 'retile';
export interface GridState {
  grid: Grid;
  driftCount: number;
  seed: number;
}
