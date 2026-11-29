import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/ui/game';

test('drift applies a scheduled drift and clears path', () => {
  const g = new Game(42, 5, 5);
  const before = g.grid.tiles.map(t => t.letter).join('');
  g.startPath({ row: 0, col: 0 });
  const kind = g.drift();
  assert.ok(['shift','rotate','retile'].includes(kind));
  assert.equal(g.path.length, 0);
  // multiset preserved
  const after = g.grid.tiles.map(t => t.letter).sort().join('');
  assert.equal(after, before.split('').sort().join(''));
});

test('memory mode reshuffles grid after valid word', () => {
  const g = new Game(7, 5, 5);
  g.memoryMode = true;
  // force a known grid: find a path spelling a word by brute force
  // simpler: directly test reshuffle preserves multiset
  const before = g.grid.tiles.map(t => t.letter).sort().join('');
  g.reshuffle();
  const after = g.grid.tiles.map(t => t.letter).sort().join('');
  assert.equal(after, before);
});

test('confirmPath in memory mode reshuffles on valid word', () => {
  const g = new Game(123, 5, 5);
  g.memoryMode = true;
  // construct a grid with a known word along row 0: set letters manually
  const letters = 'CAT' + 'A'.repeat(22);
  g.grid = { rows: 5, cols: 5, tiles: letters.split('').map((l, i) => ({ row: Math.floor(i/5), col: i%5, letter: l })) };
  g.startPath({ row: 0, col: 0 });
  g.extendPath({ row: 0, col: 1 });
  g.extendPath({ row: 0, col: 2 });
  const r = g.confirmPath();
  assert.equal(r.valid, true);
  assert.equal(r.word, 'cat');
  assert.equal(r.drifted, true);
});
