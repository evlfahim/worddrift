import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGrid, applyDrift, driftKindFor, createScheduler, mulberry32 } from '../src/core/index';

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

test('mulberry32 is deterministic', () => {
  const a = mulberry32(42); const b = mulberry32(42);
  for (let i = 0; i < 10; i++) assert.equal(a(), b());
});

test('driftKindFor is deterministic and valid', () => {
  for (let i = 0; i < 20; i++) {
    const k = driftKindFor(7, i);
    assert.ok(['shift', 'rotate', 'retile'].includes(k));
    assert.equal(k, driftKindFor(7, i));
  }
});

test('shift preserves multiset of letters', () => {
  const g = createGrid(3, 4, letters);
  const out = applyDrift(g, 'shift', 1, 0);
  assert.equal(out.rows, 3); assert.equal(out.cols, 4);
  assert.deepEqual(out.tiles.map(t => t.letter).sort(), g.tiles.map(t => t.letter).sort());
});

test('rotate preserves multiset and swaps dimensions', () => {
  const g = createGrid(2, 4, letters);
  const out = applyDrift(g, 'rotate', 1, 0);
  assert.deepEqual(out.tiles.map(t => t.letter).sort(), g.tiles.map(t => t.letter).sort());
  assert.equal(out.rows * out.cols, 8);
  assert.equal(out.tiles.length, 8);
});

test('retile preserves multiset and dimensions', () => {
  const g = createGrid(3, 3, letters);
  const out = applyDrift(g, 'retile', 5, 2);
  assert.equal(out.rows, 3); assert.equal(out.cols, 3);
  assert.deepEqual(out.tiles.map(t => t.letter).sort(), g.tiles.map(t => t.letter).sort());
});

test('applyDrift is deterministic for same seed/count', () => {
  const g = createGrid(3, 3, letters);
  const a = applyDrift(g, 'retile', 99, 3);
  const b = applyDrift(g, 'retile', 99, 3);
  assert.deepEqual(a, b);
});

test('scheduler increments driftCount and is deterministic', () => {
  const s1 = createScheduler(11, 1000);
  const s2 = createScheduler(11, 1000);
  const g = createGrid(3, 3, letters);
  const g1 = s1.drift(g);
  const g2 = s2.drift(g);
  assert.deepEqual(g1, g2);
  assert.equal(s1.driftCount, 1);
  assert.equal(s1.nextKind(), driftKindFor(11, 1));
});
