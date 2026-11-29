# WordDrift

> A browser word puzzle where you connect adjacent letters across a grid that shifts/re-tiles over time, turning memory and pattern recognition into the core mechanic instead of passive trivia recall.

Task: WordDrift: browser word puzzle where you connect letters to form words across a shifting grid; better than trivia by making memory and pattern recognition the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- pdanis/angular-puzzle: static word search with no dynamic grid or memory loop
- cubiq/hexagame: fixed tiles and swaps, but no shifting grid or persistent memory challenge
- bunkat/wordfind: generator/solver library, not a playable game
- joshbduncan/word-search-generator: puzzle generator only, no game loop
- nalinbhardwaj/wordlines: mobile ZK game with NFT rewards, heavy and not memory-focused
- phucnm/WordSearchPuzzle-Swift: Swift-only, not browser-based

## Features
- Grid of letter tiles that periodically drifts (shifts/rotates/re-tiles) on a timer or on word completion
- Connect-letters mechanic: drag a path through adjacent tiles to form a word, confirm by releasing or double-tap
- Dictionary-validated words with combo scoring for longer/rarer words
- Memory mode: grid freezes and letters reshuffle after each word, forcing pattern recall
- Daily seed-based puzzles so everyone gets the same drifting grid
- Score, streak, and best-word tracking with localStorage persistence
- Keyboard and touch input, responsive layout, no backend required
- Core engine (grid, drift, validation, scoring) as a pure TypeScript module with no DOM dependencies

## Stack
TypeScript + Vite + vanilla HTML/CSS (no framework), Node's built-in test runner for unit tests, plain static build deployable anywhere

## Becoming a plugin
Core logic lives in src/core/ as a dependency-free TypeScript module (grid state, drift scheduler, word validation, scoring) with no DOM access; the browser UI is a thin shell over it. To wrap as a plugin, import the core module into any host (e.g. an Electron app, a Figma/web plugin, or another game) and supply a render adapter; expose a small API (new Game(seed), applyDrift(), submitPath(path), state()).

## Steps
- [x] 1. Set up project: npm init, install typescript, vite, and a test runner; add tsconfig and a minimal index.html
- [x] 2. Write core types and grid model (tiles, adjacency, path validation) with unit tests
- [x] 3. Implement drift scheduler: timed/seeded re-tile of the grid with tests for determinism
- [x] 4. Implement word validation against a bundled word list with unit tests
- [x] 5. Implement scoring and streak logic with unit tests
- [x] 6. Build the browser UI: canvas/DOM grid, drag-to-connect path, confirm/cancel, score HUD
- [x] 7. Wire the drift timer and freeze/reshuffle memory mode into the UI
- [x] 8. Add daily seed-based puzzle generation and localStorage persistence
- [x] 9. Add keyboard and touch input handling and responsive layout
- [x] 10. Add a simple leaderboard/stats panel and game-over/restart flow
- [x] 11. Run full test suite and a production build; fix failures
- [x] 12. Write README: how to run locally, how to build, how to use the core as a plugin
- [x] 13. Fix README plugin example to import Game from src/ui/game.ts (or export Game from core) and verify the documented import path actually resolves.
- [x] 14. Make Restart and End game consistent: both add a leaderboard entry and merge stats exactly once (guard against double-merge).
- [ ] 15. Stop the drift timer on game over and clamp the cursor to grid bounds on render/drift for non-square grids.
- [ ] 16. Split or lazy-load the word list to address the 821 kB bundle warning.
