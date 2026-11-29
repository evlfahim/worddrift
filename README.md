# WordDrift

A browser word puzzle where you connect adjacent letters across a grid that
periodically drifts (shifts / rotates / re-tiles). Memory and pattern
recognition — not passive trivia recall — are the core mechanic.

## How to run locally

```bash
npm install
npm run dev
```

Then open the printed local URL (Vite, default `http://localhost:5173`).

## How to build

```bash
npm run build    # tsc --noEmit + vite build
npm run preview  # serve the production build locally
```

The production bundle is emitted to `dist/` and is fully static — deploy it
anywhere (GitHub Pages, Netlify, S3, nginx, ...).

## How to test

```bash
npm test         # node --import tsx --test tests/*.test.ts
```

## How to play

- Drag (or use arrow keys) to connect adjacent tiles into a path.
- Release / press Enter to confirm. Valid words score points; streaks multiply.
- The grid drifts on a timer — the path is cleared on drift.
- Toggle **Memory mode**: after each valid word the grid reshuffles in place.
- **End game** shows score, best word, top words and a leaderboard; stats are
  persisted in `localStorage`.
- Each day's puzzle is seeded from the date (`dailySeed`), so everyone gets the
  same grid.

## Project layout

```
src/core/      dependency-free TypeScript engine (no DOM access)
  types.ts       Cell, Tile, Grid, Path, DriftKind
  grid.ts        grid creation, adjacency, path validation
  drift.ts       seeded RNG, drift kinds, DriftScheduler
  validate.ts    dictionary validation (bundled word list)
  scoring.ts     streak multiplier + ScoreTracker
  daily.ts       date-seeded daily puzzle generation
  storage.ts     localStorage stats/leaderboard (corrupt-tolerant)
src/ui/game.ts  Game class: owns grid, path, scheduler, memory mode
src/main.ts     browser shell (DOM grid, drag/keyboard/touch, HUD)
tests/          node:test unit tests for the core engine
```

## Using the core as a plugin

The core in `src/core/` has no DOM dependencies and can be imported into any
host (Electron app, Figma/web plugin, another game). It is exported as a
dependency-free TypeScript module.

```ts
import {
  createGrid, validatePath, pathLetters,
  createScheduler, applyDrift,
  ScoreTracker, scoreWord,
  dailyPuzzle, dailyLetters,
  loadStats, saveStats,
} from './src/core';   // dependency-free core module

import { Game } from './src/ui/game';  // optional Game wrapper (src/ui/game.ts)
```

Minimal usage (core only, no UI):

```ts
import { createGrid, dailyLetters, dailyPuzzle, validatePath, pathLetters, ScoreTracker, createScheduler } from './src/core';

const { seed } = dailyPuzzle();                 // today's puzzle
const grid = createGrid(5, 5, dailyLetters(seed, 25));
const scheduler = createScheduler(seed, 8000);
const tracker = new ScoreTracker();

// ... user drags a path of cells ...
const path = [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 1, col: 1 }];
const check = validatePath(grid, path);
if (check.valid) {
  const word = pathLetters(grid, path).toLowerCase();
  const result = tracker.submit(word);          // { word, points, streak, ... }
}

// On drift timer expiry:
const kind = scheduler.nextKind();
const nextGrid = scheduler.drift(grid);         // 'shift' | 'rotate' | 'retile'
```

Or use the `Game` class (`src/ui/game.ts`), which wraps the core with path
management, drift scheduling and memory mode:

```ts
import { Game } from './src/ui/game';

const game = Game.daily();                      // today's seeded puzzle
game.startPath({ row: 0, col: 0 });
game.extendPath({ row: 0, col: 1 });
const result = game.confirmPath();              // { valid, word, points, reason? }
game.drift();                                   // apply scheduled drift
game.reshuffle();                               // memory-mode reshuffle
```

To wrap as a plugin, supply a render adapter that maps `game.grid` /
`game.path` to your host's rendering layer and calls `startPath` /
`extendPath` / `confirmPath` / `cancelPath` / `drift` / `reshuffle` from your
input handlers. Persistence is host-supplied via the `StorageLike` interface
(`loadStats` / `saveStats` / `loadLeaderboard` / `saveLeaderboard`).

## License

MIT
