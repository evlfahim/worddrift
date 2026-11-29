# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-11-30

First playable release.

### Added
- Grid of letter tiles that periodically drifts (shift / rotate / re-tile) on a timer
- Connect-letters mechanic: drag a path through adjacent tiles, confirm by releasing or pressing Enter
- Dictionary-validated words (87k-word bundled list, lazy-loaded chunks)
- Combo scoring: per-letter points + length bonus + streak multiplier (capped at 4x)
- Memory mode: grid freezes and reshuffles after each valid word
- Daily seed-based puzzles (`dailySeed`) so everyone gets the same grid each day
- Score, streak, best-word tracking with localStorage persistence
- Leaderboard panel and game-over modal (score, best word, top words, restart)
- Keyboard and touch input, responsive layout, no backend required
- Dependency-free core engine (`src/core/`) with no DOM access, plus a `Game` wrapper class
- Unit test suite (41 tests) and production build via Vite
