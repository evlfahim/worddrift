import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailySeed, dailyPuzzle, dailyLetters } from '../src/core/daily';
import { loadStats, saveStats, mergeGameResult, EMPTY_STATS } from '../src/core/storage';
import { Game } from '../src/ui/game';

test('dailySeed is deterministic and date-sensitive', () => {
  assert.equal(dailySeed('2026-11-30'), dailySeed('2026-11-30'));
  assert.notEqual(dailySeed('2026-11-30'), dailySeed('2026-11-29'));
});

test('dailyPuzzle returns seed and date', () => {
  const p = dailyPuzzle('2026-11-30');
  assert.equal(p.date, '2026-11-30');
  assert.equal(p.seed, dailySeed('2026-11-30'));
});

test('dailyLetters deterministic', () => {
  assert.deepEqual(dailyLetters(42, 10), dailyLetters(42, 10));
  assert.equal(dailyLetters(42, 10).length, 10);
});

test('Game.daily produces same grid for same date', () => {
  const a = Game.daily('2026-11-30');
  const b = Game.daily('2026-11-30');
  assert.deepEqual(a.grid.tiles.map(t => t.letter), b.grid.tiles.map(t => t.letter));
});

test('storage round-trip and merge', () => {
  const store = new Map<string, string>();
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); } };
  assert.deepEqual(loadStats(storage), EMPTY_STATS);
  const merged = mergeGameResult(loadStats(storage), { score: 100, bestStreak: 4, totalWords: 3 });
  saveStats(storage, merged);
  const loaded = loadStats(storage);
  assert.equal(loaded.bestScore, 100);
  assert.equal(loaded.bestStreak, 4);
  assert.equal(loaded.totalWords, 3);
  assert.equal(loaded.gamesPlayed, 1);
  const merged2 = mergeGameResult(loaded, { score: 50, bestStreak: 2, totalWords: 1 });
  assert.equal(merged2.bestScore, 100);
  assert.equal(merged2.totalWords, 4);
  assert.equal(merged2.gamesPlayed, 2);
});

test('loadStats handles corrupt data', () => {
  const storage = { getItem: () => 'not json', setItem: () => {} };
  assert.deepEqual(loadStats(storage), EMPTY_STATS);
});

test('leaderboard add/sort/cap', async () => {
  const { loadLeaderboard, saveLeaderboard, addLeaderboardEntry } = await import('../src/core/storage');
  const mem: Record<string,string> = {};
  const storage = { getItem: (k: string) => mem[k] ?? null, setItem: (k: string, v: string) => { mem[k] = v; } };
  let lb = loadLeaderboard(storage);
  assert.deepEqual(lb, []);
  lb = addLeaderboardEntry(lb, { score: 10, bestStreak: 1, totalWords: 1, date: '2026-11-30', dailyDate: '2026-11-30' });
  lb = addLeaderboardEntry(lb, { score: 50, bestStreak: 2, totalWords: 2, date: '2026-11-30', dailyDate: '2026-11-30' });
  lb = addLeaderboardEntry(lb, { score: 30, bestStreak: 1, totalWords: 1, date: '2026-11-30', dailyDate: '2026-11-30' });
  saveLeaderboard(storage, lb);
  const loaded = loadLeaderboard(storage);
  assert.equal(loaded.length, 3);
  assert.equal(loaded[0].score, 50);
  assert.equal(loaded[1].score, 30);
  assert.equal(loaded[2].score, 10);
});

test('tracker history records valid words', async () => {
  const { ScoreTracker } = await import('../src/core/scoring');
  const t = new ScoreTracker();
  t.submit('cat');
  t.submit('dog');
  const snap = t.snapshot();
  assert.equal(snap.history.length, 2);
  assert.equal(snap.history[0].word, 'cat');
});
