# WordDrift

A browser word puzzle where you connect adjacent letters across a grid that drifts — shifts, rotates and re-tiles over time — turning memory and pattern recognition into the core mechanic instead of passive trivia recall.

![WordDrift desktop](docs/screenshots/desktop.png)

![WordDrift mobile](docs/screenshots/mobile.png)

## Why WordDrift?

Most word-search tools are static generators: you find words in a fixed grid and that's it. WordDrift makes the grid itself a moving target, so you have to *remember* where letters are and *read* the pattern, not just scan for a word.

| Tool | Static grid | Dynamic drift | Memory loop | Playable game |
| --- | --- | --- | --- | --- |
| pdanis/angular-puzzle | ✅ | ❌ | ❌ | ❌ |
| cubiq/hexagame | ✅ | ❌ (fixed tiles) | ❌ | ✅ |
| bunkat/wordfind | ✅ | ❌ | ❌ | ❌ (generator/solver) |
| joshbduncan/word-search-generator | ✅ | ❌ | ❌ | ❌ (generator only) |
| nalinbhardwaj/wordlines | ✅ | ❌ | ❌ | ✅ (mobile, NFT-heavy) |
| phucnm/WordSearchPuzzle-Swift | ✅ | ❌ | ❌ | ✅ (Swift-only) |
| **WordDrift** | ❌ (drifts) | ✅ | ✅ | ✅ |

## Features

- **Drifting grid** — tiles shift / rotate / re-tile on a timer; the path clears on drift
- **Connect-letters mechanic** — drag (or arrow keys) through adjacent tiles to form a word
- **Dictionary-validated words** — 87k-word bundled list, case-insensitive
- **Combo scoring** — per-letter points + length bonus + streak multiplier (capped at 4x)
- **Memory mode** — grid freezes and reshuffles after each valid word, forcing pattern recall
- **Daily seed-based puzzles** — everyone gets the same grid each day (`dailySeed`)
- **Score, streak, best-word tracking** — persisted in `localStorage`
- **Leaderboard & game-over flow** — top words, stats, restart
- **Keyboard + touch input**, responsive layout, no backend required
- **Dependency-free core** — `src/core/` is a pure TypeScript module with no DOM access

## Install & run

```bash
npm install
npm run dev
```

Then open the printed local URL (Vite, default `http://localhost:5173`).

## Build

```bash
npm run build    # tsc --noEmit + vite build
npm run preview  # serve the production build locally
```

The production bundle is emitted to `dist/` and is fully static — deploy it anywhere (GitHub Pages, Netlify, S3, nginx, ...).

## Tests

```bash
npm test         # node --import tsx --test tests/*.test.ts
```

41 unit tests cover the core engine: grid/adjacency, drift determinism, validation, scoring, daily seeds, storage and the Game wrapper.

## How to play

- Drag (or use arrow keys) to connect adjacent tiles into a path.
- Release / press Enter to confirm. Valid words score points; streaks multiply.
- The grid drifts on a timer — the path is cleared on drift.
- Toggle **Memory mode**: after each valid word the grid reshuffles in place.
- **End game** shows score, best word, top words and a leaderboard; stats are persisted in `localStorage`.
- Each day's puzzle is seeded from the date, so everyone gets the same grid.

## Project layout

```
src/core/      dependency-free TypeScript engine (no DOM access)
  types.ts       Cell, Tile, Grid, Path, DriftKind
  grid.ts        grid creation, adjacency, path validation
  drift.ts       seeded RNG, drift kinds, DriftScheduler
  validate.ts    dictionary validation (bundled word list, lazy-loaded chunks)
  scoring.ts     streak multiplier + ScoreTracker
  daily.ts       date-seeded daily puzzle generation
  storage.ts     localStorage stats/leaderboard (corrupt-tolerant)
src/ui/game.ts  Game class: owns grid, path, scheduler, memory mode
src/main.ts     browser shell (DOM grid, drag/keyboard/touch, HUD)
tests/          node:test unit tests for the core engine
```

## Using the core as a plugin

The core in `src/core/` has no DOM dependencies and can be imported into any host (Electron app, Figma/web plugin, another game).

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

const path = [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 1, col: 1 }];
const check = validatePath(grid, path);
if (check.valid) {
  const word = pathLetters(grid, path).toLowerCase();
  const result = tracker.submit(word);          // { word, points, streak, ... }
}

const kind = scheduler.nextKind();
const nextGrid = scheduler.drift(grid);         // 'shift' | 'rotate' | 'retile'
```

Or use the `Game` class (`src/ui/game.ts`), which wraps the core with path management, drift scheduling and memory mode:

```ts
import { Game } from './src/ui/game';

const game = Game.daily();                      // today's seeded puzzle
game.startPath({ row: 0, col: 0 });
game.extendPath({ row: 0, col: 1 });
const result = game.confirmPath();              // { valid, word, points, reason? }
game.drift();                                   // apply scheduled drift
game.reshuffle();                               // memory-mode reshuffle
```

To wrap as a plugin, supply a render adapter that maps `game.grid` / `game.path` to your host's rendering layer and calls `startPath` / `extendPath` / `confirmPath` / `cancelPath` / `drift` / `reshuffle` from your input handlers. Persistence is host-supplied via the `StorageLike` interface (`loadStats` / `saveStats` / `loadLeaderboard` / `saveLeaderboard`).

## License

MIT
